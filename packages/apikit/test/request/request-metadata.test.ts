import requestMetadataPlugin from '@src-internal/server/plugins/request-metadata';
import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';

import { makeServerPluginOptionsFixture } from '#test/fixtures/server/server-plugin-options';

describe('Request metadata', () => {
  it('takes the client IP from the connection, not from client headers', async () => {
    const server = Fastify();
    await server.register(requestMetadataPlugin, makeServerPluginOptionsFixture());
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
