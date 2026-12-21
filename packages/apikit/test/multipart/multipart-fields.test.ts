import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error';
import { MultipartFields } from '@/multipart';

describe('MultipartFields', () => {
  const sut = new MultipartFields(
    new Map([
      ['title', '2025'],
      ['count', '12.5'],
      ['published', 'false'],
      ['address', '{"city":"Nitra"}'],
      ['blank', ' '],
      ['text', 'yes'],
    ]),
  );

  it('when a field is read by its type, then it returns the converted value', () => {
    const values = [sut.string('title'), sut.number('count'), sut.boolean('published'), sut.json('address')];

    expect(values).toEqual(['2025', 12.5, false, { city: 'Nitra' }]);
  });

  it('given a missing field, when it is read, then it is undefined', () => {
    const values = [sut.string('missing'), sut.number('missing'), sut.boolean('missing'), sut.json('missing')];

    expect(values).toEqual([undefined, undefined, undefined, undefined]);
  });

  it.each([
    ['a blank number', () => sut.number('blank')],
    ['a text number', () => sut.number('text')],
    ['a text boolean', () => sut.boolean('text')],
    ['text as JSON', () => sut.json('text')],
  ])('given %s, when it is read, then it fails', (_name, read) => {
    expect(read).toThrow(ApiError);
  });
});
