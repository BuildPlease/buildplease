import { FrameworkIdentity } from '@buildplease/identity';
import { CanceledError } from '@neutral/error/canceled-error';
import { ConversionError } from '@neutral/error/conversion-error';
import { NetworkError } from '@neutral/error/network-error';
import { TimeoutError } from '@neutral/error/timeout-error';
import { UnknownError } from '@neutral/error/unknown-error';
import { describe, expect, it } from 'vitest';

describe('framework errors', () => {
  it.each([
    ['CanceledError', () => new CanceledError(), CanceledError],
    ['ConversionError', () => new ConversionError(), ConversionError],
    ['NetworkError', () => new NetworkError(), NetworkError],
    ['TimeoutError', () => new TimeoutError(), TimeoutError],
    ['UnknownError', () => new UnknownError(), UnknownError],
  ] as const)('%s uses native Error prototype identity', (_name, createError, ErrorType) => {
    const error = createError();
    const unrelated = new Error(error.message);
    unrelated.name = error.name;

    expect(error).toBeInstanceOf(ErrorType);
    expect(error).toBeInstanceOf(Error);
    expect(unrelated).not.toBeInstanceOf(ErrorType);
  });

  it('recognizes an error of another package copy by its identity', () => {
    const foreign = new Error('Request canceled');
    Object.defineProperty(foreign, Symbol.for(`${FrameworkIdentity.name}.CanceledError`), { value: true });

    expect(foreign).toBeInstanceOf(CanceledError);
    expect(foreign).not.toBeInstanceOf(TimeoutError);
  });

  it('checks subclasses without an own identity through the prototype chain', () => {
    class AbortedError extends CanceledError {}

    expect(new AbortedError()).toBeInstanceOf(CanceledError);
    expect(new CanceledError()).not.toBeInstanceOf(AbortedError);
  });

  it('keeps the name, the cause and the extra fields', () => {
    const cause = new Error('Socket closed');
    const error = new ConversionError({ field: 'email', cause: cause });

    expect(error.name).toBe('ConversionError');
    expect(error.message).toBe('Malformed data');
    expect(error.cause).toBe(cause);
    expect(error.field).toBe('email');
  });
});
