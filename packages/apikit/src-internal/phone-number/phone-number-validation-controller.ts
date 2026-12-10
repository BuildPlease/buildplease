import { injectable } from 'inversify';

import type { PhoneNumberValidationController } from '@/phone-number';

import { findPhoneNumber } from './find-phone-number';

@injectable()
export class PhoneNumberValidationControllerImpl implements PhoneNumberValidationController {
  public isValid(phoneNumber: string, defaultCountry?: string): boolean {
    return findPhoneNumber(phoneNumber, defaultCountry) !== undefined;
  }
}
