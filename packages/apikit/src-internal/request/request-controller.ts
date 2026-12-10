import { ignoreErrorAsync } from '@buildplease/core';
import { type Logger, LogFlag } from '@buildplease/core/node';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { inject, injectable } from 'inversify';

import { ApiError } from '@/error';
import { type RequestController, RequestLogMetadata } from '@/request';
import type { ResponseController } from '@/server';
import { Symbols } from '@/symbols';

const LOG_PREFIX = '[ApiKit:Request]';

@injectable()
export class RequestControllerImpl implements RequestController {
  constructor(
    @inject(Symbols.DI.Logging.Logger)
    private readonly logger: Logger,
    @inject(Symbols.DI.Server.ResponseController)
    private readonly responseController: ResponseController,
  ) {}

  handler(controllerFn: Parameters<RequestController['handler']>[0], options: object = {}) {
    return async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const response = await controllerFn(request, options);
        return await this.responseController.sendResponse(request, reply, response);
      } catch (error) {
        await this.logError(request, error);
        throw error;
      }
    };
  }

  preHandler(controllerFn: Parameters<RequestController['preHandler']>[0], options: object = {}) {
    return async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const response = await controllerFn(request, options);
        if (response) {
          return await this.responseController.sendResponse(request, reply, response);
        }
      } catch (error) {
        await this.logError(request, error);
        throw error;
      }
    };
  }

  // MARK: - Private

  private async logError(request: FastifyRequest, error: unknown): Promise<void> {
    await ignoreErrorAsync(() => {
      const requestId = request.metadata.requestId;

      if (error instanceof ApiError) {
        this.logger.info(`${LOG_PREFIX} Api error response`, {
          error: error,
          metadata: new RequestLogMetadata({ requestId: requestId }),
        });
      } else {
        this.logger.error(`${LOG_PREFIX} Unexpected error`, {
          flag: LogFlag.Important,
          error: error,
          metadata: new RequestLogMetadata({ requestId: requestId }),
        });
      }
    });
  }
}
