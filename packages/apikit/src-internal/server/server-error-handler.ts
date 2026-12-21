import { type Logger, LogFlag } from '@buildplease/core/node';
import type { FastifyReply, FastifyRequest } from 'fastify';

import type { ConfigurationController } from '@/configuration';
import { type ApiErrorCodes, type ApiErrorPath, ApiError, ApiErrorFactory } from '@/error';
import { RequestLogMetadata } from '@/request';

const LOG_PREFIX = '[Server]';
const FASTIFY_CODE_PREFIX = 'FST_';
const REJECTION_STATUS_MIN = 400;
const REJECTION_STATUS_MAX = 499;

type ApiKitErrorPath = ApiErrorPath<typeof ApiErrorCodes>;
type RejectedRequest = Error & { readonly statusCode: number; readonly code: string };

/**
 * @description Rejections the API answers in its own words, by error code. Any other rejection is answered by Fastify.
 */
const RejectionPaths = new Map<string, ApiKitErrorPath>([
  // MARK: - Body
  ['FST_ERR_VALIDATION', 'Validation.BAD_REQUEST'],
  ['FST_ERR_CTP_EMPTY_JSON_BODY', 'Validation.INVALID_JSON_SYNTAX'],
  ['FST_ERR_CTP_INVALID_JSON_BODY', 'Validation.INVALID_JSON_SYNTAX'],
  ['FST_ERR_CTP_INVALID_MEDIA_TYPE', 'Format.UNSUPPORTED_FORMAT'],
  ['FST_ERR_CTP_BODY_TOO_LARGE', 'Format.MAX_SIZE_EXCEEDED'],

  // MARK: - Multipart
  ['FST_INVALID_MULTIPART_CONTENT_TYPE', 'Format.UNSUPPORTED_FORMAT'],
  ['FST_REQ_FILE_TOO_LARGE', 'Format.MAX_SIZE_EXCEEDED'],
  ['FST_FILES_LIMIT', 'Format.MAX_SIZE_EXCEEDED'],
  ['FST_PARTS_LIMIT', 'Format.MAX_SIZE_EXCEEDED'],
  ['FST_FIELDS_LIMIT', 'Format.MAX_SIZE_EXCEEDED'],
]);

/**
 * @description Answers every error of a request: an `ApiError`, a rejected request or an unhandled error.
 * @example
 * const errorHandler = new ServerErrorHandler(logger, configuration);
 * server.setErrorHandler((error, request, reply) => errorHandler.handle(error, request, reply));
 */
export class ServerErrorHandler {
  public constructor(
    private readonly logger: Logger,
    private readonly configuration: ConfigurationController,
  ) {}

  /**
   * @description Sends an `ApiError` as it is. A request Fastify or one of its plugins rejected goes out as a rejection. Any other error is unhandled: it goes to the log in full, and the client gets only the generic server error (500).
   * @param error - What a route, hook or plugin threw.
   * @param request - The request that failed.
   * @param reply - The reply that answers it.
   */
  public async handle(error: unknown, request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> {
    if (this.configuration.isDebug) this.logger.debug(`${LOG_PREFIX} Error Handler:`, { error: error });

    if (error instanceof ApiError) return this.send(reply, error);
    if (this.isRejectedRequest(error)) return this.sendRejection(error, reply);

    this.logUnhandledError(error, request);
    return this.send(reply, ApiErrorFactory.make('Server.INTERNAL_SERVER_ERROR'));
  }

  // MARK: - Private

  /**
   * @description Fastify and its plugins reject a request with an `FST_` error and a 4xx status (a bad body, a file too large, missing credentials). The API's own code throws `ApiError`; any other error with a 4xx status is unhandled.
   */
  private isRejectedRequest(error: unknown): error is RejectedRequest {
    if (!(error instanceof Error) || !('code' in error) || !('statusCode' in error)) return false;
    if (typeof error.code !== 'string' || !error.code.startsWith(FASTIFY_CODE_PREFIX)) return false;
    if (typeof error.statusCode !== 'number') return false;

    return error.statusCode >= REJECTION_STATUS_MIN && error.statusCode <= REJECTION_STATUS_MAX;
  }

  /**
   * @description Sends a rejection in the API's own words, with the status Fastify gave it, when the API knows its code; otherwise as Fastify answers it.
   * @example
   * this.sendRejection(invalidJsonBodyError, reply); // 400 Validation.INVALID_JSON_SYNTAX
   * this.sendRejection(basicAuthError, reply); // Fastify's 401 with WWW-Authenticate
   */
  private sendRejection(error: RejectedRequest, reply: FastifyReply): FastifyReply {
    const path = RejectionPaths.get(error.code);
    if (path === undefined) return reply.send(error);

    const definition = ApiErrorFactory.make(path);
    return this.send(
      reply,
      new ApiError({ statusCode: error.statusCode, code: definition.code, message: definition.message }),
    );
  }

  /**
   * @description Logs an unhandled error in full with its request; nothing of it reaches the client.
   */
  private logUnhandledError(error: unknown, request: FastifyRequest): void {
    this.logger.error(`${LOG_PREFIX} Internal Server Error`, {
      flag: LogFlag.Important,
      metadata: new RequestLogMetadata({ requestId: request.id }),
      error: error,
    });
  }

  private send(reply: FastifyReply, response: ApiError): FastifyReply {
    return reply.status(response.statusCode).send(response.toJSON());
  }
}
