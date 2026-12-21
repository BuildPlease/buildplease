import { afterEach, describe, expect, it } from 'vitest';
import { ref } from 'vue';

import { LanguageInterceptor } from '@/src/runtime/networking/language-interceptor';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

describe('LanguageInterceptor', () => {
  const sut = new LanguageInterceptor({ runWithContext: (callback) => callback() });

  afterEach(() => {
    resetNuxtApp();
  });

  it('given a language header in any case, when a request is intercepted, then the header is kept', async () => {
    const options = { headers: { 'ACCEPT-LANGUAGE': 'en' } };

    const result = await sut.intercept(options);

    expect(result).toBe(options);
  });

  it('given no language header, when a request is intercepted, then the current language is added', async () => {
    setNuxtApp({
      $i18n: {
        te: () => false,
        t: (key) => key,
        locale: ref('sk-SK'),
        fallbackLocale: ref('en'),
      },
    });

    const result = await sut.intercept({});

    expect(result).toEqual({ headers: { 'Accept-Language': 'sk' } });
  });
});
