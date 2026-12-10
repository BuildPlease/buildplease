import '@neutral/utils/string-extensions';
import { capitalized } from '@neutral/utils/string-utils';
import { describe, expect, it } from 'vitest';

describe('String extensions', () => {
  it('capitalizes strings like capitalized()', () => {
    expect('sample'.capitalized()).toBe('Sample');
    expect(''.capitalized()).toBe(capitalized(''));
  });

  it('defines capitalized as a non-enumerable method', () => {
    expect(Object.getOwnPropertyDescriptor(String.prototype, 'capitalized')?.enumerable).toBe(false);
  });
});
