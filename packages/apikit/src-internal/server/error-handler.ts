import { STATUS_CODES } from 'node:http';

import { type Logger, LogFlag } from '@buildplease/core/node';
import type { FastifyInstance, FastifyRequest } from 'fastify';

import { type ApiErrorCodes, type ApiErrorPath, ApiError, ApiErrorFactory } from '@/error';
import { RequestLogMetadata } from '@/request';

const LOG_PREFIX = '[Server]';
const FASTIFY_ERROR_CODE_PREFIX = 'FST_';
const CLIENT_ERROR_STATUS_MIN = 400;
const SERVER_ERROR_STATUS_MIN = 500;
const SERVER_ERROR_STATUS_MAX = 599;

type ApiKitErrorPath = ApiErrorPath<typeof ApiErrorCodes>;

const FastifyErrorCodePaths: Readonly<Partial<Record<string, ApiKitErrorPath>>> = {
  FST_ERR_CTP_EMPTY_JSON_BODY: 'Validation.INVALID_JSON_SYNTAX',
  FST_ERR_CTP_INVALID_JSON_BODY: 'Validation.INVALID_JSON_SYNTAX',
  FST_INVALID_MULTIPART_CONTENT_TYPE: 'Format.UNSUPPORTED_FORMAT',
};

const HttpStatusCodePaths: Readonly<Partial<Record<number, ApiKitErrorPath>>> = {
  400: 'Validation.BAD_REQUEST',
  401: 'Authorization.UNAUTHORIZED',
  403: 'Authorization.FORBIDDEN',
  404: 'Common.NOT_FOUND',
  413: 'Format.MAX_SIZE_EXCEEDED',
  415: 'Format.UNSUPPORTED_FORMAT',
  424: 'Server.DEPENDENCY_FAILED',
  429: 'Limit.TOO_MANY_REQUESTS',
  503: 'Server.SERVICE_UNAVAILABLE',
  504: 'Server.TIMEOUT',
};

const CLIENT_ERROR_FALLBACK_PATH: ApiKitErrorPath = 'Validation.BAD_REQUEST';

export interface ErrorHandlerOptions {
  readonly logger: Logger;
  readonly isDebug: boolean;
}

interface ServerError {
  readonly statusCode?: number;
  readonly code?: string;
  readonly validation?: unknown;
}

export function configureErrorHandler(server: FastifyInstance, options: ErrorHandlerOptions): void {
  server.setErrorHandler<ServerError>(async (error, request, reply) => {
    if (options.isDebug) options.logger.debug(`${LOG_PREFIX} Error Handler:`, { error: error });
    if (isInternalError(error)) logInternalError(options.logger, error, request);

    const response = makeErrorResponse(error);

    return reply.status(response.statusCode).send(response.toJSON());
  });
}

// MARK: - Private

function makeErrorResponse(error: ServerError): ApiError {
  if (error instanceof ApiError) return error;
  if (isValidationError(error)) return ApiErrorFactory.make('Validation.BAD_REQUEST');

  const statusCode = findHttpErrorStatus(error);
  if (statusCode === undefined) return ApiErrorFactory.make('Server.INTERNAL_SERVER_ERROR');

  const codePath =
    statusCode < SERVER_ERROR_STATUS_MIN && isFastifyError(error) && error.code
      ? FastifyErrorCodePaths[error.code]
      : undefined;
  const fallbackPath =
    statusCode >= SERVER_ERROR_STATUS_MIN ? 'Server.INTERNAL_SERVER_ERROR' : CLIENT_ERROR_FALLBACK_PATH;
  const response = ApiErrorFactory.make(codePath ?? HttpStatusCodePaths[statusCode] ?? fallbackPath);

  if (response.statusCode === statusCode) return response;

  return new ApiError({
    statusCode: statusCode,
    code: response.code,
    message: response.message,
  });
}

function logInternalError(logger: Logger, error: ServerError, request: FastifyRequest): void {
  logger.error(`${LOG_PREFIX} Internal Server Error`, {
    flag: LogFlag.Important,
    metadata: new RequestLogMetadata({ requestId: request.id }),
    error: error,
  });
}

function isInternalError(error: ServerError): boolean {
  if (error instanceof ApiError || isValidationError(error)) return false;

  const statusCode = findHttpErrorStatus(error);
  return statusCode === undefined || statusCode >= SERVER_ERROR_STATUS_MIN;
}

function isValidationError(error: ServerError): boolean {
  return Array.isArray(error?.validation);
}

function findHttpErrorStatus(error: ServerError): number | undefined {
  const statusCode = error?.statusCode;
  if (statusCode === undefined || !Number.isInteger(statusCode)) return undefined;
  if (statusCode < CLIENT_ERROR_STATUS_MIN || statusCode > SERVER_ERROR_STATUS_MAX) return undefined;

  return Object.hasOwn(STATUS_CODES, statusCode) ? statusCode : undefined;
}

function isFastifyError(error: ServerError): boolean {
  return typeof error.code === 'string' && error.code.startsWith(FASTIFY_ERROR_CODE_PREFIX);
}
