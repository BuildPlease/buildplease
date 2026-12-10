import { MODULE_NAME } from '#internal-shared';

type LoggerMethod = 'log' | 'info' | 'warn' | 'error' | 'debug';

const SERVER_SCOPE = 'SSR';
const CLIENT_SCOPE = 'CSR';

export class Logger {
  public constructor(private readonly isDebugEnabled: boolean) {}

  public log(input: unknown): void {
    this.emit('log', input);
  }

  public info(input: unknown): void {
    this.emit('info', input);
  }

  public warn(input: unknown): void {
    this.emit('warn', input);
  }

  public error(input: unknown): void {
    this.emit('error', input);
  }

  public debug(input: unknown): void {
    this.emit('debug', input);
  }

  private emit(method: LoggerMethod, input: unknown): void {
    if (!this.isDebugEnabled) return;

    console[method](makePrefix(), input);
  }
}

function makePrefix(): string {
  const scope = import.meta.server ? SERVER_SCOPE : CLIENT_SCOPE;
  return `[${MODULE_NAME}:${scope}]`;
}
