import { CanceledError } from '@buildplease/core';
import { AsyncQueue } from '@internal/neutral/networking/async-queue';
import { describe, expect, it, vi } from 'vitest';

function deferred<T = void>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolvePromise: ((value: T) => void) | undefined;
  const promise = new Promise<T>((resolve) => {
    resolvePromise = resolve;
  });

  return {
    promise: promise,
    resolve: (value: T) => resolvePromise?.(value),
  };
}

describe('AsyncQueue', () => {
  it('runs operations in parallel', async () => {
    const queue = new AsyncQueue();
    const gate = deferred<void>();
    const started: number[] = [];

    const first = queue.execute(async () => {
      started.push(1);
      await gate.promise;
      return 1;
    });
    const second = queue.execute(async () => {
      started.push(2);
      await gate.promise;
      return 2;
    });

    await Promise.resolve();
    expect(started).toEqual([1, 2]);

    gate.resolve(undefined);
    await expect(Promise.all([first, second])).resolves.toEqual([1, 2]);
  });

  it('keeps ordinary operation failures isolated', async () => {
    const queue = new AsyncQueue();
    const failure = new Error('failed');

    await expect(
      Promise.allSettled([
        queue.execute(async () => 'first'),
        queue.execute(async () => Promise.reject(failure)),
        queue.execute(async () => 'third'),
      ]),
    ).resolves.toEqual([
      { status: 'fulfilled', value: 'first' },
      { status: 'rejected', reason: failure },
      { status: 'fulfilled', value: 'third' },
    ]);
  });

  it('cancels unresolved operations when interrupted and discards their later results', async () => {
    const queue = new AsyncQueue();
    const gate = deferred<void>();
    const operations = [1, 2, 3].map((value) =>
      queue.execute(async () => {
        await gate.promise;
        return value;
      }),
    );

    await Promise.resolve();
    await queue.interrupt(async () => undefined);

    for (const operation of operations) {
      await expect(operation).rejects.toBeInstanceOf(CanceledError);
    }

    gate.resolve(undefined);
  });

  it('does not start an operation canceled before execution', async () => {
    const queue = new AsyncQueue();
    const operation = vi.fn(async () => 'result');
    const pending = queue.execute(operation);
    const rejected = expect(pending).rejects.toBeInstanceOf(CanceledError);

    await queue.interrupt(async () => undefined);

    await rejected;
    expect(operation).not.toHaveBeenCalled();
  });

  it('shares one interruption and rejects operations entering while it is active', async () => {
    const queue = new AsyncQueue();
    const gate = deferred<void>();
    const started = deferred<void>();
    const handler = vi.fn(async () => {
      started.resolve(undefined);
      await gate.promise;
    });

    const first = queue.interrupt(handler);
    await started.promise;
    const second = queue.interrupt(handler);
    const lateOperation = vi.fn(async () => 'late');
    const late = queue.execute(lateOperation);

    expect(handler).toHaveBeenCalledOnce();
    await expect(late).rejects.toBeInstanceOf(CanceledError);
    expect(lateOperation).not.toHaveBeenCalled();

    gate.resolve(undefined);
    await expect(Promise.all([first, second])).resolves.toEqual([undefined, undefined]);
    expect(handler).toHaveBeenCalledOnce();
    await expect(queue.execute(async () => 'after')).resolves.toBe('after');
  });

  it('keeps separate queue instances isolated', async () => {
    const firstQueue = new AsyncQueue();
    const secondQueue = new AsyncQueue();
    const gate = deferred<void>();
    const started = deferred<void>();

    const interruption = firstQueue.interrupt(async () => {
      started.resolve(undefined);
      await gate.promise;
    });

    await started.promise;
    await expect(secondQueue.execute(async () => 'independent')).resolves.toBe('independent');

    gate.resolve(undefined);
    await expect(interruption).resolves.toBeUndefined();
  });
});
