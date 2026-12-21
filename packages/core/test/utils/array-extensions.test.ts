import '@neutral/utils/array-extensions';
import { describe, expect, it } from 'vitest';

describe('Array extensions', () => {
  it.each<[string, boolean, unknown[]]>([
    ['an empty array', true, []],
    ['an array with a value', false, ['value']],
  ])('given %s, when it is checked for emptiness, then it returns %s', (_name, expected, sut) => {
    const result = sut.isEmpty();

    expect(result).toBe(expected);
  });

  it('when an array is enumerated with for...in, then isEmpty is not a key', () => {
    const keys: string[] = [];

    for (const key in ['value']) keys.push(key);

    expect(keys).toEqual(['0']);
  });
});
