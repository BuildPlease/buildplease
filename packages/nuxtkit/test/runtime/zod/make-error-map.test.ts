import { ValidationSchemas } from '@buildplease/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createI18n } from 'vue-i18n';
import { z } from 'zod';

import csMessages from '@/src/runtime/l10n/locales/cs.json';
import enMessages from '@/src/runtime/l10n/locales/en.json';
import skMessages from '@/src/runtime/l10n/locales/sk.json';
import { makeErrorMap } from '@/src/runtime/zod/make-error-map';
import { resetNuxtKit, setNuxtKit } from '#test/mocks/internal-runtime';

const MESSAGES = { en: enMessages, sk: skMessages, cs: csMessages };

describe('makeErrorMap', () => {
  beforeEach(() => {
    setNuxtKit({
      logger: { error: vi.fn() },
      config: {
        zodI18n: { keyPrefix: 'nuxtkit.zod' },
        errors: {
          genericErrorKey: 'nuxtkit.error.generic',
          genericMessageFallback: 'Something went wrong',
        },
      },
    });
  });

  afterEach(() => {
    resetNuxtKit();
  });

  it.each<[string, z.ZodType, unknown, string, Record<string, string>]>([
    ['undefined', z.string().trim().min(1), undefined, 'nuxtkit.zod.empty', {}],
    ['a blank text', z.string().trim().min(1), '   ', 'nuxtkit.zod.empty', {}],
    ['null', z.string().trim().min(1), null, 'nuxtkit.zod.invalid', {}],
    ['a number for a text', z.string().trim().min(1), 27, 'nuxtkit.zod.invalid', {}],
    ['an empty text of an exact length', z.string().length(1), '', 'nuxtkit.zod.length.exact.one', { count: '1' }],
    ['a fraction for an integer', z.int(), 1.5, 'nuxtkit.zod.integer', {}],
    ['an invalid email', z.email(), 'alex@', 'nuxtkit.zod.format.email', {}],
    ['an invalid URL', z.url(), 'example', 'nuxtkit.zod.format.url', {}],
    ['an invalid ISO time', z.iso.time(), '25:00', 'nuxtkit.zod.format.time', {}],
    ['a missing prefix', z.string().startsWith('AB'), 'cd', 'nuxtkit.zod.format.starts_with', { prefix: 'AB' }],
    ['a format without a text', z.hash('sha256'), 'bad', 'nuxtkit.zod.format.invalid', {}],
    ['an invalid local date', ValidationSchemas.LocalDate, '2030-02-31', 'nuxtkit.zod.format.date', {}],
    ['an invalid local time', ValidationSchemas.LocalTime, '25:00', 'nuxtkit.zod.format.time', {}],
    ['an unknown time zone', ValidationSchemas.TimeZone, 'Mars/Olympus', 'nuxtkit.zod.format.time_zone', {}],
    ['an unknown weekday', ValidationSchemas.Weekday, 8, 'nuxtkit.zod.selection', {}],
    ['a number below the minimum', z.number().min(1.5), 1, 'nuxtkit.zod.value.minimum', { value: '1.5' }],
    ['a number not above the limit', z.number().gt(1.5), 1.5, 'nuxtkit.zod.value.above', { value: '1.5' }],
    ['a number not below the limit', z.number().lt(3), 3, 'nuxtkit.zod.value.below', { value: '3' }],
    ['a text above the maximum length', z.string().max(0), 'A', 'nuxtkit.zod.length.maximum.other', { count: '0' }],
    ['a list of another length', z.array(z.string()).length(2), [], 'nuxtkit.zod.items.exact.other', { count: '2' }],
    [
      'a file above the maximum size',
      z.file().max(2),
      new File(['abc'], 'plain.txt'),
      'nuxtkit.zod.file.maximum',
      { size: new Intl.NumberFormat('en', { style: 'unit', unit: 'byte', unitDisplay: 'long' }).format(2) },
    ],
    ['an unknown enum value', z.enum(['internal-a', 'internal-b']), 'unknown', 'nuxtkit.zod.selection', {}],
    ['another value than the literal', z.literal('internal-a'), 'unknown', 'nuxtkit.zod.invalid', {}],
    ['an unknown object entry', z.strictObject({}), { internalKey: 1 }, 'nuxtkit.zod.entries', {}],
    ['a value outside the union', z.union([z.number(), z.boolean()]), 'bad', 'nuxtkit.zod.invalid', {}],
    ['a value the custom check rejects', z.custom(() => false), 'bad', 'nuxtkit.zod.invalid', {}],
  ])('when %s is parsed, then the issue gets the text of its key', (_name, schema, input, key, values) => {
    const i18n = createI18n({ legacy: false, locale: 'en', fallbackLocale: 'en', messages: MESSAGES });
    const sut = makeErrorMap(i18n.global);

    const result = schema.safeParse(input, { error: sut });

    expect(result.error?.issues[0]?.message).toBe(i18n.global.t(key, values));
  });

  it.each([
    ['a text for its plural category', 'few', 2, '2'],
    ['no text for its plural category', 'other', 1.5, '1,5'],
  ])(
    'given sk with %s, when a text is too short, then the %s length key is used',
    (_name, category, minimum, count) => {
      const i18n = createI18n({ legacy: false, locale: 'sk', fallbackLocale: 'en', messages: MESSAGES });
      const sut = makeErrorMap(i18n.global);

      const result = z.string().min(minimum).safeParse('', { error: sut });

      expect(result.error?.issues[0]?.message).toBe(
        i18n.global.t(`nuxtkit.zod.length.minimum.${category}`, { count: count }),
      );
    },
  );

  it.each([
    ['sk', 'nuxtkit.zod.format.email'],
    ['en', 'app.validation.format.email'],
  ])('given an app text in en only, when the locale is %s, then the %s key is used', (locale, key) => {
    setNuxtKit({
      logger: { error: vi.fn() },
      config: {
        zodI18n: { keyPrefix: 'app.validation' },
        errors: {
          genericErrorKey: 'nuxtkit.error.generic',
          genericMessageFallback: 'Something went wrong',
        },
      },
    });
    const i18n = createI18n({ legacy: false, locale: 'sk', fallbackLocale: 'en', messages: MESSAGES });
    i18n.global.mergeLocaleMessage('en', { app: { validation: { format: { email: 'app-format-email' } } } });
    const sut = makeErrorMap(i18n.global);
    i18n.global.locale.value = locale;

    const result = z.email().safeParse('bad', { error: sut });

    expect(result.error?.issues[0]?.message).toBe(i18n.global.t(key));
  });

  it('given no texts, when an issue is parsed, then zod keeps its own message', () => {
    const schema = z.email();
    const zodMessage = schema.safeParse('bad').error?.issues[0]?.message;
    const i18n = createI18n({ legacy: false, locale: 'de', fallbackLocale: 'en', messages: {} });
    const sut = makeErrorMap(i18n.global);

    const result = schema.safeParse('bad', { error: sut });

    expect(result.error?.issues[0]?.message).toBe(zodMessage);
  });

  it('given fr-FR has no texts, when a text is too long, then the plural category of the fallback language is used', () => {
    const i18n = createI18n({ legacy: false, locale: 'fr-FR', fallbackLocale: 'en', messages: MESSAGES });
    const sut = makeErrorMap(i18n.global);

    const result = z.string().max(0).safeParse('A', { error: sut });

    expect(result.error?.issues[0]?.message).toBe(i18n.global.t('nuxtkit.zod.length.maximum.other', { count: '0' }));
  });
});
