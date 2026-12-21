import type { FastifyRequest } from 'fastify';

import type { MultipartFields } from '@/multipart/multipart-fields';
import type { MultipartFile } from '@/multipart/multipart-file';

/**
 * @description Reads one file while it arrives. `fields` holds the text fields sent before the file.
 */
export type MultipartFileReader<TFile> = (file: MultipartFile, fields: MultipartFields) => Promise<TFile>;

/**
 * @description One reader per allowed file field.
 */
export type MultipartFileReaders<TFiles> = { readonly [Name in keyof TFiles]: MultipartFileReader<TFiles[Name]> };

export interface MultipartBody<TFiles> {
  readonly fields: MultipartFields;
  readonly files: Partial<TFiles>;
}

export interface MultipartConverter {
  /**
   * @description Reads a multipart request. Text fields come back by name; each file goes to the reader of its field while it arrives.
   * @param request - Multipart request.
   * @param readers - One reader per allowed file field.
   * @returns The text fields and what the readers returned.
   * @throws ApiError `Validation.BAD_REQUEST` when the request is not multipart.
   * @throws ApiError `Validation.INVALID_PROPERTIES` when a field repeats, exceeds the field size limit or is not text, or a file has no reader.
   */
  convert<TFiles extends object>(
    request: FastifyRequest,
    readers: MultipartFileReaders<TFiles>,
  ): Promise<MultipartBody<TFiles>>;
}
