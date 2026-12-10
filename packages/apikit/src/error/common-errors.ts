import { ApiKitL10n } from '#l10n';

import { defineErrors } from './api-error-definition';

export const CommonErrors = defineErrors({
  NOT_FOUND: {
    message: ApiKitL10n.Apikit.Errors.Common.NotFound,
    code: 'RESOURCE_NOT_FOUND',
    statusCode: 404,
  },
  RESOURCE_ALREADY_EXISTS: {
    message: ApiKitL10n.Apikit.Errors.Common.AlreadyExists,
    code: 'RESOURCE_ALREADY_EXISTS',
    statusCode: 409,
  },
});

export const LimitErrors = defineErrors({
  TOO_MANY_REQUESTS: {
    message: ApiKitL10n.Apikit.Errors.Limit.TooManyRequests,
    code: 'TOO_MANY_REQUESTS',
    statusCode: 429,
  },
});

export const AuthorizationErrors = defineErrors({
  UNAUTHORIZED: {
    message: ApiKitL10n.Apikit.Errors.Authorization.Unauthorized,
    code: 'UNAUTHORIZED',
    statusCode: 401,
  },
  FORBIDDEN: {
    message: ApiKitL10n.Apikit.Errors.Authorization.Forbidden,
    code: 'FORBIDDEN',
    statusCode: 403,
  },
});

export const FormatErrors = defineErrors({
  UNSUPPORTED_FORMAT: {
    message: ApiKitL10n.Apikit.Errors.Format.Unsupported,
    code: 'UNSUPPORTED_FORMAT',
    statusCode: 400,
  },
  MAX_SIZE_EXCEEDED: {
    message: ApiKitL10n.Apikit.Errors.Format.MaxSizeExceeded,
    code: 'MAX_SIZE_EXCEEDED',
    statusCode: 413,
  },
});
