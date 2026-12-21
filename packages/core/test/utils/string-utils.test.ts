import {
  capitalized,
  emptyOrUndefinedStringToNull,
  isNonEmptyString,
  isNullOrEmpty,
  toPascalCase,
} from '@neutral/utils/string-utils';
import { describe, expect, it } from 'vitest';

describe('string utils', () => {
  it.each([
    ['a padded value', true, ' value '],
    ['a blank string', false, '   '],
    ['undefined', false, undefined],
  ])('given %s, when it is checked as a non-empty string, then it returns %s', (_name, expected, value) => {
    const result = isNonEmptyString(value);

    expect(result).toBe(expected);
  });

  it.each([
    ['null', true, null],
    ['undefined', true, undefined],
    ['a blank string', true, '   '],
    ['a value', false, 'value'],
  ])('given %s, when it is checked as null or empty, then it returns %s', (_name, expected, value) => {
    const result = isNullOrEmpty(value);

    expect(result).toBe(expected);
  });

  it.each([
    ['an empty string', null, ''],
    ['undefined', null, undefined],
    ['a value', 'value', 'value'],
  ])('given %s, when it is normalized, then it returns %s', (_name, expected, value) => {
    const result = emptyOrUndefinedStringToNull(value);

    expect(result).toBe(expected);
  });

  it.each([
    ['a word', 'sample', 'Sample'],
    ['an empty string', '', ''],
  ])('given %s, when it is capitalized, then it returns the capitalized form', (_name, value, expected) => {
    const result = capitalized(value);

    expect(result).toBe(expected);
  });

  it.each([
    ['separated words', 'email_code-sent', 'EmailCodeSent'],
    ['a camel case word', 'apiKey', 'ApiKey'],
    ['separators only', '--', ''],
  ])('given %s, when it is joined in PascalCase, then it returns its words in PascalCase', (_name, value, expected) => {
    const result = toPascalCase(value);

    expect(result).toBe(expected);
  });
});
