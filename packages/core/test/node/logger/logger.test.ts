import { once } from 'node:events';
import { PassThrough } from 'node:stream';

import { LoggerImpl } from '@node/logger/logger';
import { describe, expect, it, vi } from 'vitest';

describe('LoggerImpl', () => {
  it('keeps stacks and nested causes without debug mode', () => {
    const logger = new LoggerImpl({ enabled: false });
    const write = vi.spyOn(logger.instance, 'error');
    const error = new Error('Request failed', { cause: new Error('Socket closed', { cause: 'ECONNRESET' }) });

    logger.error('Request failed', { error: error });

    expect(write).toHaveBeenCalledWith({
      msg: 'Request failed',
      error: {
        type: 'Error',
        message: 'Request failed',
        stack: error.stack,
        cause: { type: 'Error', message: 'Socket closed', stack: expect.any(String), cause: 'ECONNRESET' },
      },
    });
  });

  it('stops at a circular cause', () => {
    const logger = new LoggerImpl({ enabled: false });
    const write = vi.spyOn(logger.instance, 'error');
    const error = new Error('Loop');
    error.cause = error;

    logger.error('Loop', { error: error });

    expect(write).toHaveBeenCalledWith({
      msg: 'Loop',
      error: { type: 'Error', message: 'Loop', stack: error.stack, cause: '[Circular]' },
    });
  });

  it('types errors by their name, then by their class', () => {
    class NamedError extends Error {
      public override readonly name = 'TimeoutError';
    }
    class UnnamedError extends Error {}

    const logger = new LoggerImpl({ enabled: false });
    const write = vi.spyOn(logger.instance, 'error');

    logger.error('Named', { error: new NamedError('Too slow') });
    logger.error('Unnamed', { error: new UnnamedError('Unknown') });

    expect(write).toHaveBeenNthCalledWith(1, {
      msg: 'Named',
      error: { type: 'TimeoutError', message: 'Too slow', stack: expect.any(String) },
    });
    expect(write).toHaveBeenNthCalledWith(2, {
      msg: 'Unnamed',
      error: { type: 'UnnamedError', message: 'Unknown', stack: expect.any(String) },
    });
  });

  it('reports a synchronous log failure without throwing to the caller', () => {
    const logger = new LoggerImpl({ enabled: false });
    const failure = new Error('Write failed');
    const fallback = vi.spyOn(console, 'error').mockImplementation(() => {});
    const write = vi.spyOn(logger.instance, 'error').mockImplementation(() => {
      throw failure;
    });

    try {
      expect(() => logger.error('Request failed')).not.toThrow();
      expect(fallback).toHaveBeenCalledWith('[Logger] Failed to write log:', failure);
    } finally {
      write.mockRestore();
      fallback.mockRestore();
    }
  });

  it('reports a formatting failure without retrying through the logger', () => {
    const logger = new LoggerImpl({ enabled: false });
    const failure = new Error('Unreadable log details');
    const fallback = vi.spyOn(console, 'error').mockImplementation(() => {});
    const write = vi.spyOn(logger.instance, 'warn');
    const details = {
      get pipe(): never {
        throw failure;
      },
    };

    try {
      expect(() => logger.alert('Alert', { details: details })).not.toThrow();
      expect(write).not.toHaveBeenCalled();
      expect(fallback).toHaveBeenCalledWith('[Logger] Failed to write log:', failure);
    } finally {
      write.mockRestore();
      fallback.mockRestore();
    }
  });

  it('reports a synchronous failure from a native Pino child logger', () => {
    const destination = new PassThrough();
    const logger = new LoggerImpl({
      enabled: true,
      transports: [{ type: 'stdout', format: 'pretty', pretty: { destination: destination } }],
    });
    const child = logger.child({ requestId: 'request-1' });
    const failure = new Error('Unreadable log field');
    const fallback = vi.spyOn(console, 'error').mockImplementation(() => {});
    const record = {
      get field(): never {
        throw failure;
      },
    };

    try {
      expect(() => child.info(record)).not.toThrow();
      expect(fallback).toHaveBeenCalledWith('[Logger] Failed to write log:', failure);
    } finally {
      fallback.mockRestore();
      destination.end();
    }
  });

  it('rejects invalid logger configuration during initialization', () => {
    expect(
      () =>
        new LoggerImpl({
          enabled: true,
          transports: [
            { type: 'stdout', format: 'json' },
            { type: 'stdout', format: 'pretty' },
          ],
        }),
    ).toThrow('[Logger] Multiple stdout transports are not supported.');
  });

  it('logs an alert as a warn record marked as an alert', () => {
    const logger = new LoggerImpl({ enabled: false });
    const write = vi.spyOn(logger.instance, 'warn');

    logger.alert('Debug mode is on', { details: { reason: 'debug' } });

    expect(write).toHaveBeenCalledWith({ msg: 'Debug mode is on', details: { reason: 'debug' }, alert: true });
  });

  it('frames an alert in red in the pretty output', async () => {
    const destination = new PassThrough();
    const logger = new LoggerImpl({
      enabled: true,
      transports: [{ type: 'stdout', format: 'pretty', pretty: { destination: destination, colorize: true } }],
    });
    const output = once(destination, 'data');

    logger.alert('Debug mode is on');

    const text = String((await output)[0]);
    expect(text).toContain('WARN');
    expect(text).toContain('\u001b[31m');
    expect(text).toContain('║ Debug mode is on ║');
    expect(text).not.toContain('alert');
  });
});
