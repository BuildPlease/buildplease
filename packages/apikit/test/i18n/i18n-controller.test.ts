import { resolveConfiguration } from '@buildplease/core/node';
import { describe, expect, it } from 'vitest';

import { type I18nConfig, I18nConfiguration, I18nControllerImpl, I18nFactory } from '@/i18n';
import { ApiKitL10n, ApiKitL10nResource } from '#l10n';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

describe('I18nController', () => {
  it('reads Accept-Language quality values written with spaces', async () => {
    const controller = await makeController({ defaultLocale: 'cs' });

    expect(controller.resolveLocale('sk; q=0, en; q=0.5')).toBe('en');
  });

  it('resolves only the locales of the registered resources', async () => {
    const resources = { en: { example: { greeting: 'Hello' } }, de: { example: { greeting: 'Hallo' } } };
    const controller = await makeController({ resources: resources });

    expect(controller.resolveLocale('sk')).toBe('en');
    expect(controller.resolveLocale('sk, de-AT;q=0.5')).toBe('de');
  });

  it('merges the application resources with the ApiKit resources', async () => {
    const controller = await makeController({ resources: { en: { example: { greeting: 'Hello' } } } });

    await controller.configure();

    expect(I18nFactory.make('example.greeting')).toBe('Hello');
    expect(I18nFactory.make(ApiKitL10n.Apikit.Errors.Common.NotFound)).toBe(
      ApiKitL10nResource.resources.en.apikit.errors.common.not_found,
    );
  });

  it('rejects a default locale without resources', async () => {
    const controller = await makeController({ defaultLocale: 'de' });

    await expect(controller.configure()).rejects.toThrow('apikit.i18n.defaultLocale must be a locale with resources.');
  });
});

async function makeController(input: Parameters<typeof I18nConfiguration>[0]): Promise<I18nControllerImpl> {
  const i18n: I18nConfig = await resolveConfiguration(I18nConfiguration, input);

  return new I18nControllerImpl(makeConfigurationControllerFixture({ i18n: i18n }));
}
