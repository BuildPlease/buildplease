import { findLocale, getLanguage } from '@neutral/locale/locale';
import { describe, expect, it } from 'vitest';

describe('findLocale', () => {
  it('given a padded tag with underscores, when it is found, then it returns the canonical form', () => {
    const result = findLocale(' en_us ');

    expect(result).toBe('en-US');
  });

  it.each([
    ['a blank tag', '   '],
    ['an invalid tag', 'en--US'],
  ])('given %s, when it is found, then it is undefined', (_name, value) => {
    const result = findLocale(value);

    expect(result).toBeUndefined();
  });
});

describe('getLanguage', () => {
  it('when the language of a locale is read, then it returns the base language subtag', () => {
    const result = getLanguage('sk-SK');

    expect(result).toBe('sk');
  });

  it('given an invalid locale, when its language is read, then it throws a RangeError', () => {
    expect(() => getLanguage('')).toThrow(RangeError);
  });
});
