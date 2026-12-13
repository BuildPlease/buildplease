import { ObjectId } from '@neutral/object-id/object-id';
import { describe, expect, it } from 'vitest';

describe('ObjectId', () => {
  it('uses the canonical value for strings and ObjectIds', () => {
    const id = new ObjectId(' abc ');

    expect(id.value).toBe('abc');
    expect(id.equals('abc')).toBe(true);
    expect(id.equals(new ObjectId(' abc '))).toBe(true);
    expect(id.equals(' abc ')).toBe(true);
    expect(id.compare(' abc ')).toBe(0);
    expect(id.compare(' abd ')).toBe(-1);
    expect(id.compare(new ObjectId('abb'))).toBe(1);
  });

  it('returns false for invalid values and requires a valid id for ordering', () => {
    const id = new ObjectId('abc');

    expect(id.equals('')).toBe(false);
    expect(id.equals('  ')).toBe(false);
    expect(id.equals(42)).toBe(false);
    expect(() => id.compare('  ')).toThrow('Invalid ObjectId');
  });
});
