import { EmailErrors } from '@/email/email-errors';
import { PhoneNumberErrors } from '@/phone-number/phone-number-errors';
import { ServerErrors } from '@/server/server-errors';
import { ValidationErrors } from '@/validation/validation-errors';

import { defineErrors } from './api-error-definition';
import { AuthorizationErrors, CommonErrors, FormatErrors, LimitErrors } from './common-errors';

export const ApiErrorCodes = defineErrors({
  Common: CommonErrors,
  Server: ServerErrors,
  Limit: LimitErrors,
  Authorization: AuthorizationErrors,
  Validation: ValidationErrors,
  Format: FormatErrors,
  Email: EmailErrors,
  PhoneNumber: PhoneNumberErrors,
} as const);
