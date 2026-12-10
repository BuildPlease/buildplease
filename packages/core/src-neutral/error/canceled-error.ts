import { FrameworkIdentity } from '@buildplease/identity';
import { type IdentifiedErrorOptions, IdentifiedError } from '@neutral/error/identified-error';

export class CanceledError extends IdentifiedError {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.CanceledError`);

  public readonly code = 'CANCELED';

  public constructor(options: IdentifiedErrorOptions = {}) {
    super('CanceledError', options.message ?? 'Request canceled', options.cause);
  }
}
