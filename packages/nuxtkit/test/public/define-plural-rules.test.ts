import { describe, expect, it } from 'vitest';
import { createI18n } from 'vue-i18n';

import { definePluralRules } from '@/src/public/define-plural-rules';

function setup(locale: string, message: string) {
  const i18n = createI18n({
    legacy: false,
    locale: locale,
    pluralRules: definePluralRules([locale]),
    messages: { [locale]: { item: message } },
  });

  return (count: number) => i18n.global.t('item', count);
}

describe('definePluralRules', () => {
  it('picks the form of the CLDR category, regions included', () => {
    const slovak = setup('sk', '{n} položka | {n} položky | {n} položiek');
    const russian = setup('ru', '{n} яблоко | {n} яблока | {n} яблок');
    const english = setup('en-GB', '{n} item | {n} items');

    expect([1, 3, 5, 0].map(slovak)).toEqual(['1 položka', '3 položky', '5 položiek', '0 položiek']);
    expect([21, 22, 25].map(russian)).toEqual(['21 яблоко', '22 яблока', '25 яблок']);
    expect([1, 2].map(english)).toEqual(['1 item', '2 items']);
  });

  it('uses one extra first form for zero', () => {
    const english = setup('en', 'no items | one item | {n} items');

    expect([0, 1, 5].map(english)).toEqual(['no items', 'one item', '5 items']);
  });

  it('rejects an invalid locale code', () => {
    expect(() => definePluralRules(['en GB'])).toThrow('Invalid locale: en GB');
  });
});
