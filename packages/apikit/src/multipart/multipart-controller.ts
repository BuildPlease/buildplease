import type { MultipartBody, MultipartFileReaders } from '@/multipart/multipart-converter';
import type { MultipartFile } from '@/multipart/multipart-file';

/**
 * @description One part of a multipart body, in the order it arrives.
 */
export type MultipartPart =
  | { readonly type: 'field'; readonly name: string; readonly value: string }
  | { readonly type: 'file'; readonly name: string; readonly file: MultipartFile };

export interface MultipartController {
  /**
   * @description Reads multipart parts from any source. Each file goes to the reader of its field while it arrives, so a file is never held in memory unless its reader does so.
   * @param parts - Parts in the order they arrive.
   * @param readers - One reader per allowed file field.
   * @returns The text fields and what the readers returned.
   * @throws ApiError `Validation.INVALID_PROPERTIES` when a field name repeats or a file has no reader.
   */
  read<TFiles extends object>(
    parts: AsyncIterable<MultipartPart>,
    readers: MultipartFileReaders<TFiles>,
  ): Promise<MultipartBody<TFiles>>;
}
