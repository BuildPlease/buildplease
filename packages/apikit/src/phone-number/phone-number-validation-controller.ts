export interface PhoneNumberValidationController {
  /**
   * @description Checks whether a value is a valid phone number.
   * @param phoneNumber - Phone number, with `+` and the country calling code or in the national form of `defaultCountry`.
   * @param defaultCountry - ISO 3166-1 alpha-2 code used for numbers written without `+`, such as `SK`.
   * @returns `true` for a valid phone number.
   */
  isValid(phoneNumber: string, defaultCountry?: string): boolean;
}
