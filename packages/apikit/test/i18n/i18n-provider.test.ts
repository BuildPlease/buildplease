import { resolveConfiguration } from '@buildplease/core/node';
import { makeRequestScopeDataFixture } from '@src-testing/request/request-scope-data';
import { beforeAll, describe, expect, it } from 'vitest';

import { I18nConfiguration, I18nControllerImpl, I18nProvider } from '@/i18n';
import { RequestScope } from '@/request';
import { ApiKitL10n, ApiKitL10nResource } from '#l10n';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const BAD_REQUEST_KEY = ApiKitL10n.Apikit.Errors.Validation.BadRequest;
const BadRequestTexts = {
  en: ApiKitL10nResource.resources.en.apikit.errors.validation.bad_request,
  sk: ApiKitL10nResource.resources.sk.apikit.errors.validation.bad_request,
};

describe('I18nProvider', () => {
  const sut = I18nProvider;

  beforeAll(async () => {
    const i18n = await resolveConfiguration(I18nConfiguration, { defaultLocale: 'sk' });
    await new I18nControllerImpl(makeConfigurationControllerFixture({ i18n: i18n })).configure();
  });

  it('given Slovak as the default locale, when a key is translated outside a request, then it is in Slovak', () => {
    const text = sut.t(BAD_REQUEST_KEY);

    expect(text).toBe(BadRequestTexts.sk);
  });

  it('given a request in English, when a key is translated inside it, then it is in English', () => {
    const request = makeRequestScopeDataFixture({ locale: 'en' });

    const text = RequestScope.run(request, () => sut.t(BAD_REQUEST_KEY));

    expect(text).toBe(BadRequestTexts.en);
  });

  it('given a request in English, when a key is translated for a Slovak recipient, then it is in Slovak', () => {
    const request = makeRequestScopeDataFixture({ locale: 'en' });

    const text = RequestScope.run(request, () => sut.t(BAD_REQUEST_KEY, {}, 'sk'));

    expect(text).toBe(BadRequestTexts.sk);
  });
});
