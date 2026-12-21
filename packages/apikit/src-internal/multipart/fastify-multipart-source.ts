import { Readable } from 'node:stream';

import type { MultipartFile as FastifyMultipartFile, Multipart, MultipartValue } from '@fastify/multipart';
import type { MultipartPart } from '@src-internal/multipart/multipart-controller';
import { MultipartErrorFactory } from '@src-internal/multipart/multipart-error-factory';
import type { FastifyRequest } from 'fastify';

import { ApiErrorFactory } from '@/error';
import { MultipartFile } from '@/multipart';

export class FastifyMultipartSource {
  // MARK: - Stream

  /**
   * @description Parts of a request body that Fastify has not read, as they arrive.
   * @throws Error when someone has already read the body.
   */
  public static async *stream(request: FastifyRequest): AsyncIterable<MultipartPart> {
    FastifyMultipartSource.checkMultipart(request);
    if (request.raw.readableDidRead) throw new Error('Multipart body was already read.');

    for await (const part of request.parts()) {
      if (part.type === 'field') {
        yield FastifyMultipartSource.toField(part);
        continue;
      }

      const chunks: AsyncIterator<Buffer> = part.file[Symbol.asyncIterator]();

      try {
        yield FastifyMultipartSource.toFile(part, FastifyMultipartSource.toContent(chunks));
      } finally {
        // NOTE: Drains what the reader left, or the next part never arrives.
        await FastifyMultipartSource.drain(chunks);
      }
    }
  }

  // MARK: - Body

  /**
   * @description Parts of a body that Fastify has already read with `attachFieldsToBody: true`.
   * @throws Error when the body holds no multipart parts.
   */
  public static async *body(request: FastifyRequest): AsyncIterable<MultipartPart> {
    FastifyMultipartSource.checkMultipart(request);
    if (typeof request.body !== 'object' || request.body === null) throw new Error('Multipart body is not attached.');

    for (const value of Object.values(request.body)) {
      for (const part of Array.isArray(value) ? value : [value]) {
        if (!FastifyMultipartSource.isPart(part)) throw new Error('Multipart body needs attachFieldsToBody: true.');

        if (part.type === 'field') {
          yield FastifyMultipartSource.toField(part);
          continue;
        }

        yield FastifyMultipartSource.toFile(part, Readable.toWeb(Readable.from([await part.toBuffer()])));
      }
    }
  }

  // MARK: - Private

  private static checkMultipart(request: FastifyRequest): void {
    if (request.isMultipart()) return;

    throw ApiErrorFactory.make('Validation.BAD_REQUEST', { details: 'Expected multipart/form-data request.' });
  }

  private static toField(part: MultipartValue): MultipartPart {
    if (part.fieldnameTruncated || part.valueTruncated) {
      throw MultipartErrorFactory.make(part.fieldname, 'Field exceeds the size limit.');
    }

    if (typeof part.value !== 'string') throw MultipartErrorFactory.make(part.fieldname, 'Expected a text field.');

    return { type: 'field', name: part.fieldname, value: part.value };
  }

  private static toFile(part: FastifyMultipartFile, content: ReadableStream<Uint8Array>): MultipartPart {
    return { type: 'file', name: part.fieldname, file: new MultipartFile(part.filename, part.mimetype, content) };
  }

  private static toContent(chunks: AsyncIterator<Buffer>): ReadableStream<Uint8Array> {
    return new ReadableStream({
      async pull(controller) {
        const chunk = await chunks.next();

        if (chunk.done) controller.close();
        else controller.enqueue(chunk.value);
      },
    });
  }

  private static async drain(chunks: AsyncIterator<Buffer>): Promise<void> {
    let chunk = await chunks.next();
    while (!chunk.done) chunk = await chunks.next();
  }

  private static isPart(value: unknown): value is Multipart {
    return typeof value === 'object' && value !== null && 'type' in value && 'fieldname' in value;
  }
}
