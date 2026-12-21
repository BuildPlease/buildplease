import { beforeEach, describe, expect, it } from 'vitest';
import { ref } from 'vue';

import { useCurrentLocale } from '@/src/runtime/i18n/use-current-locale';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

describe('useCurrentLocale', () => {
  beforeEach(() => {
    resetNuxtApp();
  });

  it.each([
    [false, 'sk'],
    [true, 'sk-SK'],
  ])('given sk-SK is active, when the region is kept: %s, then it gives %s', (withRegion, expected) => {
    setNuxtApp({
      $i18n: {
        te: () => false,
        t: (key) => key,
        locale: ref('sk-SK'),
        fallbackLocale: ref('en'),
      },
    });
    const sut = useCurrentLocale({ withRegion: withRegion });

    const locale = sut.value;

    expect(locale).toBe(expected);
  });

  it('given no active locale, when it is read, then it gives the first non-empty fallback locale', () => {
    setNuxtApp({
      $i18n: {
        te: () => false,
        t: (key) => key,
        locale: ref(''),
        fallbackLocale: ref(['', 'sk-SK', 'en']),
      },
    });
    const sut = useCurrentLocale();

    const locale = sut.value;

    expect(locale).toBe('sk');
  });

  it('given an invalid active locale, when it is read, then it fails', () => {
    setNuxtApp({
      $i18n: {
        te: () => false,
        t: (key) => key,
        locale: ref('sk SK'),
        fallbackLocale: ref('en'),
      },
    });
    const sut = useCurrentLocale();

    expect(() => sut.value).toThrow();
  });
});
