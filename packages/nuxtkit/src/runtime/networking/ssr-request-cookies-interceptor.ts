import type { Identity } from '@buildplease/core';
import type { HttpRequestInterceptor, HttpRequestOptions } from '@buildplease/webkit';

import type { NuxtApp } from '#app';
import { useRequestHeader } from '#imports';
import { MODULE_SYMBOL_NAME } from '#internal-shared';

/** Forward incoming SSR cookies with explicit include credentials on trusted API clients only. */
export class SSRRequestCookiesInterceptor implements HttpRequestInterceptor {
  public readonly identity: Identity = Symbol.for(`${MODULE_SYMBOL_NAME}.networking.interceptor.ssr-cookies`);

  public constructor(private readonly app: Pick<NuxtApp, 'runWithContext'>) {}

  public async intercept(options: HttpRequestOptions): Promise<HttpRequestOptions> {
    if (options.credentials !== 'include' || new Headers(options.headers).has('cookie')) return options;

    const cookie = await this.app.runWithContext(() => useRequestHeader('cookie'));
    if (!cookie) return options;

    return {
      ...options,
      headers: {
        ...options.headers,
        Cookie: cookie,
      },
    };
  }
}
