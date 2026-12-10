import type { Awaitable } from '@buildplease/core';
import type { Logger } from '@buildplease/core/node';
import type { FastifyInstance } from 'fastify';

import type { ConfigurationController } from '@/configuration';
import type { I18nController } from '@/i18n';

export interface ServerPluginBaseOptions {
  i18nController: I18nController;
  logger: Logger;
  configurationController: ConfigurationController;
}

export type ServerPluginOptions<TExtras extends object = {}> = ServerPluginBaseOptions & TExtras;

export type ServerPluginExternalHook = (instance: FastifyInstance, options: ServerPluginOptions) => Promise<void>;

export interface ServerStartOptions {
  /**
   * @description Registers the application's plugins, after ApiKit's plugins and before static files and views.
   */
  readonly plugins?: ServerPluginExternalHook;

  /**
   * @description Runs after every plugin is registered and before the server listens.
   */
  readonly prepare?: () => Awaitable<void>;

  /**
   * @description Runs when the server closes.
   */
  readonly close?: () => Awaitable<void>;
}

export interface ServerController {
  /**
   * @description Fastify instance of the started server.
   * @throws Error before `start` builds the server.
   */
  get instance(): FastifyInstance;

  /**
   * @description Builds the Fastify server, registers its plugins and handlers, and listens.
   * @param options - Application hooks of the startup.
   * @returns Resolves when the server listens.
   */
  start(options?: ServerStartOptions): Promise<void>;
}
