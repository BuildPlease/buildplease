export interface EmailNormalizationOptions {
  /**
   * @description Applies provider rules: Gmail dots, and the subaddresses of Gmail, Outlook, Yahoo and iCloud.
   * @default false
   */
  readonly canonical?: boolean;
}

export interface EmailNormalizationController {
  /**
   * @description Validates an email address, then trims and lowercases it.
   * @param email - Email address.
   * @param options - Normalization options.
   * @returns The normalized email address.
   * @throws ApiError `Email.INVALID_FORMAT` when the value is not an email address.
   */
  normalize(email: string, options?: EmailNormalizationOptions): string;
}
