import { type ComputedRef, computed } from 'vue';

import { useNuxtApp } from '#imports';
import { findLanguage } from '#internal-shared';

export interface UseCurrentLocaleOptions {
  /** Whether to preserve the region segment (e.g. `"en-GB"`). */
  withRegion?: boolean;
}

/**
 * Resolve the current locale from Nuxt's `$i18n` instance.
 *
 * Priority:
 * 1. `i18n.locale`
 * 2. First entry of `i18n.fallbackLocale`
 * 3. Throws if neither is available
 *
 * @param options - Control behavior (e.g. keep region).
 * @returns A reactive `computed` locale string (e.g. `"en"` or `"en-GB"`).
 * @throws When no active locale or fallback locale is configured, or the locale is invalid.
 */
export function useCurrentLocale(options: UseCurrentLocaleOptions = {}): ComputedRef<string> {
  const { withRegion = false } = options;
  const app = useNuxtApp();
  const i18n = app.$i18n;

  return computed<string>(() => {
    const current = i18n.locale.value || firstLocale(i18n.fallbackLocale.value);
    if (!current) {
      throw new Error('[useCurrentLocale] No active locale and no fallbackLocale configured.');
    }
    return withRegion ? current : resolveLanguage(current);
  });
}

/**
 * Extracts the first locale value from a vue-i18n `fallbackLocale` config.
 *
 * @param value - A locale string, array, or object with nested values.
 * @returns The first available locale string, or `undefined`.
 */
function firstLocale(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.find((locale): locale is string => typeof locale === 'string' && locale.length > 0);
  }
  if (value && typeof value === 'object') {
    const fallback = ('default' in value ? value.default : undefined) ?? Object.values(value)[0];
    return firstLocale(fallback);
  }
  return undefined;
}

function resolveLanguage(locale: string): string {
  const language = findLanguage(locale);
  if (!language) throw new Error(`[useCurrentLocale] Invalid locale: ${locale}`);

  return language;
}
