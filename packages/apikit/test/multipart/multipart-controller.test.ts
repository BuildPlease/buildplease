import { MultipartControllerImpl } from '@src-internal/multipart/multipart-controller';
import { type Mock, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/error';
import { type MultipartFileReader, type MultipartPart, MultipartFile } from '@/multipart';

describe('MultipartController', () => {
  let sut: MultipartControllerImpl;
  let coverReader: Mock<MultipartFileReader<string>>;

  beforeEach(() => {
    sut = new MultipartControllerImpl();
    coverReader = vi.fn<MultipartFileReader<string>>(async (file, fields) => {
      return `${fields.string('title')}:${new TextDecoder().decode(await file.bytes())}`;
    });
  });

  it('when a file arrives, then its reader gets it with the fields sent before it', async () => {
    const parts = makeParts(makeField('title', 'Summer'), makeFile('cover', 'image'), makeField('note', 'late'));

    const body = await sut.read(parts, { cover: coverReader });

    expect(body.files.cover).toBe('Summer:image');
    expect(body.fields.string('note')).toBe('late');
  });

  it.each([
    ['a repeated field', [makeField('title', 'First'), makeField('title', 'Second')]],
    ['a field and a file with one name', [makeField('cover', 'text'), makeFile('cover', 'image')]],
    ['a file without a reader', [makeFile('avatar', 'image')]],
    ['a file named like an object member', [makeFile('constructor', 'image')]],
  ])('given %s, when read, then it fails without reading a file', async (_name, input) => {
    const promise = sut.read(makeParts(...input), { cover: coverReader });

    await expect(promise).rejects.toThrow(ApiError);
    expect(coverReader).not.toHaveBeenCalled();
  });
});

function makeField(name: string, value: string): MultipartPart {
  return { type: 'field', name: name, value: value };
}

function makeFile(name: string, content: string): MultipartPart {
  return {
    type: 'file',
    name: name,
    file: new MultipartFile(`${name}.txt`, 'text/plain', new Blob([content]).stream()),
  };
}

async function* makeParts(...parts: MultipartPart[]): AsyncIterable<MultipartPart> {
  yield* parts;
}
