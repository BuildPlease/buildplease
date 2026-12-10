import type { FastifyRequest } from 'fastify';

/**
 * @description File part of a multipart request.
 */
export interface MultipartFile {
  readonly fieldName: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly content: Buffer;
}

/**
 * @description Text fields and files of a multipart request, by field name.
 */
export interface MultipartBody {
  readonly fields: Readonly<Record<string, string>>;
  readonly files: Readonly<Record<string, MultipartFile>>;
}

export interface MultipartConverter {
  /**
   * @description Reads the text fields and files of a multipart request.
   * @param request - Multipart request.
   * @returns The text fields and files of the request.
   * @throws ApiError `Validation.BAD_REQUEST` when a field name repeats or a field is not text.
   */
  convert(request: FastifyRequest): Promise<MultipartBody>;
}
