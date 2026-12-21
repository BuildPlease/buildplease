import { MultipartErrorFactory } from '@src-internal/multipart/multipart-error-factory';
import { injectable } from 'inversify';

import {
  type MultipartBody,
  type MultipartController,
  type MultipartFileReaders,
  type MultipartPart,
  MultipartFields,
} from '@/multipart';

@injectable()
export class MultipartControllerImpl implements MultipartController {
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

      if (!MultipartControllerImpl.hasReader(readers, part.name))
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
