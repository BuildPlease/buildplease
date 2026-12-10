import type { Awaitable } from '@buildplease/core';
import type { Logger } from '@buildplease/core/node';
import { makeConfigurationAlerts } from '@src-internal/configuration/configuration-alerts';
import Fastify, { type FastifyBaseLogger, type FastifyInstance, LogController } from 'fastify';
import { inject, injectable } from 'inversify';

import type { ConfigurationController } from '@/configuration';
import type { I18nController } from '@/i18n';
import type { ServerController, ServerPluginExternalHook, ServerPluginOptions, ServerStartOptions } from '@/server';
import { Symbols } from '@/symbols';

import { configureErrorHandler } from './error-handler';
import { FastifyPlugins } from './plugins';
import { makeShutdownHandler } from './shutdown';

const LOG_PREFIX = '[Server]';
const MIN_PORT = 1;
const MAX_PORT = 65535;

const EARLY_PLUGINS = [
  FastifyPlugins.cookie,
  FastifyPlugins.requestMetadata,
  FastifyPlugins.requestScope,
  FastifyPlugins.requestLogger,

  FastifyPlugins.cors,
  FastifyPlugins.multipart,
  FastifyPlugins.basicAuth,
  FastifyPlugins.health,
  FastifyPlugins.metrics,
] as const;

const LATE_PLUGINS = [FastifyPlugins.staticFiles, FastifyPlugins.view] as const;

@injectable()
export class ServerControllerImpl implements ServerController {
  private server?: FastifyInstance;

  public constructor(
    @inject(Symbols.DI.I18n.Controller)
    private readonly i18n: I18nController,
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
    @inject(Symbols.DI.Configuration.Controller)
    private readonly configuration: ConfigurationController,
  ) {}

  // MARK: - Public

  public get instance(): FastifyInstance {
    if (!this.server) throw new Error('Server is not started.');

    return this.server;
  }

  public async start(options: ServerStartOptions = {}): Promise<void> {
    const { host, port } = this.configuration.server;

    if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
      throw new Error(`Invalid server port "${port}", must be an integer 1-65535.`);
    }

    const server = this.makeServer();
    this.server = server;

    await this.configurePlugins(server, options.plugins);
    configureErrorHandler(server, { logger: this.logger, isDebug: this.configuration.isDebug });
    this.configureShutdownHandler(server, options.close);

    await options.prepare?.();
    this.alertRiskyConfiguration();

    await server.ready();
    await server.listen({
      host: host,
      port: port,
      listenTextResolver: (address) => `${LOG_PREFIX} Listening at ${address}`,
    });

    this.logger.info(`${LOG_PREFIX} Started on ${host}:${port}`);
  }

  // MARK: - Private

  private makeServer(): FastifyInstance {
    return Fastify({
      loggerInstance: this.logger.instance as FastifyBaseLogger,
      logController: new LogController({
        disableRequestLogging: true,
        requestIdLogLabel: 'requestId',
      }),
      ajv: {
        customOptions: {
          strict: true,
          keywords: ['example'],
        },
      },
      trustProxy: this.configuration.server.trustProxy,
    });
  }

  private async configurePlugins(server: FastifyInstance, externalHook?: ServerPluginExternalHook): Promise<void> {
    const options: ServerPluginOptions = {
      i18nController: this.i18n,
      logger: this.logger,
      configurationController: this.configuration,
    };

    for (const plugin of EARLY_PLUGINS) {
      await server.register(plugin, options);
    }

    await externalHook?.(server, options);

    for (const plugin of LATE_PLUGINS) {
      await server.register(plugin, options);
    }
  }

  private alertRiskyConfiguration(): void {
    for (const alert of makeConfigurationAlerts(this.configuration)) {
      this.logger.alert(alert);
    }
  }

  private configureShutdownHandler(server: FastifyInstance, close?: () => Awaitable<void>): void {
    if (close) server.addHook('onClose', async () => close());

    const shutdown = makeShutdownHandler(() => server.close(), this.logger);

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('uncaughtException', (error) => shutdown('uncaughtException', error));
    process.on('unhandledRejection', (error) => shutdown('unhandledRejection', error));
  }
}
