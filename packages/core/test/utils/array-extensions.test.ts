import '@neutral/utils/array-extensions';
import { describe, expect, it } from 'vitest';

describe('Array extensions', () => {
  it('detects empty arrays', () => {
    expect([].isEmpty()).toBe(true);
    expect(['value'].isEmpty()).toBe(false);
  });

  it('keeps isEmpty out of for...in', () => {
    const keys: string[] = [];

    for (const key in ['value']) keys.push(key);

    expect(keys).toEqual(['0']);
  });
});
