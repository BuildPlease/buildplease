import { randomInt } from 'node:crypto';

import { injectable } from 'inversify';
import { v4 as uuidV4, v7 as uuidV7 } from 'uuid';

import {
  type GenerateNumberOptions,
  type GenerateStringOptions,
  type RandomValueAlphabet,
  type RandomValueAlphabetPreset,
  type RandomValueGenerator,
  DEFAULT_GENERATE_STRING_OPTIONS,
  RANDOM_VALUE_GENERATOR_LIMITS,
} from '@/random-value';

const ALPHABETS: Record<RandomValueAlphabetPreset, string> = {
  decimal: '0123456789',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  letters: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  alphanumeric: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  hex: '0123456789abcdef',
  base64: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',
  base64url: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
};

@injectable()
export class RandomValueGeneratorImpl implements RandomValueGenerator {
  // MARK: - Public

  public generateNumber(options: GenerateNumberOptions): number {
    this.assertGenerateNumberOptions(options);

    if (options.min === options.max) {
      return options.min;
    }

    return randomInt(options.min, options.max + 1);
  }

  public generateString(options: GenerateStringOptions = DEFAULT_GENERATE_STRING_OPTIONS): string {
    const length = options.length ?? DEFAULT_GENERATE_STRING_OPTIONS.length;
    const alphabet = this.resolveAlphabet(options.alphabet ?? DEFAULT_GENERATE_STRING_OPTIONS.alphabet);

    this.assertStringLength(length);
    this.assertAlphabet(alphabet);

    let result = '';

    for (let index = 0; index < length; index++) {
      result += alphabet.charAt(randomInt(0, alphabet.length));
    }

    return result;
  }

  public generateUuidV4(): string {
    return uuidV4();
  }

  public generateUuidV7(): string {
    return uuidV7();
  }

  // MARK: - Private

  private resolveAlphabet(alphabet: RandomValueAlphabet): string {
    if (typeof alphabet === 'string') {
      return ALPHABETS[alphabet];
    }

    return alphabet.characters;
  }

  private assertGenerateNumberOptions(options: GenerateNumberOptions): void {
    if (!Number.isSafeInteger(options.min)) {
      throw new Error('GenerateNumberOptions.min must be a safe integer');
    }

    if (!Number.isSafeInteger(options.max)) {
      throw new Error('GenerateNumberOptions.max must be a safe integer');
    }

    if (options.max < options.min) {
      throw new Error('GenerateNumberOptions.max must be greater than or equal to min');
    }

    if (options.max === Number.MAX_SAFE_INTEGER) {
      throw new Error('GenerateNumberOptions.max must be lower than Number.MAX_SAFE_INTEGER');
    }

    if (options.max - options.min >= RANDOM_VALUE_GENERATOR_LIMITS.randomIntegerRangeLimit) {
      throw new Error(
        `GenerateNumberOptions range must be lower than ${RANDOM_VALUE_GENERATOR_LIMITS.randomIntegerRangeLimit}`,
      );
    }
  }

  private assertStringLength(length: number): void {
    if (!Number.isSafeInteger(length)) {
      throw new Error('GenerateStringOptions.length must be a safe integer');
    }

    if (length <= 0) {
      throw new Error('GenerateStringOptions.length must be greater than 0');
    }

    if (length > RANDOM_VALUE_GENERATOR_LIMITS.maxStringLength) {
      throw new Error(
        `GenerateStringOptions.length must be lower than or equal to ${RANDOM_VALUE_GENERATOR_LIMITS.maxStringLength}`,
      );
    }
  }

  private assertAlphabet(alphabet: string): void {
    if (alphabet.length < 2) {
      throw new Error('GenerateStringOptions.alphabet must contain at least 2 characters');
    }

    if (!/^[!-~]+$/.test(alphabet)) {
      throw new Error('GenerateStringOptions.alphabet must contain printable ASCII characters without whitespace');
    }

    if (new Set(alphabet).size !== alphabet.length) {
      throw new Error('GenerateStringOptions.alphabet must not contain duplicate characters');
    }
  }
}
