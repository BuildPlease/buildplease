import { MultipartErrorFactory } from '@src-internal/multipart/multipart-error-factory';

import { type MultipartBody, type MultipartFile, type MultipartFileReaders, MultipartFields } from '@/multipart';

/**
 * @description One part of a multipart body, in the order it arrives.
 */
export type MultipartPart =
  | { readonly type: 'field'; readonly name: string; readonly value: string }
  | { readonly type: 'file'; readonly name: string; readonly file: MultipartFile };

/**
 * @description Reads multipart parts from any source. Each file goes to the reader of its field while it arrives, so a file is never held in memory unless its reader does so.
 */
export class MultipartController {
  /**
   * @param parts - Parts in the order they arrive.
   * @param readers - One reader per allowed file field.
   * @returns The text fields and what the readers returned.
   * @throws ApiError `Validation.INVALID_PROPERTIES` when a field name repeats or a file has no reader.
   */
  public async read<TFiles extends object>(
    parts: AsyncIterable<MultipartPart>,
    readers: MultipartFileReaders<TFiles>,
  ): Promise<MultipartBody<TFiles>> {
    const names = new Set<string>();
    const values = new Map<string, string>();
    const fields = new MultipartFields(values);
    const files: Partial<TFiles> = {};

    for await (const part of parts) {
      if (names.has(part.name)) throw MultipartErrorFactory.make(part.name, 'Repeated field.');
      names.add(part.name);

      if (part.type === 'field') {
        values.set(part.name, part.value);
        continue;
      }

      if (!MultipartController.hasReader(readers, part.name))
        throw MultipartErrorFactory.make(part.name, 'Unexpected file.');

      files[part.name] = await readers[part.name](part.file, fields);
    }

    return { fields: fields, files: files };
  }

  // MARK: - Private

  private static hasReader<TFiles extends object>(
    readers: MultipartFileReaders<TFiles>,
    name: string,
  ): name is Extract<keyof TFiles, string> {
    return Object.hasOwn(readers, name);
  }
}
