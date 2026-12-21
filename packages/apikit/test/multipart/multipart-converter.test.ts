import { Readable } from 'node:stream';

import fastifyMultipart from '@fastify/multipart';
import { MultipartControllerImpl } from '@src-internal/multipart/multipart-controller';
import { MultipartConverterImpl } from '@src-internal/multipart/multipart-converter';
import Fastify, { type FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { MultipartFile, MultipartFileReader, MultipartOptions } from '@/multipart';
import { makeConfigurationControllerFixture } from '#test/fixtures/configuration/configuration-controller';

const CONVERT_URL = '/convert';
const SIZE_LIMIT = 8;
const LARGE_FILE_SIZE = 512 * 1024;
const CHUNK_SIZE = 16 * 1024;

type Readers = Readonly<Record<string, MultipartFileReader<unknown>>>;

describe('MultipartConverter', () => {
  let server: FastifyInstance | undefined;

  afterEach(async () => {
    await server?.close();
  });

  it.each<[string, MultipartOptions]>([
    ['a streamed body', {}],
    ['a body attached by Fastify', { attachFieldsToBody: true }],
  ])(
    'given %s, when a form is sent, then it returns the fields and what the reader returned',
    async (_name, options) => {
      const sut = makeSut(options);
      server = await makeServer(sut, options, { cover: readText });
      const form = new FormData();
      form.append('title', 'Summer');
      form.append('cover', new Blob(['content']), 'cover.txt');

      const response = await send(server, form);

      expect(response.json()).toEqual({ title: 'Summer', cover: 'cover.txt:content' });
    },
  );

  it.each<[string, MultipartFileReader<string>]>([
    ['does not read', async () => 'unread'],
    ['reads a part of', readFirstChunk],
    ['cancels', cancel],
  ])('given a reader that %s a large file, when a field follows it, then the field arrives', async (_name, reader) => {
    const sut = makeSut({});
    server = await makeServer(sut, {}, { cover: reader });
    const form = new FormData();
    form.append('cover', new Blob(['x'.repeat(LARGE_FILE_SIZE)]), 'cover.txt');
    form.append('title', 'Summer');

    const response = await send(server, form);

    expect(response.json()).toMatchObject({ title: 'Summer' });
  });

  it('given a field over the field size limit, when it is sent, then it is a client error', async () => {
    const options = { limits: { fieldSize: SIZE_LIMIT } };
    const sut = makeSut(options);
    server = await makeServer(sut, options, {});
    const form = new FormData();
    form.append('title', 'x'.repeat(SIZE_LIMIT + 1));

    const response = await send(server, form);

    expect(response.statusCode).toBe(400);
  });

  it('given a file over the file size limit, when its reader reads it, then the request is too large', async () => {
    const options = { limits: { fileSize: SIZE_LIMIT } };
    const coverReader = vi.fn(readText);
    const sut = makeSut(options);
    server = await makeServer(sut, options, { cover: coverReader });
    const form = new FormData();
    form.append('cover', new Blob(['x'.repeat(SIZE_LIMIT + 1)]), 'cover.txt');

    const response = await send(server, form);

    expect(response.statusCode).toBe(413);
    expect(coverReader).toHaveBeenCalled();
  });

  it('given a JSON request, when it is converted, then it fails', async () => {
    const sut = makeSut({});
    server = await makeServer(sut, {}, {});

    const response = await server.inject({ method: 'POST', url: CONVERT_URL, payload: { title: 'Summer' } });

    expect(response.statusCode).toBe(400);
  });
});

// MARK: - Readers

async function readText(file: MultipartFile): Promise<string> {
  return `${file.fileName}:${new TextDecoder().decode(await file.bytes())}`;
}

async function readFirstChunk(file: MultipartFile): Promise<string> {
  const reader = file.stream().getReader();
  await reader.read();
  reader.releaseLock();

  return 'partly read';
}

async function cancel(file: MultipartFile): Promise<string> {
  await file.stream().cancel();

  return 'canceled';
}

// MARK: - Server

function makeSut(options: MultipartOptions): MultipartConverterImpl {
  return new MultipartConverterImpl(
    makeConfigurationControllerFixture({ multipart: { enabled: true, options: options } }),
    new MultipartControllerImpl(),
  );
}

async function makeServer(sut: MultipartConverterImpl, options: MultipartOptions, readers: Readers) {
  const server = Fastify();

  await server.register(fastifyMultipart, options);
  server.post(CONVERT_URL, async (request) => {
    const body = await sut.convert(request, readers);

    return { title: body.fields.string('title'), cover: body.files.cover };
  });

  return server;
}

// NOTE: Sends the body in parts like a socket; a body sent at once never waits for a reader.
async function send(server: FastifyInstance, form: FormData) {
  const request = new Request('http://localhost', { method: 'POST', body: form });
  const body = Buffer.from(await request.arrayBuffer());
  const chunks: Buffer[] = [];

  for (let start = 0; start < body.length; start += CHUNK_SIZE) {
    chunks.push(body.subarray(start, start + CHUNK_SIZE));
  }

  return server.inject({
    method: 'POST',
    url: CONVERT_URL,
    headers: { 'content-type': request.headers.get('content-type') ?? '' },
    payload: Readable.from(chunks),
  });
}
