import { CanceledError } from '@buildplease/core';

type Rejection = (error: unknown) => void;

/**
 * @description Runs operations in parallel and cancels the unresolved ones when it is interrupted.
 */
export class AsyncQueue {
  private readonly pendingRejections = new Set<Rejection>();
  private interruption?: Promise<void>;

  /**
   * @description Runs an operation unless an interruption is active.
   * @param operation - Operation to run.
   * @returns Operation output.
   * @throws {CanceledError} When an interruption is active or starts before the operation settles.
   */
  public execute<Output>(operation: () => Promise<Output>): Promise<Output> {
    if (this.interruption) return Promise.reject(new CanceledError());

    return new Promise<Output>((resolve, reject) => {
      this.pendingRejections.add(reject);

      void Promise.resolve()
        .then(() => {
          if (!this.pendingRejections.has(reject)) throw new CanceledError();

          return operation();
        })
        .then(
          (output) => this.settle(reject, () => resolve(output)),
          (error: unknown) => this.settle(reject, () => reject(error)),
        );
    });
  }

  /**
   * @description Cancels the unresolved operations and runs one handler. Concurrent interruptions share it.
   * @param handler - Interruption handler.
   * @returns The shared interruption.
   */
  public interrupt(handler: () => Promise<void>): Promise<void> {
    if (this.interruption) return this.interruption;

    const interruption = Promise.resolve()
      .then(handler)
      .finally(() => {
        this.interruption = undefined;
      });

    this.interruption = interruption;
    this.cancelPending();

    return interruption;
  }

  private settle(rejection: Rejection, complete: () => void): void {
    if (!this.pendingRejections.delete(rejection)) return;

    complete();
  }

  private cancelPending(): void {
    for (const reject of this.pendingRejections) {
      reject(new CanceledError());
    }

    this.pendingRejections.clear();
  }
}
