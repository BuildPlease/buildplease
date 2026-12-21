import { resolveConfiguration } from '@buildplease/core/node';
import { describe, expect, it } from 'vitest';

import { type I18nConfig, I18nConfiguration, I18nControllerImpl, I18nFactory } from '@/i18n';
import { ApiKitL10n, ApiKitL10nResource } from '#l10n';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

describe('I18nController', () => {
  it('given quality values written with spaces, when the locale is resolved, then they are read', async () => {
    const sut = await makeSut({ defaultLocale: 'cs' });

    const locale = sut.resolveLocale('sk; q=0, en; q=0.5');

    expect(locale).toBe('en');
  });

  it.each([
    ['sk', 'en'],
    ['sk, de-AT;q=0.5', 'de'],
  ])(
    'given English and German resources, when %s is accepted, then it resolves %s',
    async (acceptLanguage, expected) => {
      const resources = { en: { example: { greeting: 'Hello' } }, de: { example: { greeting: 'Hallo' } } };
      const sut = await makeSut({ resources: resources });

      const locale = sut.resolveLocale(acceptLanguage);

      expect(locale).toBe(expected);
    },
  );

  it('given application resources, when it is configured, then application and ApiKit keys both resolve', async () => {
    const resources = { en: { example: { greeting: 'Hello' } } };
    const sut = await makeSut({ resources: resources });

    await sut.configure();

    expect(I18nFactory.make('example.greeting')).toBe(resources.en.example.greeting);
    expect(I18nFactory.make(ApiKitL10n.Apikit.Errors.Common.NotFound)).toBe(
      ApiKitL10nResource.resources.en.apikit.errors.common.not_found,
    );
  });

  it('given a default locale without resources, when it is configured, then it fails', async () => {
    const sut = await makeSut({ defaultLocale: 'de' });

    const promise = sut.configure();

    await expect(promise).rejects.toThrow();
  });
});

async function makeSut(input: Parameters<typeof I18nConfiguration>[0]): Promise<I18nControllerImpl> {
  const i18n: I18nConfig = await resolveConfiguration(I18nConfiguration, input);

  return new I18nControllerImpl(makeConfigurationControllerFixture({ i18n: i18n }));
}
