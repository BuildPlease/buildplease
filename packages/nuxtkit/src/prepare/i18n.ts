import type { Nuxt } from '@nuxt/schema';
import type { LocaleObject } from '@nuxtjs/i18n';

import { findLanguage } from '#internal-shared';

import type { NuxtKitContext } from '../context';

const LOCALE_FILES: ReadonlyMap<string, string> = new Map([
  ['en', 'en.json'],
  ['sk', 'sk.json'],
  ['cs', 'cs.json'],
]);

type ConfiguredLocale = string | LocaleObject;

/**
 * Register NuxtKit locale resources through the Nuxt I18n module hook.
 */
export async function prepareI18n(context: NuxtKitContext, nuxt: Nuxt): Promise<void> {
  const langDir = context.resolver.resolve('./runtime/l10n/locales');

  nuxt.hook('i18n:registerModule', (register) => {
    const locales = resolveModuleLocales(nuxt.options.i18n?.locales ?? []);

    if (locales.length === 0) return;

    register({
      langDir: langDir,
      locales: locales,
    });
  });
}

function resolveModuleLocales(configuredLocales: readonly ConfiguredLocale[]): LocaleObject[] {
  return configuredLocales.flatMap((configuredLocale) => {
    const code = typeof configuredLocale === 'string' ? configuredLocale : configuredLocale.code;
    const languageTag =
      typeof configuredLocale === 'string' ? configuredLocale : (configuredLocale.language ?? configuredLocale.code);
    const file = findLocaleFile(languageTag);

    if (!file) return [];

    return [
      {
        code: code,
        file: file,
      },
    ];
  });
}

function findLocaleFile(languageTag: string): string | undefined {
  const language = findLanguage(languageTag);
  if (!language) return undefined;

  return LOCALE_FILES.get(language);
}
