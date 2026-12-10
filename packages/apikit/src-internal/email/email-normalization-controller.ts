import { inject, injectable } from 'inversify';
import validator from 'validator';

import type { EmailNormalizationController, EmailNormalizationOptions, EmailValidationController } from '@/email';
import { ApiErrorFactory } from '@/error';
import { Symbols } from '@/symbols';

const CANONICAL_EMAIL_OPTIONS = {
  all_lowercase: true,
  gmail_lowercase: true,
  gmail_remove_dots: true,
  gmail_remove_subaddress: true,
  gmail_convert_googlemaildotcom: true,
  outlookdotcom_lowercase: true,
  outlookdotcom_remove_subaddress: true,
  yahoo_lowercase: true,
  yahoo_remove_subaddress: true,
  icloud_lowercase: true,
  icloud_remove_subaddress: true,
} as const satisfies validator.NormalizeEmailOptions;

@injectable()
export class EmailNormalizationControllerImpl implements EmailNormalizationController {
  public constructor(
    @inject(Symbols.DI.Email.ValidationController)
    private readonly validation: EmailValidationController,
  ) {}

  public normalize(email: string, options: EmailNormalizationOptions = {}): string {
    const value = email.trim();

    if (!this.validation.isValid(value)) throw ApiErrorFactory.make('Email.INVALID_FORMAT');
    if (options.canonical !== true) return value.toLowerCase();

    return makeCanonicalEmail(value);
  }
}

function makeCanonicalEmail(email: string): string {
  const canonical = validator.normalizeEmail(email, CANONICAL_EMAIL_OPTIONS);

  if (!canonical) throw ApiErrorFactory.make('Email.INVALID_FORMAT');

  return canonical;
}
