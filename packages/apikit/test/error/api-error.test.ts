import { describe, expect, it } from 'vitest';

import { ApiError } from '@/error/api-error';

describe('ApiError', () => {
  it.each<[string, string | string[], string[]]>([
    ['a string', 'One.', ['One.']],
    ['a list of strings', ['One.', 'Two.'], ['One.', 'Two.']],
  ])(
    'given %s as details, when it is serialized, then the details are wrapped under one key',
    (_name, details, errors) => {
      const sut = new ApiError({ code: 'BAD_REQUEST', message: 'Bad request.', statusCode: 400, details: details });

      const json = sut.toJSON();

      expect(json.details).toEqual({ _errors: errors });
    },
  );
});
