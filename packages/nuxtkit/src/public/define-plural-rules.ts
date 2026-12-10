import { findLocale } from '@buildplease/core';
import type { PluralizationRule } from 'vue-i18n';

const PLURAL_CATEGORY_ORDER: readonly Intl.LDMLPluralRule[] = ['zero', 'one', 'two', 'few', 'many', 'other'];
const ZERO_FORM_INDEX = 0;

/**
 * @description Makes vue-i18n plural rules that pick message forms in the CLDR category order of each locale.
 * @param locales - Locale codes of the application, such as `en-GB` or `sk`.
 * @returns A plural rule for each locale code.
 * @throws {Error} If a locale code is not a valid locale tag.
 * @example
 * definePluralRules(['en-GB', 'sk']);
 * // sk: '{n} položka | {n} položky | {n} položiek' (one, few, other)
 * // en-GB: 'no items | one item | {n} items' (zero, one, other)
 */
export function definePluralRules(locales: readonly string[]): Record<string, PluralizationRule> {
  return Object.fromEntries(locales.map((locale) => [locale, makePluralRule(locale)]));
}

function makePluralRule(locale: string): PluralizationRule {
  const pluralRules = new Intl.PluralRules(resolvePluralLocale(locale));
  const categories = sortCategories(pluralRules.resolvedOptions().pluralCategories);

  return (choice, choicesLength) => {
    const hasZeroForm = choicesLength > categories.length;
    if (hasZeroForm && choice === 0) return ZERO_FORM_INDEX;

    const firstCategoryIndex = hasZeroForm ? ZERO_FORM_INDEX + 1 : ZERO_FORM_INDEX;
    const formIndex = firstCategoryIndex + categories.indexOf(pluralRules.select(choice));
    const lastFormIndex = choicesLength - 1;

    return Math.min(formIndex, lastFormIndex);
  };
}

function resolvePluralLocale(code: string): string {
  const locale = findLocale(code);
  if (!locale) throw new Error(`Invalid locale: ${code}`);

  return locale;
}

function sortCategories(categories: readonly Intl.LDMLPluralRule[]): Intl.LDMLPluralRule[] {
  return PLURAL_CATEGORY_ORDER.filter((category) => categories.includes(category));
}
