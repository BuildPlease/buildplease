import { type Logger, LoggerImpl } from '@buildplease/core/node';
import { ServerErrorHandler } from '@src-internal/server/server-error-handler';
import Fastify, { type FastifyInstance, type InjectOptions } from 'fastify';
import { type MockInstance, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/error';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const BODY_LIMIT = 16;

describe('ServerErrorHandler', () => {
  let server: FastifyInstance;
  let logger: Logger;
  let errorSpy: MockInstance<Logger['error']>;

  beforeEach(() => {
    logger = new LoggerImpl({ enabled: false });
    errorSpy = vi.spyOn(logger, 'error');
    server = Fastify({ bodyLimit: BODY_LIMIT });
    server.post(
      '/echo',
      { schema: { body: { type: 'object', required: ['title'] } } },
      async (request) => request.body,
    );
  });

  afterEach(async () => {
    await server.close();
  });

  it('given an API error, when a route throws it, then it goes out as it is', async () => {
    const apiError = new ApiError({ statusCode: 409, code: 'ORDER_LOCKED', message: 'Order locked.' });
    registerSut(server, logger, false);
    server.get('/throw', async () => {
      throw apiError;
    });

    const response = await server.inject({ method: 'GET', url: '/throw' });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual(apiError.toJSON());
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it.each<[string, InjectOptions, number]>([
    ['invalid JSON', { headers: { 'content-type': 'application/json' }, payload: '{' }, 400],
    ['a body that fails the route schema', { payload: { a: 1 } }, 400],
    ['a body over the size limit', { payload: { title: 'x'.repeat(BODY_LIMIT) } }, 413],
    ['an unsupported media type', { headers: { 'content-type': 'text/xml' }, payload: '<x/>' }, 415],
  ])(
    'given %s, when the request is rejected, then it is a rejection and not logged',
    async (_name, request, status) => {
      registerSut(server, logger, false);

      const response = await server.inject({ method: 'POST', url: '/echo', ...request });

      expect(response.statusCode).toBe(status);
      expect(errorSpy).not.toHaveBeenCalled();
    },
  );

  it('given a Fastify rejection without words of its own, when a route throws it, then Fastify answers it and it is not logged', async () => {
    registerSut(server, logger, false);
    server.get('/throw', async () => {
      throw Object.assign(new Error('Missing header'), {
        code: 'FST_BASIC_AUTH_MISSING_OR_BAD_AUTHORIZATION_HEADER',
        statusCode: 401,
      });
    });

    const response = await server.inject({ method: 'GET', url: '/throw' });

    expect(response.statusCode).toBe(401);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it.each<[string, unknown]>([
    ['a plain error', new Error('crash')],
    ['an error with a 4xx status of its own', Object.assign(new Error('No such customer'), { statusCode: 404 })],
    ['an error with a 5xx status of its own', Object.assign(new Error('upstream'), { statusCode: 503 })],
    ['a value that is not an error', 'crash'],
  ])(
    'given %s, when a route throws it, then it is logged and the client gets only the generic server error',
    async (_name, thrown) => {
      registerSut(server, logger, false);
      server.get('/throw', async () => {
        throw thrown;
      });

      const response = await server.inject({ method: 'GET', url: '/throw' });

      expect(response.statusCode).toBe(500);
      expect(errorSpy).toHaveBeenCalledOnce();
    },
  );

  it('given debug mode, when a route throws, then the error is logged for debugging', async () => {
    const debugSpy = vi.spyOn(logger, 'debug');
    registerSut(server, logger, true);
    server.get('/throw', async () => {
      throw new Error('crash');
    });

    await server.inject({ method: 'GET', url: '/throw' });

    expect(debugSpy).toHaveBeenCalled();
  });
});

function registerSut(server: FastifyInstance, logger: Logger, isDebug: boolean): void {
  const sut = new ServerErrorHandler(logger, makeConfigurationControllerFixture({ isDebug: isDebug }));

  server.setErrorHandler((error, request, reply) => sut.handle(error, request, reply));
}
