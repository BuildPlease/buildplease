import { type JSONSerializable, filterObject, IdentifiedError } from '@buildplease/core';
import { FrameworkIdentity } from '@buildplease/identity';

const ERROR_NAME = 'ApiError';

export type ApiErrorDetails = unknown;

export interface ApiErrorProperties {
  code: string;
  message: string;
  statusCode: number;
  details?: ApiErrorDetails;
}

export class ApiError extends IdentifiedError implements ApiErrorProperties, JSONSerializable {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.ApiError`);

  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: ApiErrorDetails;

  public constructor({ code, message, statusCode, details }: ApiErrorProperties) {
    super(ERROR_NAME, message);

    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }

  public toJSON(): any {
    const json = {
      code: this.code,
      message: this.message,
      details: formatDetails(this.details),
    };

    return filterObject(json, {
      filterNull: true,
      filterUndefined: true,
      filterEmptyString: true,
      filterEmptyObject: true,
    });
  }
}

// MARK: - Private

function formatDetails(details: ApiErrorDetails): unknown {
  if (details === undefined || details === null) return undefined;
  if (typeof details === 'string') return { _errors: [details] };
  if (isStringArray(details)) return { _errors: details };

  return details;
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
