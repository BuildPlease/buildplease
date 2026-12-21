import { beforeEach, describe, expect, it } from 'vitest';

import { MultipartFile } from '@/multipart';

describe('MultipartFile', () => {
  let sut: MultipartFile;

  beforeEach(() => {
    sut = new MultipartFile('cover.txt', 'text/plain', new Blob(['content']).stream());
  });

  it('when its bytes are read, then it returns the content', async () => {
    const bytes = await sut.bytes();

    expect(new TextDecoder().decode(bytes)).toBe('content');
  });

  it('given read content, when it is read again, then it fails', async () => {
    await sut.bytes();

    const promise = sut.bytes();

    await expect(promise).rejects.toThrow();
  });
});
