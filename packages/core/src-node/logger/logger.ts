import { ALERT_KEY, makePrettyOptions } from '@internal/node/logger/pretty-options';
import { isError } from '@neutral/error/is-error';
import { filterObject, isEmptyObject, isObject } from '@neutral/utils/object-utils';
import { isPrimitive } from '@neutral/utils/primitive';
import { resolvePath } from '@node/file/file';
import type { LogOptions } from '@node/logger/log-options';
import type {
  LoggerFileTransportOptions,
  LoggerOptions,
  LoggerStdoutTransportOptions,
  LoggerTransportOptions,
} from '@node/logger/logger-options';
import pino, {
  type Bindings,
  type Level,
  type Logger as PinoLogger,
  type LoggerOptions as PinoLoggerOptions,
} from 'pino';
import pretty from 'pino-pretty';

const DEFAULT_ERROR_NAME = 'Error';
const ERROR_NAME_KEY = 'name';
const CIRCULAR_CAUSE = '[Circular]';
const FILE_TARGET = 'pino/file';
const STDOUT_DESCRIPTOR = 1;

export interface Logger {
  readonly instance: PinoLogger;

  info(title: string, options?: LogOptions): void;
  debug(title: string, options?: LogOptions): void;
  trace(title: string, options?: LogOptions): void;
  warn(title: string, options?: LogOptions): void;
  alert(title: string, options?: LogOptions): void;
  error(title: string, options?: LogOptions): void;
  fatal(title: string, options?: LogOptions): void;

  child(bindings: Bindings): PinoLogger;
}

export class LoggerImpl implements Logger {
  public readonly instance: PinoLogger;

  public constructor(private readonly options: LoggerOptions) {
    this.instance = this.makeInstance();
  }

  public info(title: string, options?: LogOptions): void {
    this.log('info', title, options);
  }

  public debug(title: string, options?: LogOptions): void {
    this.log('debug', title, options);
  }

  public trace(title: string, options?: LogOptions): void {
    this.log('trace', title, options);
  }

  public warn(title: string, options?: LogOptions): void {
    this.log('warn', title, options);
  }

  public alert(title: string, options?: LogOptions): void {
    this.log('warn', title, options, true);
  }

  public error(title: string, options?: LogOptions): void {
    this.log('error', title, options);
  }

  public fatal(title: string, options?: LogOptions): void {
    this.log('fatal', title, options);
  }

  public child(bindings: Bindings): PinoLogger {
    return this.instance.child(bindings);
  }

  private log(level: Level, title: string, options?: LogOptions, alert = false): void {
    writeLog(() => {
      const record = this.makeRecord(title, options);
      if (alert) record[ALERT_KEY] = true;

      this.instance[level](record);
    });
  }

  private makeRecord(title: string, options?: LogOptions): Record<string, unknown> {
    return {
      msg: title,
      ...this.formatLogOptions(options),
    };
  }

  private formatLogOptions(options?: LogOptions): Record<string, unknown> {
    if (!options) return {};

    return this.normalizeObject({
      flag: options.flag,
      details: this.formatUnknown(options.details),
      error: this.formatUnknown(options.error),
      metadata: this.formatUnknown(options.metadata),
    });
  }

  private formatUnknown(value: unknown, causes: readonly Error[] = []): unknown {
    if (isError(value)) return this.formatError(value, causes);

    if (Buffer.isBuffer(value)) return '[Buffer]';

    if (value && typeof (value as { readonly pipe?: unknown }).pipe === 'function') {
      return '[Stream]';
    }

    if (isObject(value)) {
      try {
        const json = JSON.stringify(value);
        if (json === undefined) return undefined;

        const serialized = JSON.parse(json) as unknown;

        if (Array.isArray(serialized)) {
          return serialized.length > 0 ? serialized : undefined;
        }

        if (isObject(serialized)) {
          const normalized = this.normalizeObject(serialized);
          return isEmptyObject(normalized) ? undefined : normalized;
        }

        return serialized;
      } catch {
        return { type: 'NonSerializableObject' };
      }
    }

    if (isPrimitive(value)) return value;

    return String(value);
  }

  private formatError(error: Error, causes: readonly Error[]): unknown {
    if (causes.includes(error)) return CIRCULAR_CAUSE;

    const formatted: Record<string, unknown> = {
      type: resolveErrorType(error),
      message: error.message,
    };

    if (error.stack) {
      formatted.stack = error.stack;
    }

    for (const [key, property] of Object.entries(error)) {
      if (key === ERROR_NAME_KEY || key in formatted) continue;

      formatted[key] = property;
    }

    formatted.cause = this.formatUnknown(error.cause, [...causes, error]);

    const normalized = this.normalizeObject(formatted);
    return isEmptyObject(normalized) ? undefined : normalized;
  }

  private normalizeObject(value: object): Record<string, unknown> {
    return filterObject(Object.fromEntries(Object.entries(value)), {
      filterNull: true,
      filterUndefined: true,
      filterEmptyString: true,
      filterEmptyArray: true,
      filterEmptyObject: true,
    });
  }

  private makeInstance(): PinoLogger {
    if (!this.options.enabled) {
      return pino({
        enabled: false,
        timestamp: true,
      });
    }

    const transports = this.options.transports;
    const level = this.makeGlobalLogLevel(transports);

    const options: PinoLoggerOptions = {
      level: level,
      enabled: true,
      timestamp: true,
      hooks: {
        logMethod(args, method) {
          writeLog(() => method.apply(this, args));
        },
      },
    };

    return pino(options, pino.multistream(this.makeStreams(transports)));
  }

  private makeStreams(input: readonly LoggerTransportOptions[]): pino.StreamEntry[] {
    if (input.filter((transport) => transport.type === 'stdout').length > 1) {
      throw new Error('[Logger] Multiple stdout transports are not supported.');
    }

    return input.map((transportConfig) => {
      switch (transportConfig.type) {
        case 'stdout':
          return this.makeStdoutStream(transportConfig);

        case 'file':
          return this.makeFileStream(transportConfig);

        default:
          throw new Error('[Logger] Unsupported transport type.');
      }
    });
  }

  private makeStdoutStream(config: LoggerStdoutTransportOptions): pino.StreamEntry {
    const level = this.makeTransportLevel(config.level);

    switch (config.format) {
      case 'pretty':
        return {
          level: level,
          stream: pretty(makePrettyOptions(config.pretty)),
        };

      case 'json':
        return {
          level: level,
          stream: pino.transport({ target: FILE_TARGET, options: { destination: STDOUT_DESCRIPTOR } }),
        };

      default:
        throw new Error('[Logger] Unsupported stdout format.');
    }
  }

  private makeFileStream(config: LoggerFileTransportOptions): pino.StreamEntry {
    const level = this.makeTransportLevel(config.level);
    const destination = resolvePath(process.cwd(), config.path);

    return {
      level: level,
      stream: pino.transport({ target: FILE_TARGET, options: { destination: destination, mkdir: true } }),
    };
  }

  private makeTransportLevel(requested?: Level): Level {
    if (this.options.debug) return 'trace';
    return requested ?? 'info';
  }

  private makeGlobalLogLevel(transports: readonly LoggerTransportOptions[]): Level {
    if (this.options.debug) return 'trace';

    const firstTransport = transports.at(0);
    const fallbackLevel: Level = 'info';
    if (!firstTransport) return fallbackLevel;

    const weights = {
      trace: 0,
      debug: 1,
      info: 2,
      warn: 3,
      error: 4,
      fatal: 5,
    } satisfies Record<Level, number>;

    let lowest = this.makeTransportLevel(firstTransport.level);

    for (const transport of transports.slice(1)) {
      const effective = this.makeTransportLevel(transport.level);
      if (weights[effective] < weights[lowest]) lowest = effective;
    }

    return lowest;
  }
}

function resolveErrorType(error: Error): string {
  if (error.name !== DEFAULT_ERROR_NAME) return error.name;

  return error.constructor.name;
}

function writeLog(write: () => void): void {
  try {
    write();
  } catch (error) {
    try {
      console.error('[Logger] Failed to write log:', error);
    } catch {
      // Do not retry through a failing logger or diagnostic output.
    }
  }
}
