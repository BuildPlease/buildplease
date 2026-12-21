import requestMetadataPlugin from '@src-internal/server/plugins/request-metadata';
import Fastify, { type FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { makeServerPluginOptionsFixture } from '#test/fixtures/server/server-plugin-options';

describe('requestMetadataPlugin', () => {
  const sut = requestMetadataPlugin;
  let server: FastifyInstance;

  beforeEach(() => {
    server = Fastify();
  });

  afterEach(async () => {
    await server.close();
  });

  it('given client IP headers, when a request arrives, then the IP is taken from the connection', async () => {
    await server.register(sut, makeServerPluginOptionsFixture());
    server.get('/ip', async (request) => request.metadata.ip);

    const response = await server.inject({
      method: 'GET',
      url: '/ip',
      remoteAddress: '203.0.113.7',
      headers: { 'x-client-ip': '1.2.3.4', 'x-forwarded-for': '1.2.3.4' },
    });

    expect(response.body).toBe('203.0.113.7');
  });
});
