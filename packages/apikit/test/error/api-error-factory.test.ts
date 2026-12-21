import { describe, expect, it } from 'vitest';

import { ApiErrorCodes, defineErrors } from '@/error';
import { ApiError } from '@/error/api-error';
import { ApiErrorFactory } from '@/error/api-error-factory';
import { AccountErrors, TestErrorFactory } from '#test/fixtures/error/api-error-factory';

describe('ApiErrorFactory', () => {
  it('given a message passed in, when a built-in error is made, then it has the code and status of its definition and that message', () => {
    const sut = ApiErrorFactory;

    const error = sut.make('Validation.BAD_REQUEST', { overrideMessage: 'Bad request.' });

    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe(ApiErrorCodes.Validation.BAD_REQUEST.code);
    expect(error.statusCode).toBe(ApiErrorCodes.Validation.BAD_REQUEST.statusCode);
    expect(error.message).toBe('Bad request.');
  });

  it('given a factory extended with account errors, when an account error is made, then it has the code and status of its definition', () => {
    const sut = TestErrorFactory;

    const error = sut.make('Account.NOT_FOUND');

    expect(error.code).toBe(AccountErrors.NOT_FOUND.code);
    expect(error.statusCode).toBe(AccountErrors.NOT_FOUND.statusCode);
  });

  it('given an unknown path, when an error is made, then it fails', () => {
    const sut = ApiErrorFactory;

    expect(() => sut.make('Validation.DOES_NOT_EXIST' as never)).toThrow();
  });

  it('given errors that reuse a built-in message key, when the factory is extended, then it fails', () => {
    const sut = ApiErrorFactory;
    const duplicateErrors = defineErrors({
      Account: {
        NOT_FOUND: {
          code: 'account_not_found',
          message: ApiErrorCodes.Common.NOT_FOUND.message,
          statusCode: 404,
        },
      },
    });

    expect(() => sut.extend(duplicateErrors)).toThrow();
  });

  it('given errors that reuse a built-in code, when the factory is extended, then it fails', () => {
    const sut = ApiErrorFactory;
    const duplicateErrors = {
      Order: {
        NOT_FOUND: {
          code: ApiErrorCodes.Common.NOT_FOUND.code,
          message: 'errors.order.not_found',
          statusCode: 404,
        },
      },
    };

    expect(() => sut.extend(duplicateErrors)).toThrow();
  });
});
