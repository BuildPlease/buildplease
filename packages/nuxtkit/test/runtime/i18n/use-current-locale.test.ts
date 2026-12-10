import { beforeEach, describe, expect, it } from 'vitest';
import { ref } from 'vue';

import { useCurrentLocale } from '@/src/runtime/i18n/use-current-locale';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

function setLocale(locale: string): void {
  setNuxtApp({
    $i18n: {
      te: () => false,
      t: (key) => key,
      locale: ref(locale),
      fallbackLocale: ref('en'),
    },
  });
}

describe('useCurrentLocale', () => {
  beforeEach(() => {
    resetNuxtApp();
  });

  it('gives the base language of the active locale unless the region is kept', () => {
    setLocale('sk-SK');

    expect(useCurrentLocale().value).toBe('sk');
    expect(useCurrentLocale({ withRegion: true }).value).toBe('sk-SK');
  });

  it('uses the first non-empty fallback locale when no active locale is set', () => {
    setNuxtApp({
      $i18n: {
        te: () => false,
        t: (key) => key,
        locale: ref(''),
        fallbackLocale: ref(['', 'sk-SK', 'en']),
      },
    });

    expect(useCurrentLocale().value).toBe('sk');
  });

  it('fails on an invalid locale', () => {
    setLocale('sk SK');

    expect(() => useCurrentLocale().value).toThrow('[useCurrentLocale] Invalid locale: sk SK');
  });
});
