import type { Assembly, ScopeController } from '@buildplease/core';
import { createWebKitRuntime } from '@internal/neutral/application/create-webkit-runtime';

/** Startup options. */
export interface WebKitApplicationOptions {
  readonly assemblies?: readonly Assembly[];
}

/** Initialized runtime. */
export interface WebKitRuntime {
  readonly scope: ScopeController;
}

/**
 * @description Runs application startup in the browser and on the server.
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
