import fastifyMultipart, { type MultipartValue } from '@fastify/multipart';
import Fastify, { type FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { MultipartConverterImpl } from '@src-internal/multipart/multipart-converter';

const CONVERT_URL = '/convert';

describe('MultipartConverter', () => {
  let server: FastifyInstance;

  beforeEach(async () => {
    const converter = new MultipartConverterImpl();

    server = Fastify();
    await server.register(fastifyMultipart);
    server.post(CONVERT_URL, async (request) => {
      const body = await converter.convert(request);
      const cover = body.files.cover;

      return { fields: body.fields, cover: cover && { ...cover, content: cover.content.toString() } };
    });
  });

  afterEach(async () => {
    await server.close();
  });

  it('keeps text fields as strings and reads files', async () => {
    const form = new FormData();
    form.append('title', '2025');
    form.append('zip', '01001');
    form.append('published', 'true');
    form.append('cover', new Blob(['content'], { type: 'text/plain' }), 'cover.txt');

    const response = await inject(server, form);

    expect(response.json()).toEqual({
      fields: { title: '2025', zip: '01001', published: 'true' },
      cover: { fieldName: 'cover', fileName: 'cover.txt', mimeType: 'text/plain', content: 'content' },
    });
  });

  it('treats a prototype-named field as an own key and rejects duplicates', async () => {
    const converter = new MultipartConverterImpl();
    const part: MultipartValue = {
      type: 'field',
      fieldname: '__proto__',
      value: 'value',
      encoding: '7bit',
      mimetype: 'text/plain',
      fieldnameTruncated: false,
      valueTruncated: false,
      fields: {},
    };
    const body = await converter.convert({
      async *parts() {
        yield part;
      },
    });

    expect(Object.getPrototypeOf(body.fields)).toBe(Object.prototype);
    expect(Object.hasOwn(body.fields, '__proto__')).toBe(true);
    expect(body.fields['__proto__']).toBe('value');
    await expect(
      converter.convert({
        async *parts() {
          yield part;
          yield part;
        },
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects a repeated field name', async () => {
    const form = new FormData();
    form.append('title', 'First');
    form.append('title', 'Second');

    const response = await inject(server, form);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'BAD_REQUEST' });
  });
});

async function inject(server: FastifyInstance, form: FormData) {
  const request = new Request('http://localhost', { method: 'POST', body: form });

  return server.inject({
    method: 'POST',
    url: CONVERT_URL,
    headers: { 'content-type': request.headers.get('content-type') ?? '' },
    payload: Buffer.from(await request.arrayBuffer()),
  });
}
