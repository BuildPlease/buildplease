import { defineErrors } from '@/error/api-error-definition';
import { ApiKitL10n } from '#l10n';

export const ValidationErrors = defineErrors({
  BAD_REQUEST: {
    message: ApiKitL10n.Apikit.Errors.Validation.BadRequest,
    code: 'BAD_REQUEST',
    statusCode: 400,
  },
  INVALID_JSON_SYNTAX: {
    message: ApiKitL10n.Apikit.Errors.Validation.InvalidJsonSyntax,
    code: 'JSON_SYNTAX_ERROR',
    statusCode: 400,
  },
  INVALID_PROPERTIES: {
    message: ApiKitL10n.Apikit.Errors.Validation.InvalidProperties,
    code: 'INVALID_PROPERTIES',
    statusCode: 400,
  },
});
