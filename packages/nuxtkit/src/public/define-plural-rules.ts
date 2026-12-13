import { findLocale } from '@buildplease/core';
import type { PluralizationRule } from 'vue-i18n';

const PLURAL_CATEGORY_ORDER: readonly Intl.LDMLPluralRule[] = ['zero', 'one', 'two', 'few', 'many', 'other'];
const ZERO_FORM_INDEX = 0;
/**
 * Whole numbers below this limit reach every category that a message writes a form for. Fractions
 * (`many` in `sk`) and round millions (`many` in `fr`) reach categories that messages leave out.
 */
const WHOLE_NUMBER_LIMIT = 1000;

/**
 * @description Makes vue-i18n plural rules that pick message forms in the CLDR category order of each locale.
 * A message writes one form for each category that whole numbers use, optionally preceded by a form for zero.
 * A number in a category without a form, such as a fraction, uses the last form.
 * @param locales - Locale codes of the application, such as `en-GB` or `sk`.
 * @returns A plural rule for each locale code.
 * @throws {Error} If a locale code is not a valid locale tag.
 * @example
 * definePluralRules(['en-GB', 'sk']);
 * // sk: '{n} položka | {n} položky | {n} položiek' (one, few, other)
 * // sk: 'žiadna položka | {n} položka | {n} položky | {n} položiek' (zero, one, few, other)
 * // en-GB: 'no items | one item | {n} items' (zero, one, other)
 */
export function definePluralRules(locales: readonly string[]): Record<string, PluralizationRule> {
  return Object.fromEntries(locales.map((locale) => [locale, makePluralRule(locale)]));
}

function makePluralRule(locale: string): PluralizationRule {
  const pluralRules = new Intl.PluralRules(resolvePluralLocale(locale));
  const categories = listWholeNumberCategories(pluralRules);

  return (choice, choicesLength) => {
    const hasZeroForm = choicesLength > categories.length;
    if (hasZeroForm && choice === 0) return ZERO_FORM_INDEX;

    const firstCategoryIndex = hasZeroForm ? ZERO_FORM_INDEX + 1 : ZERO_FORM_INDEX;
    const categoryIndex = categories.indexOf(pluralRules.select(choice));
    const lastFormIndex = choicesLength - 1;

    if (categoryIndex < 0) return lastFormIndex;

    return Math.min(firstCategoryIndex + categoryIndex, lastFormIndex);
  };
}

function resolvePluralLocale(code: string): string {
  const locale = findLocale(code);
  if (!locale) throw new Error(`Invalid locale: ${code}`);

  return locale;
}

function listWholeNumberCategories(pluralRules: Intl.PluralRules): Intl.LDMLPluralRule[] {
  const categories = new Set<Intl.LDMLPluralRule>();

  for (let value = 0; value < WHOLE_NUMBER_LIMIT; value++) {
    categories.add(pluralRules.select(value));
  }

  return PLURAL_CATEGORY_ORDER.filter((category) => categories.has(category));
}
