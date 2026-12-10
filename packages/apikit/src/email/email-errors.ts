import { defineErrors } from '@/error/api-error-definition';
import { ApiKitL10n } from '#l10n';

export const EmailErrors = defineErrors({
  INVALID_FORMAT: {
    message: ApiKitL10n.Apikit.Errors.Email.InvalidFormat,
    code: 'INVALID_EMAIL_FORMAT',
    statusCode: 400,
  },
});
