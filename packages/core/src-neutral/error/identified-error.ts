export interface IdentifiedErrorOptions {
  readonly message?: string;
  readonly cause?: unknown;
}

const IDENTITY_DESCRIPTOR = {
  value: true,
  enumerable: false,
  configurable: false,
  writable: false,
} as const satisfies PropertyDescriptor;

/**
 * @description Base error whose subclasses declare a global identity symbol, so `instanceof` also matches instances created by another copy of the package.
 * @example
 * ```ts
 * export class PaymentError extends IdentifiedError {
 *   protected static override readonly identity = Symbol.for('example.PaymentError');
 *
 *   public constructor(options: IdentifiedErrorOptions = {}) {
 *     super('PaymentError', options.message ?? 'Payment failed', options.cause);
 *   }
 * }
 * ```
 */
export abstract class IdentifiedError extends Error {
  declare protected static readonly identity?: symbol;

  protected constructor(name: string, message: string, cause?: unknown) {
    super(message);
    this.name = name;

    if (cause !== undefined) this.cause = cause;

    const identity = new.target.identity;
    if (identity !== undefined) Object.defineProperty(this, identity, IDENTITY_DESCRIPTOR);
  }

  public static override [Symbol.hasInstance](value: unknown): boolean {
    const identity = Object.hasOwn(this, 'identity') ? this.identity : undefined;

    if (identity === undefined) return Function.prototype[Symbol.hasInstance].call(this, value);

    return typeof value === 'object' && value !== null && identity in value;
  }
}
