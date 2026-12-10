import type { FastifyReply, FastifyRequest } from 'fastify';

import type { HttpResponse } from '@/http';

type HttpReplyPromise = (request: FastifyRequest, options: object) => Promise<HttpResponse>;
type HttpOrVoidReplyPromise = (request: FastifyRequest, options?: object) => Promise<HttpResponse | void>;

export interface RequestController {
  handler(
    controllerFn: HttpReplyPromise,
    options?: object,
  ): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  preHandler(
    controllerFn: HttpOrVoidReplyPromise,
    options?: object,
  ): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
}
