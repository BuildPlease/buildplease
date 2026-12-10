import { FrameworkIdentity } from '@buildplease/identity';
import { type IdentifiedErrorOptions, IdentifiedError } from '@neutral/error/identified-error';

export class UnknownError extends IdentifiedError {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.UnknownError`);

  public readonly code = 'UNKNOWN';

  public constructor(options: IdentifiedErrorOptions = {}) {
    super('UnknownError', options.message ?? 'Unknown error', options.cause);
  }
}
