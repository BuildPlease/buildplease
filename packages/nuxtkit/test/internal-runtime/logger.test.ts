import { afterEach, describe, expect, it, vi } from 'vitest';

import { Logger } from '@/src/internal-runtime/logger';

describe('Logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given debug is off, when it logs, then the console stays silent', () => {
    const consoleInfoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const sut = new Logger(false);

    sut.info('Configured.');

    expect(consoleInfoSpy).not.toHaveBeenCalled();
  });

  it('given debug is on, when it logs an error, then the console gets the error unchanged', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const errorFixture = new Error('Request failed.');
    const sut = new Logger(true);

    sut.error(errorFixture);

    expect(consoleErrorSpy).toHaveBeenCalledWith(expect.any(String), errorFixture);
  });
});
