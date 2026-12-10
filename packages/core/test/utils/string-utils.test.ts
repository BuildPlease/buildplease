import {
  capitalized,
  emptyOrUndefinedStringToNull,
  isNonEmptyString,
  isNullOrEmpty,
  toPascalCase,
} from '@neutral/utils/string-utils';
import { describe, expect, expectTypeOf, it } from 'vitest';

describe('string utils', () => {
  it('detects non-empty strings', () => {
    expect(isNonEmptyString(' value ')).toBe(true);
    expect(isNonEmptyString('   ')).toBe(false);
    expect(isNonEmptyString(undefined)).toBe(false);
  });

  it('detects null or empty values', () => {
    expect(isNullOrEmpty(null)).toBe(true);
    expect(isNullOrEmpty(undefined)).toBe(true);
    expect(isNullOrEmpty('   ')).toBe(true);
    expect(isNullOrEmpty('value')).toBe(false);
  });

  it('does not narrow a blank string to the empty string', () => {
    const value = '   ' as string | null;

    if (isNullOrEmpty(value)) expectTypeOf(value).toEqualTypeOf<string | null>();
  });

  it('normalizes optional string values', () => {
    expect(emptyOrUndefinedStringToNull('')).toBeNull();
    expect(emptyOrUndefinedStringToNull(undefined)).toBeNull();
    expect(emptyOrUndefinedStringToNull('value')).toBe('value');
    expectTypeOf(emptyOrUndefinedStringToNull).parameter(0).toEqualTypeOf<string | undefined>();
  });

  it('capitalizes the first character', () => {
    expect(capitalized('sample')).toBe('Sample');
    expect(capitalized('')).toBe('');
  });

  it('joins alphanumeric words in PascalCase', () => {
    expect(toPascalCase('email_code-sent')).toBe('EmailCodeSent');
    expect(toPascalCase('apiKey')).toBe('ApiKey');
    expect(toPascalCase('--')).toBe('');
  });
});
