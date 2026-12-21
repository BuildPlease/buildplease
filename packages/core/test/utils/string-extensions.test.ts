import '@neutral/utils/string-extensions';
import { describe, expect, it } from 'vitest';

describe('String extensions', () => {
  it('when a string is capitalized, then its first character is upper case', () => {
    const result = 'sample'.capitalized();

    expect(result).toBe('Sample');
  });

  it('when the String prototype is read, then capitalized is not enumerable', () => {
    const result = Object.getOwnPropertyDescriptor(String.prototype, 'capitalized');

    expect(result?.enumerable).toBe(false);
  });
});
