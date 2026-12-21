import type { Awaitable } from '@buildplease/core';
import type { Logger } from '@buildplease/core/node';
import Fastify, { type FastifyBaseLogger, type FastifyInstance, LogController } from 'fastify';
import { inject, injectable } from 'inversify';

import type { ConfigurationController } from '@/configuration';
import type { I18nController } from '@/i18n';
import type { ServerController, ServerPluginExternalHook, ServerPluginOptions, ServerStartOptions } from '@/server';
import { Symbols } from '@/symbols';

import { FastifyPlugins } from './plugins';
import { ServerErrorHandler } from './server-error-handler';
import { ServerShutdownHandler } from './server-shutdown-handler';

const LOG_PREFIX = '[Server]';

@injectable()
export class ServerControllerImpl implements ServerController {
  private server?: FastifyInstance;
  private readonly errorHandler: ServerErrorHandler;
  private readonly shutdownHandler: ServerShutdownHandler;

  public constructor(
    @inject(Symbols.DI.I18n.Controller)
    private readonly i18n: I18nController,
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
    @inject(Symbols.DI.Configuration.Controller)
    private readonly configuration: ConfigurationController,
  ) {
    this.errorHandler = new ServerErrorHandler(logger, configuration);
    this.shutdownHandler = new ServerShutdownHandler(logger);
  }

  // MARK: - Public

  public get instance(): FastifyInstance {
    if (!this.server) throw new Error('Server is not started.');

    return this.server;
  }

  public async start(options: ServerStartOptions = {}): Promise<void> {
    const server = this.makeServer();
    this.server = server;

    await this.registerPlugins(server, options.plugins);
    this.registerErrorHandler(server);
    this.registerShutdown(server, options.close);
    await options.prepare?.();

    if (this.configuration.isDebug) this.logger.alert(`${LOG_PREFIX} Debug mode is on.`);

    await server.listen({
      host: this.configuration.server.host,
      port: this.configuration.server.port,
      listenTextResolver: (address) => `${LOG_PREFIX} Listening at ${address}`,
    });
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

  private async registerPlugins(server: FastifyInstance, appPlugins?: ServerPluginExternalHook): Promise<void> {
    const options: ServerPluginOptions = {
      i18nController: this.i18n,
      logger: this.logger,
      configurationController: this.configuration,
    };

    const earlyPlugins = [
      FastifyPlugins.cookie,
      FastifyPlugins.requestMetadata,
      FastifyPlugins.requestScope,
      FastifyPlugins.requestLogger,
      FastifyPlugins.cors,
      FastifyPlugins.multipart,
      FastifyPlugins.basicAuth,
      FastifyPlugins.health,
      FastifyPlugins.metrics,
    ];
    const latePlugins = [FastifyPlugins.staticFiles, FastifyPlugins.view];

    // MARK: - ApiKit plugins
    for (const plugin of earlyPlugins) {
      await server.register(plugin, options);
    }

    // MARK: - App plugins
    await appPlugins?.(server, options);

    // MARK: - Static files and views
    for (const plugin of latePlugins) {
      await server.register(plugin, options);
    }
  }

  private registerErrorHandler(server: FastifyInstance): void {
    server.setErrorHandler((error, request, reply) => this.errorHandler.handle(error, request, reply));
  }

  private registerShutdown(server: FastifyInstance, close?: () => Awaitable<void>): void {
    if (close) server.addHook('onClose', async () => close());

    this.shutdownHandler.watchProcess(server);
  }
}
