import { ObjectId } from '@neutral/object-id/object-id';
import { describe, expect, it } from 'vitest';

describe('ObjectId', () => {
  it.each([
    ['a padded string', ' abc '],
    ['an ObjectId', new ObjectId('abc')],
  ])('given a padded id, when it is compared with %s of the same value, then they are equal', (_name, other) => {
    const sut = new ObjectId(' abc ');

    const result = sut.equals(other);

    expect(result).toBe(true);
  });

  it.each([
    ['an equal padded string', 0, ' abc '],
    ['a greater padded string', -1, ' abd '],
    ['a lesser ObjectId', 1, new ObjectId('abb')],
  ])('when it is ordered against %s, then it returns %s', (_name, expected, other) => {
    const sut = new ObjectId(' abc ');

    const result = sut.compare(other);

    expect(result).toBe(expected);
  });

  it('given a number, when it is compared for equality, then it is not equal', () => {
    const sut = new ObjectId('abc');

    const result = sut.equals(42);

    expect(result).toBe(false);
  });

  it('given a blank string, when an id is ordered against it, then it throws', () => {
    const sut = new ObjectId('abc');

    expect(() => sut.compare('  ')).toThrow();
  });
});
