import { definePluralRules } from '@buildplease/nuxtkit/public';

import { DEFAULT_LOCALE_CODE, LOCALES } from './i18n';

export default {
  fallbackLocale: DEFAULT_LOCALE_CODE,
  pluralRules: definePluralRules(LOCALES.map((locale) => locale.code)),
};
