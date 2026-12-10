import { LoggerImpl } from '@buildplease/core/node';
import { configureErrorHandler } from '@src-internal/server/error-handler';
import Fastify, { type FastifyInstance, type InjectOptions } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, ApiErrorFactory } from '@/error';

const BODY_LIMIT = 16;
const UNAVAILABLE_STATUS = 503;

describe('Error handler', () => {
  let server: FastifyInstance;

  beforeEach(() => {
    server = Fastify({ bodyLimit: BODY_LIMIT });

    server.post('/echo', async (request) => request.body);
    server.get('/unavailable', async () => {
      throw Object.assign(new Error('upstream secret'), { statusCode: UNAVAILABLE_STATUS });
    });
    server.get('/timeout', async () => {
      throw Object.assign(new Error('timeout secret'), { statusCode: 504 });
    });
    server.get('/gateway', async () => {
      throw Object.assign(new Error('gateway secret'), { statusCode: 502 });
    });
    server.get('/conflict', async () => {
      throw Object.assign(new Error('conflict secret'), { statusCode: 409, code: 'PRIVATE_CODE' });
    });
    server.get('/explicit', async () => {
      throw new ApiError({ statusCode: 503, code: 'CUSTOM_UNAVAILABLE', message: 'Try again', details: 'Later' });
    });
    server.get('/unknown', async () => {
      throw Object.assign(new Error('unexpected secret'), { statusCode: 700 });
    });
  });

  afterEach(async () => {
    await server.close();
  });

  const cases: Array<{
    name: string;
    request: InjectOptions;
    path: Parameters<typeof ApiErrorFactory.make>[0];
    statusCode?: number;
  }> = [
    {
      name: 'invalid JSON',
      request: { method: 'POST', url: '/echo', headers: { 'content-type': 'application/json' }, payload: '{' },
      path: 'Validation.INVALID_JSON_SYNTAX',
    },
    {
      name: 'a body that is too large',
      request: { method: 'POST', url: '/echo', payload: { value: 'x'.repeat(BODY_LIMIT) } },
      path: 'Format.MAX_SIZE_EXCEEDED',
    },
    {
      name: 'an unsupported media type',
      request: { method: 'POST', url: '/echo', headers: { 'content-type': 'text/xml' }, payload: '<x/>' },
      path: 'Format.UNSUPPORTED_FORMAT',
      statusCode: 415,
    },
    {
      name: 'a known service failure',
      request: { method: 'GET', url: '/unavailable' },
      path: 'Server.SERVICE_UNAVAILABLE',
    },
    {
      name: 'a known timeout',
      request: { method: 'GET', url: '/timeout' },
      path: 'Server.TIMEOUT',
    },
    {
      name: 'a known status without a dedicated server error',
      request: { method: 'GET', url: '/gateway' },
      path: 'Server.INTERNAL_SERVER_ERROR',
      statusCode: 502,
    },
    {
      name: 'an ordinary conflict without exposing raw message or code',
      request: { method: 'GET', url: '/conflict' },
      path: 'Validation.BAD_REQUEST',
      statusCode: 409,
    },
    {
      name: 'an invalid HTTP status',
      request: { method: 'GET', url: '/unknown' },
      path: 'Server.INTERNAL_SERVER_ERROR',
    },
  ];

  it('preserves the error response and raw debug error when logging fails', async () => {
    const logger = new LoggerImpl({ enabled: false });
    const failure = new Error('test failure');
    const logFailure = new Error('logger failure');
    const debug = vi.spyOn(logger, 'debug');
    const error = vi.spyOn(logger, 'error');
    const fallback = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(logger.instance, 'debug').mockImplementation(() => {
      throw logFailure;
    });
    vi.spyOn(logger.instance, 'error').mockImplementation(() => {
      throw logFailure;
    });
    configureErrorHandler(server, { logger: logger, isDebug: true });
    server.get('/failure', async () => {
      throw failure;
    });

    try {
      const expected = ApiErrorFactory.make('Server.INTERNAL_SERVER_ERROR');
      const response = await server.inject({ method: 'GET', url: '/failure' });

      expect(response.statusCode).toBe(expected.statusCode);
      expect(response.json()).toEqual(expected.toJSON());
      expect(debug).toHaveBeenCalledWith(expect.any(String), { error: failure });
      expect(error).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ error: failure }));
      expect(fallback).toHaveBeenCalledWith('[Logger] Failed to write log:', logFailure);
    } finally {
      fallback.mockRestore();
    }
  });

  it('preserves an explicitly constructed API error', async () => {
    configureErrorHandler(server, { logger: new LoggerImpl({ enabled: false }), isDebug: false });

    const response = await server.inject({ method: 'GET', url: '/explicit' });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({
      code: 'CUSTOM_UNAVAILABLE',
      message: 'Try again',
      details: { _errors: ['Later'] },
    });
  });

  it.each(cases)('answers $name with an ApiKit error', async ({ request, path, statusCode }) => {
    configureErrorHandler(server, { logger: new LoggerImpl({ enabled: false }), isDebug: false });

    const expected = ApiErrorFactory.make(path);
    const response = await server.inject(request);

    expect(response.statusCode).toBe(statusCode ?? expected.statusCode);
    expect(response.json()).toEqual(expected.toJSON());
  });
});
