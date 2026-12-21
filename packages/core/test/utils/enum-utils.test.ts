import { mapToEnum } from '@neutral/utils/enum-utils';
import { describe, expect, it } from 'vitest';

enum LogLevel {
  Info = 'info',
  Warn = 'warn',
}

enum RetryMode {
  None = 0,
  Safe = 1,
}

describe('mapToEnum', () => {
  it.each([
    ['a padded value', LogLevel.Info, ' info '],
    ['an uppercase key', LogLevel.Warn, 'WARN'],
  ])('given %s, when it is mapped to a string enum, then it returns %s', (_name, expected, input) => {
    const result = mapToEnum(input, LogLevel);

    expect(result).toBe(expected);
  });

  it.each([
    ['a lowercase key', RetryMode.Safe, 'safe'],
    ['a number value', RetryMode.None, 0],
  ])('given %s, when it is mapped to a numeric enum, then it returns %s', (_name, expected, input) => {
    const result = mapToEnum(input, RetryMode);

    expect(result).toBe(expected);
  });

  it.each([
    ['an unknown string', 'missing'],
    ['an object', {}],
  ])('given %s, when it is mapped to an enum, then it returns null', (_name, input) => {
    const result = mapToEnum(input, LogLevel);

    expect(result).toBeNull();
  });
});
