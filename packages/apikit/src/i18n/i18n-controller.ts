import { type L10nResources, findLocale, getLanguage } from '@buildplease/core';
import i18next, { type Resource } from 'i18next';
import { inject, injectable } from 'inversify';

import type { ConfigurationController } from '@/configuration';
import { Symbols } from '@/symbols';
import { ApiKitL10nResource } from '#l10n';

import type { I18nConfig } from './i18n-configuration';

const DEFAULT_NAMESPACE = 'translation';
const RANGE_SEPARATOR = ',';
const PARAMETER_SEPARATOR = ';';
const QUALITY_PREFIX = 'q=';
const MIN_QUALITY = 0;
const MAX_QUALITY = 1;

export interface I18nController {
  /**
   * @description Initializes i18next with the ApiKit and application resources.
   * @throws Error when a resource locale is invalid or the default locale has no resources.
   */
  configure(): Promise<void>;

  /**
   * @description Resolves the registered locale that an Accept-Language header prefers.
   * @param acceptLanguage - Accept-Language header, such as `fr-CA,fr;q=0.8,en;q=0.4`.
   * @returns The preferred registered locale, or the default locale.
   */
  resolveLocale(acceptLanguage?: string): string;
}

interface I18nLocales {
  readonly defaultLocale: string;
  readonly supportedLocales: ReadonlySet<string>;
}

interface LocaleCandidate {
  readonly locale: string;
  readonly quality: number;
}

@injectable()
export class I18nControllerImpl implements I18nController {
  private resolvedLocales?: I18nLocales;

  public constructor(
    @inject(Symbols.DI.Configuration.Controller)
    private readonly configurationController: ConfigurationController,
  ) {}

  public async configure(): Promise<void> {
    const config = this.configurationController.i18n;

    await i18next.init({
      lng: this.locales.defaultLocale,
      fallbackLng: this.locales.defaultLocale,
      supportedLngs: [...this.locales.supportedLocales],
      resources: makeResources(config.resources),
    });
  }

  public resolveLocale(acceptLanguage?: string): string {
    if (acceptLanguage === undefined) return this.locales.defaultLocale;

    return findPreferredLocale(acceptLanguage, this.locales.supportedLocales) ?? this.locales.defaultLocale;
  }

  // MARK: - Private

  private get locales(): I18nLocales {
    this.resolvedLocales ??= resolveLocales(this.configurationController.i18n);

    return this.resolvedLocales;
  }
}

// MARK: - Locales

function resolveLocales(config: I18nConfig): I18nLocales {
  const supportedLocales = new Set(Object.keys(findRegisteredResources(config)).map(resolveResourceLocale));
  const defaultLocale = findLocale(config.defaultLocale);

  if (defaultLocale === undefined || !supportedLocales.has(defaultLocale)) {
    throw new Error('apikit.i18n.defaultLocale must be a locale with resources.');
  }

  return {
    defaultLocale: defaultLocale,
    supportedLocales: supportedLocales,
  };
}

function findRegisteredResources(config: I18nConfig): L10nResources {
  return Object.keys(config.resources).length > 0 ? config.resources : ApiKitL10nResource.resources;
}

function resolveResourceLocale(value: string): string {
  const locale = findLocale(value);

  if (locale === undefined) throw new Error(`apikit.i18n.resources has an invalid locale "${value}".`);

  return locale;
}

function makeResources(resources: L10nResources): Resource {
  const merged: L10nResources = ApiKitL10nResource.extend({ resources: resources }).resources;
  const result: Resource = {};

  for (const [locale, resource] of Object.entries(merged)) {
    result[resolveResourceLocale(locale)] = { [DEFAULT_NAMESPACE]: resource };
  }

  return result;
}

// MARK: - Accept-Language

function findPreferredLocale(acceptLanguage: string, supportedLocales: ReadonlySet<string>): string | undefined {
  let preferred: LocaleCandidate | undefined;

  for (const range of acceptLanguage.split(RANGE_SEPARATOR)) {
    const candidate = makeLocaleCandidate(range, supportedLocales);

    if (candidate && (!preferred || candidate.quality > preferred.quality)) preferred = candidate;
  }

  return preferred?.locale;
}

function makeLocaleCandidate(range: string, supportedLocales: ReadonlySet<string>): LocaleCandidate | undefined {
  const [tag = '', ...parameters] = range.split(PARAMETER_SEPARATOR).map((part) => part.trim());
  const quality = parseQuality(parameters);

  if (quality <= MIN_QUALITY) return undefined;

  const locale = matchLocale(tag, supportedLocales);

  return locale === undefined ? undefined : { locale: locale, quality: quality };
}

function matchLocale(tag: string, supportedLocales: ReadonlySet<string>): string | undefined {
  const locale = findLocale(tag);

  if (locale === undefined) return undefined;
  if (supportedLocales.has(locale)) return locale;

  const language = getLanguage(locale);

  return supportedLocales.has(language) ? language : undefined;
}

function parseQuality(parameters: readonly string[]): number {
  const parameter = parameters.find((value) => value.startsWith(QUALITY_PREFIX));
  if (parameter === undefined) return MAX_QUALITY;

  const quality = Number.parseFloat(parameter.slice(QUALITY_PREFIX.length));
  if (!Number.isFinite(quality)) return MAX_QUALITY;

  return Math.min(Math.max(quality, MIN_QUALITY), MAX_QUALITY);
}
