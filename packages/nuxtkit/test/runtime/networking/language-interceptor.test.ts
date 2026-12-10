import { afterEach, describe, expect, it } from 'vitest';
import { ref } from 'vue';

import { LanguageInterceptor } from '@/src/runtime/networking/language-interceptor';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

const interceptor = new LanguageInterceptor({
  runWithContext: (callback) => callback(),
});

describe('LanguageInterceptor', () => {
  afterEach(resetNuxtApp);

  it('preserves an explicit language header regardless of case', async () => {
    const options = { headers: { 'ACCEPT-LANGUAGE': 'en' } };

    await expect(interceptor.intercept(options)).resolves.toBe(options);
  });

  it('adds the current locale language when no header was supplied', async () => {
    setNuxtApp({
      $i18n: {
        te: () => false,
        t: (key) => key,
        locale: ref('sk-SK'),
        fallbackLocale: ref('en'),
      },
    });

    await expect(interceptor.intercept({})).resolves.toEqual({
      headers: { 'Accept-Language': 'sk' },
    });
  });
});
