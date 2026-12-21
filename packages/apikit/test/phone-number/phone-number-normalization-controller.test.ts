import { PhoneNumberNormalizationControllerImpl } from '@src-internal/phone-number/phone-number-normalization-controller';
import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error';
import { type PhoneNumberNormalizationOptions, PhoneNumberFormat } from '@/phone-number';

describe('PhoneNumberNormalizationController', () => {
  const sut = new PhoneNumberNormalizationControllerImpl();

  it.each<[string, PhoneNumberNormalizationOptions, string]>([
    ['no format', { defaultCountry: 'SK' }, '+421903123456'],
    ['the international format', { defaultCountry: 'SK', format: PhoneNumberFormat.International }, '+421 903 123 456'],
    ['the national format', { defaultCountry: 'SK', format: PhoneNumberFormat.National }, '0903 123 456'],
  ])(
    'given %s, when a number without + is normalized for its default country, then it is written that way',
    (_name, options, expected) => {
      const phoneNumber = sut.normalize('0903123456', options);

      expect(phoneNumber).toBe(expected);
    },
  );

  it('given an invalid phone number, when it is normalized, then it fails', () => {
    expect(() => sut.normalize('+421 123')).toThrow(ApiError);
  });
});
