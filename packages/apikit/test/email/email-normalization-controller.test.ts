import { EmailNormalizationControllerImpl } from '@src-internal/email/email-normalization-controller';
import { EmailValidationControllerImpl } from '@src-internal/email/email-validation-controller';
import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error';

describe('EmailNormalizationController', () => {
  const sut = new EmailNormalizationControllerImpl(new EmailValidationControllerImpl());

  it('when an email address is normalized, then it is trimmed and lowercased', () => {
    const email = sut.normalize(' First.Last+Tag@Gmail.com ');

    expect(email).toBe('first.last+tag@gmail.com');
  });

  it('given the canonical option, when an email address is normalized, then the provider rules apply', () => {
    const email = sut.normalize(' First.Last+Tag@Gmail.com ', { canonical: true });

    expect(email).toBe('firstlast@gmail.com');
  });

  it('given an invalid email address, when it is normalized, then it fails', () => {
    expect(() => sut.normalize('invalid')).toThrow(ApiError);
  });
});
