import { findLocale, getLanguage } from '@buildplease/core';

export function findLanguage(locale: string): string | undefined {
  const canonicalLocale = findLocale(locale);
  if (!canonicalLocale) return undefined;

  return getLanguage(canonicalLocale);
}
