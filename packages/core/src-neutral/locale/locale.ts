const SUBTAG_SEPARATOR = '-';
const UNDERSCORE_PATTERN = /_/gu;

/**
 * @description Finds the canonical BCP 47 form of a locale tag.
 * @param value - Locale tag in any letter case, with `-` or `_` between subtags, such as `en_us`.
 * @returns The canonical tag, such as `en-US`, or `undefined` for an empty or invalid value.
 */
export function findLocale(value: string): string | undefined {
  const tag = value.trim().replace(UNDERSCORE_PATTERN, SUBTAG_SEPARATOR);

  if (tag === '') return undefined;

  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}

/**
 * @description Gets the base language subtag of a locale tag.
 * @param locale - BCP 47 locale tag, such as `sk-SK`.
 * @returns The language subtag, such as `sk`.
 * @throws {RangeError} If the value is not a valid locale tag.
 */
export function getLanguage(locale: string): string {
  return new Intl.Locale(locale).language;
}
