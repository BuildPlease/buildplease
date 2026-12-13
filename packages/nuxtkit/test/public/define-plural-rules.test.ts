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
    const slovak = setup('sk', 'žiadna položka | {n} položka | {n} položky | {n} položiek');
    const russian = setup('ru', 'нет яблок | {n} яблоко | {n} яблока | {n} яблок');
    const french = setup('fr', 'aucun élément | {n} élément | {n} éléments');

    expect([0, 1, 5].map(english)).toEqual(['no items', 'one item', '5 items']);
    expect([0, 1, 3, 5].map(slovak)).toEqual(['žiadna položka', '1 položka', '3 položky', '5 položiek']);
    expect([0, 1, 3, 5].map(russian)).toEqual(['нет яблок', '1 яблоко', '3 яблока', '5 яблок']);
    expect([0, 1, 2].map(french)).toEqual(['aucun élément', '1 élément', '2 éléments']);
  });

  it('uses the last form for fractions and round millions', () => {
    const slovak = setup('sk', '{n} položka | {n} položky | {n} položiek');
    const french = setup('fr', '{n} élément | {n} éléments');

    expect(slovak(1.5)).toBe('1.5 položiek');
    expect(french(1_000_000)).toBe('1000000 éléments');
  });

  it('rejects an invalid locale code', () => {
    expect(() => definePluralRules(['en GB'])).toThrow('Invalid locale: en GB');
  });
});
