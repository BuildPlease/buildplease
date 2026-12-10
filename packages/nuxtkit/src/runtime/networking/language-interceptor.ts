import type { Identity } from '@buildplease/core';
import type { HttpRequestInterceptor, HttpRequestOptions } from '@buildplease/webkit';

import type { NuxtApp } from '#app';
import { MODULE_SYMBOL_NAME } from '#internal-shared';
import { useCurrentLocale } from '#nuxtkit/i18n/use-current-locale';

export class LanguageInterceptor implements HttpRequestInterceptor {
  public readonly identity: Identity = Symbol.for(`${MODULE_SYMBOL_NAME}.networking.interceptor.language`);

  public constructor(private readonly app: Pick<NuxtApp, 'runWithContext'>) {}

  public async intercept(options: HttpRequestOptions): Promise<HttpRequestOptions> {
    if (new Headers(options.headers).has('accept-language')) return options;

    const language = await this.app.runWithContext(() => useCurrentLocale({ withRegion: false }).value);

    return {
      ...options,
      headers: {
        ...options.headers,
        'Accept-Language': language,
      },
    };
  }
}
