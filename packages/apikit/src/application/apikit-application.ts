import { type Assembly, type Awaitable, CoreAssembly, ScopeController } from '@buildplease/core';
import { CoreApplication } from '@buildplease/core/node';
import { initializeApiKitConfiguration } from '@src-internal/configuration/initialize-configuration';
import type { FastifyInstance } from 'fastify';

import { ApiKitAssembly } from '@/di/apikit-assembly';
import type { I18nController } from '@/i18n';
import type { ServerController, ServerPluginOptions } from '@/server';
import { Symbols } from '@/symbols';

/** Startup context. */
export interface ApiKitApplicationContext {
  readonly scope: ScopeController;
}

/** Plugin registration context. */
export interface ApiKitApplicationPluginContext extends ApiKitApplicationContext {
  readonly server: FastifyInstance;
  readonly options: ServerPluginOptions;
}

/** Startup options. */
export interface ApiKitApplicationOptions {
  readonly assemblies?: () => Assembly[];
  readonly plugins?: (context: ApiKitApplicationPluginContext) => Awaitable<void>;
  readonly prepare?: (context: ApiKitApplicationContext) => Awaitable<void>;
  readonly close?: (context: ApiKitApplicationContext) => Awaitable<void>;
}

/** Runs application startup. */
export class ApiKitApplication {
  /**
   * Runs application startup.
   *
   * @param options - Startup options.
   * @returns Resolves when startup completes.
   */
  public static async run(options: ApiKitApplicationOptions = {}): Promise<void> {
    await CoreApplication.run(async () => {
      await initializeApiKitConfiguration();

      const scope = new ScopeController();
      const closeTemporaryFiles = async (): Promise<void> => {
        if (scope.container.isBound(Symbols.DI.Repository.TemporaryFile)) {
          await scope.container.unbindAsync(Symbols.DI.Repository.TemporaryFile);
        }
      };

      try {
        const consumerAssemblies = options.assemblies?.() ?? [];
        await scope.registerAssemblies([new CoreAssembly(), new ApiKitAssembly(), ...consumerAssemblies]);

        const i18n = scope.getInstance<I18nController>(Symbols.DI.I18n.Controller);
        const server = scope.getInstance<ServerController>(Symbols.DI.Server.Controller);
        const context: ApiKitApplicationContext = { scope: scope };

        await i18n.configure();
        await server.start({
          plugins: async (instance, pluginOptions) =>
            options.plugins?.({ ...context, server: instance, options: pluginOptions }),
          prepare: async () => options.prepare?.(context),
          close: async () => {
            try {
              await options.close?.(context);
            } finally {
              await closeTemporaryFiles();
            }
          },
        });
      } catch (error) {
        try {
          await closeTemporaryFiles();
        } catch (cleanupError) {
          throw new AggregateError([error, cleanupError], 'ApiKit startup and temporary file cleanup failed.');
        }

        throw error;
      }
    });
  }
}
