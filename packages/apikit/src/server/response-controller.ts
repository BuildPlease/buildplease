import type { FastifyReply, FastifyRequest } from 'fastify';

import type { HttpResponse } from '@/http';

export interface ResponseController {
  sendResponse(request: FastifyRequest, reply: FastifyReply, response: HttpResponse): Promise<void>;
}
