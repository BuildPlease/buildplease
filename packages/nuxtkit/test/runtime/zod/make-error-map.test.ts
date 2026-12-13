import { ValidationSchemas } from '@buildplease/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createI18n } from 'vue-i18n';
import { z } from 'zod';

import csMessages from '@/src/runtime/l10n/locales/cs.json';
import enMessages from '@/src/runtime/l10n/locales/en.json';
import skMessages from '@/src/runtime/l10n/locales/sk.json';
import { makeErrorMap } from '@/src/runtime/zod/make-error-map';
import { resetNuxtKit, setNuxtKit } from '#test/mocks/internal-runtime';

const MESSAGES = { en: enMessages, sk: skMessages, cs: csMessages };

function setup(locale = 'en', keyPrefix = 'nuxtkit.zod', messages: Partial<typeof MESSAGES> = MESSAGES) {
  setNuxtKit({
    logger: { error: vi.fn() },
    config: {
      zodI18n: { keyPrefix: keyPrefix },
      errors: {
        genericErrorKey: 'nuxtkit.error.generic',
        genericMessageFallback: 'Something went wrong',
      },
    },
  });

  const i18n = createI18n({
    legacy: false,
    locale: locale,
    fallbackLocale: 'en',
    messages: messages,
  });
  const errorMap = makeErrorMap(i18n.global);

  return {
    i18n: i18n.global,
    message: (schema: z.ZodType, input: unknown) =>
      schema.safeParse(input, { error: errorMap }).error?.issues[0]?.message,
  };
}

afterEach(resetNuxtKit);

describe('makeErrorMap', () => {
  it('distinguishes missing and empty input from null or a wrong type', () => {
    const { message } = setup('sk');
    const required = z.string().trim().min(1);

    expect(message(required, undefined)).toBe('Vyplňte toto pole.');
    expect(message(required, '   ')).toBe('Vyplňte toto pole.');
    expect(message(required, null)).toBe('Skontrolujte zadanú hodnotu a skúste znova.');
    expect(message(required, 27)).toBe('Skontrolujte zadanú hodnotu a skúste znova.');
    expect(message(z.string().length(1), '')).toBe('Zadajte presne 1 znak.');
    expect(message(z.int(), 1.5)).toBe('Zadajte celé číslo.');
  });

  it('uses complete messages for common formats and a safe fallback for other formats', () => {
    const { i18n, message } = setup('sk');
    expect(message(z.email(), 'alex@')).toBe('Zadajte platnú e-mailovú adresu.');
    expect(message(z.url(), 'example')).toBe('Zadajte platnú webovú adresu.');
    expect(message(z.iso.time(), '25:00')).toBe('Zadajte platný čas.');
    expect(message(z.string().startsWith('AB'), 'cd')).toBe('Začnite text výrazom „AB“.');
    i18n.setMissingHandler((_, key) => 'Missing translation: ' + key);
    expect(message(z.hash('sha256'), 'bad')).toBe('Skontrolujte formát zadanej hodnoty.');
  });

  it('uses complete messages for the core date and time schemas', () => {
    const { message } = setup();
    expect(message(ValidationSchemas.LocalDate, '2030-02-31')).toBe('Enter a valid date.');
    expect(message(ValidationSchemas.LocalTime, '25:00')).toBe('Enter a valid time.');
    expect(message(ValidationSchemas.TimeZone, 'Mars/Olympus')).toBe('Enter a valid time zone.');
    expect(message(ValidationSchemas.Weekday, 8)).toBe('Choose one of the available options.');
  });

  it.each([
    {
      locale: 'sk',
      expected: [
        'Zadajte aspoň 2 znaky.',
        'Zadajte aspoň 4 znaky.',
        'Zadajte aspoň 5 znakov.',
        'Zadajte aspoň 7 znakov.',
        'Zadajte aspoň 21 znakov.',
      ],
    },
    {
      locale: 'cs',
      expected: [
        'Zadejte alespoň 2 znaky.',
        'Zadejte alespoň 4 znaky.',
        'Zadejte alespoň 5 znaků.',
        'Zadejte alespoň 7 znaků.',
        'Zadejte alespoň 21 znaků.',
      ],
    },
    {
      locale: 'en',
      expected: [
        'Enter at least 2 characters.',
        'Enter at least 4 characters.',
        'Enter at least 5 characters.',
        'Enter at least 7 characters.',
        'Enter at least 21 characters.',
      ],
    },
  ])('pluralizes complete length messages in $locale', ({ locale, expected }) => {
    const { message } = setup(locale);
    expect([2, 4, 5, 7, 21].map((minimum) => message(z.string().min(minimum), ''))).toEqual(expected);
  });

  it('keeps inclusive limits, exact lengths, collections and file sizes distinct', () => {
    const { message } = setup('sk');
    expect(message(z.number().min(1.5), 1)).toBe('Zadajte hodnotu aspoň 1,5.');
    expect(message(z.number().gt(1.5), 1.5)).toBe('Zadajte hodnotu väčšiu ako 1,5.');
    expect(message(z.number().lt(3), 3)).toBe('Zadajte hodnotu menšiu ako 3.');
    expect(message(z.string().max(0), 'A')).toBe('Zadajte najviac 0 znakov.');
    expect(message(z.array(z.string()).length(2), [])).toBe('Zadajte presne 2 položky.');
    expect(message(z.file().max(2), new File(['abc'], 'plain.txt'))).toBe('Vyberte súbor s veľkosťou najviac 2 bajty.');
  });

  it('keeps implementation keys and values out of messages for lookups and nested issues', () => {
    const { message } = setup();
    expect(message(z.enum(['internal-a', 'internal-b']), 'unknown')).toBe('Choose one of the available options.');
    expect(message(z.literal('internal-a'), 'unknown')).toBe('Check the value and try again.');
    expect(message(z.strictObject({}), { internalKey: 1 })).toBe('Check the entries and try again.');
    expect(message(z.union([z.number(), z.boolean()]), 'bad')).toBe('Check the value and try again.');
    expect(
      message(
        z.custom(() => false),
        'bad',
      ),
    ).toBe('Check the value and try again.');
  });

  it('preserves application messages and uses the current locale on the next parse', () => {
    const { i18n, message } = setup('sk', 'app.validation');
    i18n.mergeLocaleMessage('sk', { app: { validation: { workEmail: 'Zadajte svoj pracovný e-mail.' } } });
    i18n.mergeLocaleMessage('en', {
      app: { validation: { workEmail: 'Enter your work email.', format: { email: 'Enter your account email.' } } },
    });
    const schema = z.email({ error: () => i18n.t('app.validation.workEmail') });

    expect(message(z.email(), 'bad')).toBe('Zadajte platnú e-mailovú adresu.');
    expect(message(schema, 'bad')).toBe('Zadajte svoj pracovný e-mail.');
    expect(message(z.email({ error: 'Rendered message' }), 'bad')).toBe('Rendered message');

    i18n.locale.value = 'en';
    expect(message(z.email(), 'bad')).toBe('Enter your account email.');
    expect(message(schema, 'bad')).toBe('Enter your work email.');
  });

  it('leaves the message to zod when no text exists', () => {
    const { message } = setup('de', 'nuxtkit.zod', {});
    const schema = z.email();
    expect(message(schema, 'bad')).toBe(schema.safeParse('bad').error?.issues[0]?.message);
  });

  it('uses the fallback language for plural selection when the active locale has no messages', () => {
    const { message } = setup('fr-FR');
    expect(message(z.string().max(0), 'A')).toBe('Enter at most 0 characters.');
  });
});
