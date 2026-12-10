import { FrameworkIdentity } from '@buildplease/identity';
import { type IdentifiedErrorOptions, IdentifiedError } from '@neutral/error/identified-error';

export class TimeoutError extends IdentifiedError {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.TimeoutError`);

  public readonly code = 'TIMEOUT';

  public constructor(options: IdentifiedErrorOptions = {}) {
    super('TimeoutError', options.message ?? 'Request timeout', options.cause);
  }
}
