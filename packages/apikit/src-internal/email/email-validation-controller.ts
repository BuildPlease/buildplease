import { injectable } from 'inversify';
import validator from 'validator';

import type { EmailValidationController } from '@/email';

@injectable()
export class EmailValidationControllerImpl implements EmailValidationController {
  public isValid(email: string): boolean {
    return validator.isEmail(email);
  }
}
