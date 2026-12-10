import { defineErrors } from '@/error/api-error-definition';
import { ApiKitL10n } from '#l10n';

export const PhoneNumberErrors = defineErrors({
  INVALID_FORMAT: {
    message: ApiKitL10n.Apikit.Errors.PhoneNumber.InvalidFormat,
    code: 'INVALID_PHONE_NUMBER_FORMAT',
    statusCode: 400,
  },
});
