import { EmailNormalizationControllerImpl } from '@src-internal/email/email-normalization-controller';
import { EmailValidationControllerImpl } from '@src-internal/email/email-validation-controller';
import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error';

describe('EmailNormalizationController', () => {
  const controller = new EmailNormalizationControllerImpl(new EmailValidationControllerImpl());

  it('trims and lowercases an email address', () => {
    expect(controller.normalize(' First.Last+Tag@Gmail.com ')).toBe('first.last+tag@gmail.com');
  });

  it('applies provider rules when canonical', () => {
    expect(controller.normalize(' First.Last+Tag@Gmail.com ', { canonical: true })).toBe('firstlast@gmail.com');
  });

  it('rejects an invalid email address', () => {
    expect(() => controller.normalize('invalid')).toThrow(ApiError);
    expect(() => controller.normalize('invalid')).toThrow(expect.objectContaining({ code: 'INVALID_EMAIL_FORMAT' }));
  });
});
