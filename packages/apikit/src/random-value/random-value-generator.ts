import type { GenerateNumberOptions, GenerateStringOptions } from './random-value-generator-options';

/**
 * @description Generator limits.
 */
export const RANDOM_VALUE_GENERATOR_LIMITS = {
  maxStringLength: 4096,
  randomIntegerRangeLimit: 2 ** 48,
} as const;

/**
 * @description Default options for `RandomValueGenerator.generateString`.
 */
export const DEFAULT_GENERATE_STRING_OPTIONS = {
  length: 8,
  alphabet: 'alphanumeric',
} as const satisfies Required<GenerateStringOptions>;

/**
 * @description Crypto-safe random primitive value generator.
 */
export interface RandomValueGenerator {
  /**
   * @description Generates a random integer inside an inclusive range.
   * @example
   * ```ts
   * generator.generateNumber({ min: 1000, max: 9999 });
   * ```
   * @throws Error when `min`, `max`, or the requested range is invalid.
   */
  generateNumber(options: GenerateNumberOptions): number;

  /**
   * @description Generates a random string from an alphabet.
   * @default DEFAULT_GENERATE_STRING_OPTIONS
   * @example
   * ```ts
   * generator.generateString({ length: 6, alphabet: 'decimal' });
   * ```
   * @example
   * ```ts
   * generator.generateString({ length: 64, alphabet: 'base64url' });
   * ```
   * @throws Error when `length` or `alphabet` is invalid.
   */
  generateString(options?: GenerateStringOptions): string;

  /**
   * @description Generates a random UUID v4 string.
   * @example
   * ```ts
   * generator.generateUuidV4();
   * ```
   */
  generateUuidV4(): string;

  /**
   * @description Generates a time-ordered UUID v7 string.
   * @example
   * ```ts
   * generator.generateUuidV7();
   * ```
   */
  generateUuidV7(): string;
}
