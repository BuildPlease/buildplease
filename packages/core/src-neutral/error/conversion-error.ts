import { FrameworkIdentity } from '@buildplease/identity';
import { type IdentifiedErrorOptions, IdentifiedError } from '@neutral/error/identified-error';

export interface ConversionErrorOptions extends IdentifiedErrorOptions {
  readonly field?: string;
}

export class ConversionError extends IdentifiedError {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.ConversionError`);

  public readonly code = 'MALFORMED_DATA';
  public readonly field?: string;

  public constructor(options: ConversionErrorOptions = {}) {
    super('ConversionError', options.message ?? 'Malformed data', options.cause);
    this.field = options.field;
  }
}
