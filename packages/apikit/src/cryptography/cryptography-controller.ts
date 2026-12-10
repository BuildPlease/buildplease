import type { DigestOptions, MacOptions, PasswordHashOptions } from './cryptography-options';

/**
 * @description Generic cryptography primitives for Node runtime code.
 */
export interface CryptographyController {
  /**
   * @description Generates a digest for a UTF-8 string value.
   */
  digest(value: string, options: DigestOptions): string;

  /**
   * @description Generates a message authentication code for a UTF-8 string value.
   */
  mac(value: string, options: MacOptions): string;

  /**
   * @description Verifies a message authentication code in constant time when lengths match.
   */
  verifyMac(value: string, expected: string, options: MacOptions): boolean;

  /**
   * @description Hashes a password using the selected password hashing algorithm.
   */
  hashPassword(password: string, options: PasswordHashOptions): Promise<string>;

  /**
   * @description Verifies a password against an encoded password hash.
   */
  verifyPassword(password: string, hash: string): Promise<boolean>;

  /**
   * @description Compares two strings in constant time when lengths match.
   */
  timingSafeEqual(left: string, right: string): boolean;
}
