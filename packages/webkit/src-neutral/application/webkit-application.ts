import type { Assembly, Awaitable, ScopeController } from '@buildplease/core';
import { createWebKitRuntime } from '@internal/neutral/application/create-webkit-runtime';

/** Startup context. */
export interface WebKitApplicationContext {
  readonly scope: ScopeController;
}

/** Startup hooks. */
export interface WebKitApplicationHooks {
  readonly assemblies?: () => readonly Assembly[];
  readonly prepare?: (context: WebKitApplicationContext) => Awaitable<void>;
  readonly close?: (context: WebKitApplicationContext) => Awaitable<void>;
}

/** Startup options. */
export interface WebKitApplicationOptions {
  readonly hooks?: WebKitApplicationHooks;
}

/** Initialized runtime. */
export interface WebKitRuntime extends WebKitApplicationContext {
  close(): Promise<void>;
}

/**
 * @description Creates a host-managed scope and propagates failures to the caller.
 */
export class WebKitApplication {
  /**
   * @description Runs application startup.
   * @param options - Startup options.
   * @returns Application runtime.
   */
  public static async run(options: WebKitApplicationOptions = {}): Promise<WebKitRuntime> {
    return await createWebKitRuntime(options);
  }
}
