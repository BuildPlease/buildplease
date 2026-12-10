import { resolveConfiguration } from '@buildplease/core/node';
import { makeRequestScopeDataFixture } from '@src-testing/request/request-scope-data';
import { beforeAll, describe, expect, it } from 'vitest';

import { ApiErrorFactory } from '@/error';
import { I18nConfiguration, I18nControllerImpl } from '@/i18n';
import { RequestScope } from '@/request';
import { ApiKitL10nResource } from '#l10n';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const BadRequestTexts = {
  en: ApiKitL10nResource.resources.en.apikit.errors.validation.bad_request,
  sk: ApiKitL10nResource.resources.sk.apikit.errors.validation.bad_request,
};

describe('I18nProvider', () => {
  beforeAll(async () => {
    const i18n = await resolveConfiguration(I18nConfiguration, { defaultLocale: 'sk' });
    await new I18nControllerImpl(makeConfigurationControllerFixture({ i18n: i18n })).configure();
  });

  it('translates in the default language outside a request', () => {
    expect(ApiErrorFactory.make('Validation.BAD_REQUEST').message).toBe(BadRequestTexts.sk);
  });

  it('translates in the request locale inside a request', () => {
    const message = RequestScope.run(makeRequestScopeDataFixture({ locale: 'en' }), () => {
      return ApiErrorFactory.make('Validation.BAD_REQUEST').message;
    });

    expect(message).toBe(BadRequestTexts.en);
  });
});
