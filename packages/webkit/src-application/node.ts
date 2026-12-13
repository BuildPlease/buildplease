import { CoreApplication } from '@buildplease/core/node';
import { createWebKitRuntime } from '@internal/neutral/application/create-webkit-runtime';
import type { WebKitApplicationOptions, WebKitRuntime } from '@neutral/application';

export * from '@node/index';

/** Runs Node application startup. */
export class WebKitApplication {
  public static async run(options: WebKitApplicationOptions = {}): Promise<WebKitRuntime> {
    return await CoreApplication.run(() => createWebKitRuntime(options));
  }
}
