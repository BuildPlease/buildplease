import { LoggerImpl } from '@buildplease/core/node';
import { makeShutdownHandler } from '@src-internal/server/shutdown';
import { afterEach, describe, expect, it, vi } from 'vitest';

const exited = new Error('process.exit');

describe('shutdown', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('closes once and exits with failure if a fatal event arrives during shutdown', async () => {
    const close = vi.fn(async () => {});
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw exited;
    });
    const shutdown = makeShutdownHandler(close, new LoggerImpl({ enabled: false }));

    const result = shutdown('SIGTERM');
    await shutdown('unhandledRejection');

    await expect(result).rejects.toBe(exited);
    expect(close).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(1);
  });

  it.each([false, true])('reports whether close failed: %s', async (fails) => {
    const close = async () => {
      if (fails) throw new Error('cleanup failed');
    };
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw exited;
    });
    const shutdown = makeShutdownHandler(close, new LoggerImpl({ enabled: false }));

    await expect(shutdown('SIGINT')).rejects.toBe(exited);
    expect(exit).toHaveBeenCalledWith(fails ? 1 : 0);
  });
});
