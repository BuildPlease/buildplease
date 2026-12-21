import { isError } from '@neutral/error/is-error';
import { describe, expect, it } from 'vitest';

describe('isError', () => {
  it.each([
    ['an Error', true, new Error('Boom')],
    ['an object with a message', false, { message: 'Boom' }],
  ])('given %s, when it is checked, then it returns %s', (_name, expected, value) => {
    const result = isError(value);

    expect(result).toBe(expected);
  });
});
