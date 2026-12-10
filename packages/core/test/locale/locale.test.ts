import { findLocale, getLanguage } from '@neutral/locale/locale';
import { describe, expect, it } from 'vitest';

describe('findLocale', () => {
  it('returns the canonical form of a locale tag', () => {
    expect(findLocale(' en_us ')).toBe('en-US');
    expect(findLocale('SK')).toBe('sk');
    expect(findLocale('zh_hant_tw')).toBe('zh-Hant-TW');
  });

  it('returns undefined for empty or invalid tags', () => {
    expect(findLocale('')).toBeUndefined();
    expect(findLocale('   ')).toBeUndefined();
    expect(findLocale('en--US')).toBeUndefined();
    expect(findLocale('not a locale')).toBeUndefined();
  });
});

describe('getLanguage', () => {
  it('returns the base language subtag', () => {
    expect(getLanguage('sk-SK')).toBe('sk');
    expect(getLanguage('zh-Hant-TW')).toBe('zh');
    expect(() => getLanguage('')).toThrow(RangeError);
  });
});
