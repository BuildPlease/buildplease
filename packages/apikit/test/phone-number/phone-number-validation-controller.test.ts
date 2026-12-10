import { PhoneNumberValidationControllerImpl } from '@src-internal/phone-number/phone-number-validation-controller';
import { describe, expect, it } from 'vitest';

describe('PhoneNumberValidationController', () => {
  const controller = new PhoneNumberValidationControllerImpl();

  it('accepts a phone number with + and one in the national form of the default country', () => {
    expect(controller.isValid('+421 903 123 456')).toBe(true);
    expect(controller.isValid('0903 123 456', 'SK')).toBe(true);
  });

  it('rejects a national number without a default country and a number inside other text', () => {
    expect(controller.isValid('0903 123 456')).toBe(false);
    expect(controller.isValid('call +421 903 123 456 now')).toBe(false);
  });
});
