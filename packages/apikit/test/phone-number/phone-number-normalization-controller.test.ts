import { PhoneNumberNormalizationControllerImpl } from '@src-internal/phone-number/phone-number-normalization-controller';
import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error';
import { PhoneNumberFormat } from '@/phone-number';

describe('PhoneNumberNormalizationController', () => {
  const controller = new PhoneNumberNormalizationControllerImpl();

  it('formats a phone number written without + for its default country', () => {
    const options = { defaultCountry: 'SK' };

    expect(controller.normalize('0903 123 456', options)).toBe('+421903123456');
    expect(controller.normalize('0903 123 456', { ...options, format: PhoneNumberFormat.International })).toBe(
      '+421 903 123 456',
    );
    expect(controller.normalize('+421903123456', { format: PhoneNumberFormat.National })).toBe('0903 123 456');
  });

  it('rejects an invalid phone number', () => {
    expect(() => controller.normalize('+421 123')).toThrow(ApiError);
    expect(() => controller.normalize('+421 123')).toThrow(
      expect.objectContaining({ code: 'INVALID_PHONE_NUMBER_FORMAT' }),
    );
  });
});
