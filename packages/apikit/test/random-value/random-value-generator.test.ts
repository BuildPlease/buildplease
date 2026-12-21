import type * as NodeCrypto from 'node:crypto';
import { randomInt } from 'node:crypto';

import { RandomValueGeneratorImpl } from '@src-internal/random-value/random-value-generator';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type GenerateNumberOptions, type GenerateStringOptions, RANDOM_VALUE_GENERATOR_LIMITS } from '@/random-value';

vi.mock('node:crypto', async (importOriginal) => {
  const crypto = await importOriginal<typeof NodeCrypto>();

  return { ...crypto, randomInt: vi.fn(crypto.randomInt) };
});

const randomIntSpy = vi.mocked(randomInt);

describe('RandomValueGenerator', () => {
  let sut: RandomValueGeneratorImpl;

  beforeEach(() => {
    randomIntSpy.mockClear();
    sut = new RandomValueGeneratorImpl();
  });

  it('given an equal minimum and maximum, when a number is generated, then it is that number', () => {
    const value = sut.generateNumber({ min: 7, max: 7 });

    expect(value).toBe(7);
  });

  it('when a number is generated from a range, then the maximum is included', () => {
    sut.generateNumber({ min: 10, max: 20 });

    expect(randomIntSpy).toHaveBeenCalledExactlyOnceWith(10, 21);
  });

  it.each<[string, GenerateNumberOptions]>([
    ['a maximum below the minimum', { min: 2, max: 1 }],
    ['a range over the limit', { min: 0, max: RANDOM_VALUE_GENERATOR_LIMITS.randomIntegerRangeLimit }],
  ])('given %s, when a number is generated, then it fails', (_name, options) => {
    expect(() => sut.generateNumber(options)).toThrow();
  });

  it.each<[string, GenerateStringOptions, RegExp]>([
    ['a preset alphabet', { length: 12, alphabet: 'decimal' }, /^\d{12}$/],
    ['a custom alphabet', { length: 16, alphabet: { characters: 'AB' } }, /^[AB]{16}$/],
  ])(
    'given %s, when a string is generated, then it has the length and only characters of it',
    (_name, options, pattern) => {
      const value = sut.generateString(options);

      expect(value).toMatch(pattern);
    },
  );

  it.each<[string, GenerateStringOptions]>([
    ['a zero length', { length: 0 }],
    ['an alphabet with a duplicate character', { alphabet: { characters: 'AA' } }],
    ['an alphabet with whitespace', { alphabet: { characters: 'A B' } }],
  ])('given %s, when a string is generated, then it fails', (_name, options) => {
    expect(() => sut.generateString(options)).toThrow();
  });
});
