import { injectable } from 'inversify';
import type { PhoneNumber } from 'libphonenumber-js/max';

import { ApiErrorFactory } from '@/error';
import {
  type PhoneNumberNormalizationController,
  type PhoneNumberNormalizationOptions,
  PhoneNumberFormat,
} from '@/phone-number';

import { findPhoneNumber } from './find-phone-number';

@injectable()
export class PhoneNumberNormalizationControllerImpl implements PhoneNumberNormalizationController {
  public normalize(phoneNumber: string, options: PhoneNumberNormalizationOptions = {}): string {
    const parsed = findPhoneNumber(phoneNumber, options.defaultCountry);

    if (!parsed) throw ApiErrorFactory.make('PhoneNumber.INVALID_FORMAT');

    return formatPhoneNumber(parsed, options.format ?? PhoneNumberFormat.E164);
  }
}

function formatPhoneNumber(phoneNumber: PhoneNumber, format: PhoneNumberFormat): string {
  switch (format) {
    case PhoneNumberFormat.E164:
      return phoneNumber.number;
    case PhoneNumberFormat.International:
      return phoneNumber.formatInternational();
    case PhoneNumberFormat.National:
      return phoneNumber.formatNational();
  }
}
