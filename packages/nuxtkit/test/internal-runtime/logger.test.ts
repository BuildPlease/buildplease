import { afterEach, describe, expect, it, vi } from 'vitest';

import { Logger } from '@/src/internal-runtime/logger';

const CLIENT_PREFIX = '[NuxtKit:CSR]';

describe('Logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stays silent while debug is off', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    new Logger(false).info('Configured.');

    expect(info).not.toHaveBeenCalled();
  });

  it('hands errors and circular values to the console unchanged', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = new Error('Request failed.', { cause: new Error('Connection closed.') });
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    const logger = new Logger(true);
    logger.error(error);
    logger.error(circular);

    expect(consoleError.mock.calls).toEqual([
      [CLIENT_PREFIX, error],
      [CLIENT_PREFIX, circular],
    ]);
    expect(consoleError.mock.calls[0]?.[1]).toBe(error);
  });
});
