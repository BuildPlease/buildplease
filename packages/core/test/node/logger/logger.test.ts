import { PassThrough } from 'node:stream';

import { makePrettyOptions } from '@internal/node/logger/pretty-options';
import { LoggerImpl } from '@node/logger/logger';
import type { MessageFormatFunc } from 'pino-pretty';
import { afterEach, describe, expect, it, vi } from 'vitest';

class NamedError extends Error {
  public override readonly name = 'TimeoutError';
}

class UnnamedError extends Error {}

const logFailure = new Error('Log failed');
// NOTE: the logger reads pipe to detect streams, so formatting the record throws.
const failingDetailsStub = {
  get pipe(): never {
    throw logFailure;
  },
};

describe('LoggerImpl', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given an error with nested causes, when it is logged, then it keeps every stack and cause', () => {
    const sut = new LoggerImpl({ enabled: false });
    const errorSpy = vi.spyOn(sut.instance, 'error');
    const error = new Error('Request failed', { cause: new Error('Socket closed', { cause: 'ECONNRESET' }) });

    sut.error('Request failed', { error: error });

    expect(errorSpy).toHaveBeenCalledWith({
      msg: 'Request failed',
      error: {
        type: 'Error',
        message: 'Request failed',
        stack: error.stack,
        cause: { type: 'Error', message: 'Socket closed', stack: expect.any(String), cause: 'ECONNRESET' },
      },
    });
  });

  it('given an error that is its own cause, when it is logged, then the cause stops there', () => {
    const sut = new LoggerImpl({ enabled: false });
    const errorSpy = vi.spyOn(sut.instance, 'error');
    const error = new Error('Loop');
    error.cause = error;

    sut.error('Loop', { error: error });

    expect(errorSpy).toHaveBeenCalledWith({
      msg: 'Loop',
      error: { type: 'Error', message: 'Loop', stack: error.stack, cause: expect.any(String) },
    });
  });

  it.each([
    ['its own name', 'TimeoutError', new NamedError('Too slow')],
    ['no own name', 'UnnamedError', new UnnamedError('Unknown')],
  ])('given an error with %s, when it is logged, then its type is %s', (_name, expected, error) => {
    const sut = new LoggerImpl({ enabled: false });
    const errorSpy = vi.spyOn(sut.instance, 'error');

    sut.error('Failed', { error: error });

    expect(errorSpy).toHaveBeenCalledWith({
      msg: 'Failed',
      error: { type: expected, message: error.message, stack: expect.any(String) },
    });
  });

  it.each([
    [
      'the write fails',
      {},
      (): void => {
        throw logFailure;
      },
    ],
    ['the details cannot be read', { details: failingDetailsStub }, (): void => {}],
  ])(
    'given %s, when an error is logged, then the failure goes to the console and is not thrown',
    (_name, options, writeStub) => {
      const sut = new LoggerImpl({ enabled: false });
      vi.spyOn(sut.instance, 'error').mockImplementation(writeStub);
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      sut.error('Request failed', options);

      expect(consoleSpy).toHaveBeenCalledWith(expect.any(String), logFailure);
    },
  );

  it('given a native child logger, when a record field throws, then the failure goes to the console and is not thrown', () => {
    const logger = new LoggerImpl({
      enabled: true,
      transports: [{ type: 'stdout', format: 'pretty', pretty: { destination: new PassThrough() } }],
    });
    const sut = logger.child({ requestId: 'request-1' });
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const record = {
      get field(): never {
        throw logFailure;
      },
    };

    sut.info(record);

    expect(consoleSpy).toHaveBeenCalledWith(expect.any(String), logFailure);
  });

  it('given two stdout transports, when the logger is created, then it throws', () => {
    expect(
      () =>
        new LoggerImpl({
          enabled: true,
          transports: [
            { type: 'stdout', format: 'json' },
            { type: 'stdout', format: 'pretty' },
          ],
        }),
    ).toThrow();
  });

  it('when an alert is logged, then it is a warn record marked as an alert', () => {
    const sut = new LoggerImpl({ enabled: false });
    const warnSpy = vi.spyOn(sut.instance, 'warn');

    sut.alert('Debug mode is on', { details: { reason: 'debug' } });

    expect(warnSpy).toHaveBeenCalledWith({ msg: 'Debug mode is on', details: { reason: 'debug' }, alert: true });
  });
});

describe('makePrettyOptions', () => {
  it('when the options are made, then the alert flag is not printed', () => {
    const result = makePrettyOptions();

    expect(result.ignore).toContain('alert');
  });

  it('given an alert record, when its message is formatted, then it is framed', () => {
    const sut = makePrettyOptions().messageFormat as MessageFormatFunc;
    const extrasStub = { colors: { bold: (text: string) => text, red: (text: string) => text } };

    const result = sut({ msg: 'Debug mode is on', alert: true }, 'msg', 'WARN', extrasStub as never);

    expect(result).toContain('║ Debug mode is on ║');
  });
});
