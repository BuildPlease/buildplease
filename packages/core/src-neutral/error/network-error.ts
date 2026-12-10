import { FrameworkIdentity } from '@buildplease/identity';
import { type IdentifiedErrorOptions, IdentifiedError } from '@neutral/error/identified-error';

export class NetworkError extends IdentifiedError {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.NetworkError`);

  public readonly code = 'NETWORK_ERROR';

  public constructor(options: IdentifiedErrorOptions = {}) {
    super('NetworkError', options.message ?? 'Network error', options.cause);
  }
}
