import { CanceledError } from '@buildplease/core';
import { AsyncQueueImpl } from '@neutral/networking';
import { describe, expect, it, vi } from 'vitest';

describe('AsyncQueueImpl', () => {
  // MARK: - Execution

  it('given a running operation, when another is executed, then it finishes without waiting', async () => {
    const runningGate = Promise.withResolvers<string>();
    const sut = new AsyncQueueImpl();
    void sut.execute(() => runningGate.promise);

    const promise = sut.execute(async () => 'second');

    await expect(promise).resolves.toBe('second');
  });

  it('given serial mode, when two operations are executed, then the second starts after the first finishes', async () => {
    const logSpy: string[] = [];
    const firstOperation = async (): Promise<void> => {
      logSpy.push('first started');
      await Promise.resolve();
      logSpy.push('first finished');
    };
    const secondOperation = async (): Promise<void> => {
      logSpy.push('second started');
    };
    const sut = new AsyncQueueImpl('serial');

    await Promise.all([sut.execute(firstOperation), sut.execute(secondOperation)]);

    expect(logSpy).toEqual(['first started', 'first finished', 'second started']);
  });

  it('given serial mode and a failing operation, when the next is executed, then it still runs', async () => {
    const failureFixture = new Error('failed');
    const sut = new AsyncQueueImpl('serial');
    const failing = sut.execute(async () => Promise.reject(failureFixture));

    const next = sut.execute(async () => 'next');

    await expect(failing).rejects.toBe(failureFixture);
    await expect(next).resolves.toBe('next');
  });

  // MARK: - Cancellation

  it('given unresolved operations, when all are canceled with a cause, then each rejects with that cause', async () => {
    const pendingGate = Promise.withResolvers<string>();
    const causeFixture = new Error('signed out');
    const sut = new AsyncQueueImpl();
    const first = sut.execute(() => pendingGate.promise);
    const second = sut.execute(() => pendingGate.promise);

    sut.cancelAll(causeFixture);

    await expect(first).rejects.toThrow(CanceledError);
    await expect(first).rejects.toMatchObject({ cause: causeFixture });
    await expect(second).rejects.toThrow(CanceledError);
    await expect(second).rejects.toMatchObject({ cause: causeFixture });
  });

  it('given serial mode and an operation waiting behind another, when all are canceled, then both reject and the waiting one never starts', async () => {
    const waitingSpy = vi.fn(async () => 'waiting');
    const sut = new AsyncQueueImpl('serial');
    const first = sut.execute(async () => 'first');
    const waiting = sut.execute(waitingSpy);

    sut.cancelAll();

    await expect(first).rejects.toThrow(CanceledError);
    await expect(waiting).rejects.toThrow(CanceledError);
    expect(waitingSpy).not.toHaveBeenCalled();
  });

  // MARK: - Interruption

  it('given a scheduled operation, when the queue is interrupted, then it rejects without starting', async () => {
    const operationSpy = vi.fn(async () => 'result');
    const sut = new AsyncQueueImpl();
    const scheduled = sut.execute(operationSpy);

    await sut.interrupt(async () => undefined);

    await expect(scheduled).rejects.toThrow(CanceledError);
    expect(operationSpy).not.toHaveBeenCalled();
  });

  it('given an interruption in progress, when the queue is interrupted again, then it waits for the same handler', async () => {
    const handlerSpy = vi.fn(async () => undefined);
    const sut = new AsyncQueueImpl();
    void sut.interrupt(handlerSpy);

    await sut.interrupt(handlerSpy);

    expect(handlerSpy).toHaveBeenCalledOnce();
  });

  it('given an interruption in progress, when an operation is executed, then it rejects without starting', async () => {
    const handlerGate = Promise.withResolvers<void>();
    const operationSpy = vi.fn(async () => 'late');
    const sut = new AsyncQueueImpl();
    void sut.interrupt(() => handlerGate.promise);

    const promise = sut.execute(operationSpy);

    await expect(promise).rejects.toThrow(CanceledError);
    expect(operationSpy).not.toHaveBeenCalled();
  });

  it('given a finished interruption, when an operation is executed, then it runs', async () => {
    const sut = new AsyncQueueImpl();
    await sut.interrupt(async () => undefined);

    const promise = sut.execute(async () => 'after');

    await expect(promise).resolves.toBe('after');
  });
});
