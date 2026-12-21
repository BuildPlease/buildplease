import { describe, expect, it } from 'vitest';

import { definePluralRules } from '@/src/public/define-plural-rules';

describe('definePluralRules', () => {
  const sut = definePluralRules;

  it.each([
    ['sk', 3, 1, 0],
    ['sk', 3, 3, 1],
    ['sk', 3, 5, 2],
    ['sk', 3, 0, 2],
    ['ru', 3, 21, 0],
    ['ru', 3, 22, 1],
    ['ru', 3, 25, 2],
    ['en-GB', 2, 1, 0],
    ['en-GB', 2, 2, 1],
  ])('given %s with %s forms, when %s is chosen, then form %s is used', (locale, forms, count, expected) => {
    const index = sut([locale])[locale]?.(count, forms);

    expect(index).toBe(expected);
  });

  it.each([
    ['en', 3, 0, 0],
    ['en', 3, 1, 1],
    ['en', 3, 5, 2],
    ['sk', 4, 0, 0],
    ['sk', 4, 1, 1],
    ['sk', 4, 3, 2],
    ['sk', 4, 5, 3],
    ['ru', 4, 0, 0],
    ['ru', 4, 1, 1],
    ['ru', 4, 3, 2],
    ['ru', 4, 5, 3],
    ['fr', 3, 0, 0],
    ['fr', 3, 1, 1],
    ['fr', 3, 2, 2],
  ])(
    'given %s with a zero form among %s forms, when %s is chosen, then form %s is used',
    (locale, forms, count, expected) => {
      const index = sut([locale])[locale]?.(count, forms);

      expect(index).toBe(expected);
    },
  );

  it.each([
    ['sk', 3, 1.5, 2],
    ['fr', 2, 1_000_000, 1],
  ])(
    'given %s with %s forms, when %s has no form of its category, then the last form %s is used',
    (locale, forms, count, expected) => {
      const index = sut([locale])[locale]?.(count, forms);

      expect(index).toBe(expected);
    },
  );

  it('when a locale code is invalid, then it fails', () => {
    expect(() => sut(['en GB'])).toThrow();
  });
});
