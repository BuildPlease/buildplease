import type { MultipartFile as FastifyMultipartFile, Multipart, MultipartValue } from '@fastify/multipart';
import type { FastifyRequest } from 'fastify';
import { injectable } from 'inversify';

import { ApiErrorFactory } from '@/error';
import type { MultipartBody, MultipartConverter, MultipartFile } from '@/multipart';

@injectable()
export class MultipartConverterImpl implements MultipartConverter {
  public async convert(request: Pick<FastifyRequest, 'parts'>): Promise<MultipartBody> {
    const fields = new Map<string, string>();
    const files = new Map<string, MultipartFile>();

    for await (const part of request.parts()) {
      if (fields.has(part.fieldname) || files.has(part.fieldname)) {
        throw makeRepeatedFieldError(part);
      }

      if (part.type === 'file') {
        files.set(part.fieldname, await convertFile(part));
        continue;
      }

      fields.set(part.fieldname, convertField(part));
    }

    return {
      fields: Object.fromEntries(fields),
      files: Object.fromEntries(files),
    };
  }
}

// MARK: - Private

async function convertFile(part: FastifyMultipartFile): Promise<MultipartFile> {
  return {
    fieldName: part.fieldname,
    fileName: part.filename,
    mimeType: part.mimetype,
    content: await part.toBuffer(),
  };
}

function convertField(part: MultipartValue): string {
  if (typeof part.value !== 'string') {
    throw ApiErrorFactory.make('Validation.BAD_REQUEST', { details: `Field "${part.fieldname}" is not text.` });
  }

  return part.value;
}

function makeRepeatedFieldError(part: Multipart): Error {
  if (part.type === 'file') part.file.resume();

  return ApiErrorFactory.make('Validation.BAD_REQUEST', { details: `Field "${part.fieldname}" is repeated.` });
}
