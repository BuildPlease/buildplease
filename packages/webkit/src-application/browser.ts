import { CoreApplication } from '@buildplease/core/browser';
import { createWebKitRuntime } from '@internal/neutral/application/create-webkit-runtime';
import type { WebKitApplicationOptions, WebKitRuntime } from '@neutral/application';

export * from '@browser/index';

/** Runs browser application startup. */
export class WebKitApplication {
  public static async run(options: WebKitApplicationOptions = {}): Promise<WebKitRuntime> {
    return await CoreApplication.run(() => createWebKitRuntime(options));
  }
}
