import { ObjectId } from '@neutral/object-id/object-id';
import { describe, expect, it } from 'vitest';

describe('ObjectId', () => {
  it('compares raw values without normalizing them', () => {
    const id = new ObjectId('abc');

    expect(id.equals('abc')).toBe(true);
    expect(id.equals(new ObjectId(' abc '))).toBe(true);
    expect(id.equals(' abc ')).toBe(false);
    expect(id.equals('')).toBe(false);
    expect(id.equals(42)).toBe(false);
    expect(id.compare('abc')).toBe(0);
    expect(id.compare('abd')).toBe(-1);
    expect(id.compare('  ')).toBe(1);
  });
});
