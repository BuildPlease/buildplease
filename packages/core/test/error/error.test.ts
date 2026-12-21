import { FrameworkIdentity } from '@buildplease/identity';
import { CanceledError } from '@neutral/error/canceled-error';
import { TimeoutError } from '@neutral/error/timeout-error';
import { describe, expect, it } from 'vitest';

describe('framework errors', () => {
  it('given a plain Error with the same name, when a CanceledError is created, then only it matches its class', () => {
    const plainError = new Error('Request canceled');
    plainError.name = 'CanceledError';

    const result = new CanceledError();

    expect(result).toBeInstanceOf(CanceledError);
    expect(result).toBeInstanceOf(Error);
    expect(plainError).not.toBeInstanceOf(CanceledError);
  });

  it('when an Error gets the CanceledError identity of another package copy, then it is a CanceledError only', () => {
    const foreignError = new Error('Request canceled');

    Object.defineProperty(foreignError, Symbol.for(`${FrameworkIdentity.name}.CanceledError`), { value: true });

    expect(foreignError).toBeInstanceOf(CanceledError);
    expect(foreignError).not.toBeInstanceOf(TimeoutError);
  });

  it('given a subclass without its own identity, when it is created, then the prototype chain decides its class', () => {
    class AbortedError extends CanceledError {}
    const parentError = new CanceledError();

    const result = new AbortedError();

    expect(result).toBeInstanceOf(CanceledError);
    expect(parentError).not.toBeInstanceOf(AbortedError);
  });
});
