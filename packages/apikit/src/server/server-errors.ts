import { defineErrors } from '@/error/api-error-definition';
import { ApiKitL10n } from '#l10n';

export const ServerErrors = defineErrors({
  INTERNAL_SERVER_ERROR: {
    message: ApiKitL10n.Apikit.Errors.Server.Internal,
    code: 'INTERNAL_SERVER_ERROR',
    statusCode: 500,
  },
  SERVICE_UNAVAILABLE: {
    message: ApiKitL10n.Apikit.Errors.Server.Unavailable,
    code: 'SERVICE_UNAVAILABLE',
    statusCode: 503,
  },
  DEPENDENCY_FAILED: {
    message: ApiKitL10n.Apikit.Errors.Server.DependencyFailed,
    code: 'DEPENDENCY_FAILED',
    statusCode: 424,
  },
  TIMEOUT: {
    message: ApiKitL10n.Apikit.Errors.Server.Timeout,
    code: 'TIMEOUT',
    statusCode: 504,
  },
});
