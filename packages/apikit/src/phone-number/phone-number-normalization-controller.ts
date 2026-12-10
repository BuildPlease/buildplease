import type { PhoneNumberFormat } from './phone-number-format';

export interface PhoneNumberNormalizationOptions {
  /**
   * @description Format of the normalized phone number.
   * @default PhoneNumberFormat.E164
   */
  readonly format?: PhoneNumberFormat;

  /**
   * @description ISO 3166-1 alpha-2 code used for numbers written without `+`, such as `SK`.
   */
  readonly defaultCountry?: string;
}

export interface PhoneNumberNormalizationController {
  /**
   * @description Validates a phone number, then formats it.
   * @param phoneNumber - Phone number.
   * @param options - Normalization options.
   * @returns The phone number in the requested format.
   * @throws ApiError `PhoneNumber.INVALID_FORMAT` when the value is not a valid phone number.
   */
  normalize(phoneNumber: string, options?: PhoneNumberNormalizationOptions): string;
}
