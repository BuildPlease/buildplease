import { IdentifiedError } from '@buildplease/core';
import { FrameworkIdentity } from '@buildplease/identity';

export interface HttpErrorOptions {
  /** HTTP status code. */
  readonly statusCode: number;

  /**
   * Error code.
   * @default undefined
   * @example "not_found"
   */
  readonly code?: string;

  /**
   * Error message.
   * @default undefined
   * @example "Not found"
   */
  readonly message?: string;

  /**
   * Error details.
   * @default undefined
   */
  readonly details?: unknown;

  /**
   * Original error.
   * @default undefined
   */
  readonly cause?: unknown;
}

export class HttpError extends IdentifiedError {
  protected static override readonly identity = Symbol.for(`${FrameworkIdentity.name}.HttpError`);

  public readonly statusCode: HttpErrorOptions['statusCode'];
  public readonly code?: HttpErrorOptions['code'];
  public readonly details?: HttpErrorOptions['details'];

  public constructor(options: HttpErrorOptions) {
    super('HttpError', options.message ?? '', options.cause);
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
  }
}
