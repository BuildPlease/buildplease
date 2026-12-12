import type { L10nResources } from '@buildplease/core';
import { type InferConfiguration, defineConfiguration, field } from '@buildplease/core/node';

const DEFAULT_LOCALE = 'en';

export const I18nConfiguration = defineConfiguration('apikit.i18n', {
  resources: field.custom<L10nResources>().default({}),
  defaultLocale: field.nonBlankString().default(DEFAULT_LOCALE),
});

export type I18nConfig = InferConfiguration<typeof I18nConfiguration>;
