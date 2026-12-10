export interface EmailValidationController {
  /**
   * @description Checks whether a value is an email address.
   * @param email - Value to check.
   * @returns `true` for an email address.
   */
  isValid(email: string): boolean;
}
