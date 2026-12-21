import { LoggerImpl } from '@buildplease/core/node';
import { ServerShutdownHandler } from '@src-internal/server/server-shutdown-handler';
import { type MockInstance, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const EXITED = new Error('process.exit');

describe('ServerShutdownHandler', () => {
  let sut: ServerShutdownHandler;
  let exitSpy: MockInstance<typeof process.exit>;

  beforeEach(() => {
    sut = new ServerShutdownHandler(new LoggerImpl({ enabled: false }));
    exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw EXITED;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given a shutdown in progress, when a fatal error arrives, then the server closes once and the process exits with 1', async () => {
    const closeSpy = vi.fn(async () => {});
    const shutdown = sut.shutdown(closeSpy, 'SIGTERM');

    await sut.shutdown(closeSpy, 'unhandledRejection');

    await expect(shutdown).rejects.toBe(EXITED);
    expect(closeSpy).toHaveBeenCalledOnce();
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it.each<[string, () => Promise<void>, number]>([
    ['closes', async () => {}, 0],
    [
      'fails to close',
      async () => {
        throw new Error('cleanup failed');
      },
      1,
    ],
  ])(
    'given a server that %s, when it shuts down, then the process exits with its code',
    async (_name, close, exitCode) => {
      const promise = sut.shutdown(close, 'SIGINT');

      await expect(promise).rejects.toBe(EXITED);
      expect(exitSpy).toHaveBeenCalledWith(exitCode);
    },
  );
});
