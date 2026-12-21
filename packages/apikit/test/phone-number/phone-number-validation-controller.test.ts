import { PhoneNumberValidationControllerImpl } from '@src-internal/phone-number/phone-number-validation-controller';
import { describe, expect, it } from 'vitest';

describe('PhoneNumberValidationController', () => {
  const sut = new PhoneNumberValidationControllerImpl();

  it.each<[string, string | undefined, boolean]>([
    ['+421 903 123 456', undefined, true],
    ['0903 123 456', 'SK', true],
    ['0903 123 456', undefined, false],
    ['call +421 903 123 456 now', undefined, false],
  ])('given %s and the default country %s, when it is validated, then it is %s', (phoneNumber, country, expected) => {
    const isValid = sut.isValid(phoneNumber, country);

    expect(isValid).toBe(expected);
  });
});
