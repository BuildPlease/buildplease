import type { MessageFormatFunc, PrettyOptions } from 'pino-pretty';

export const ALERT_KEY = 'alert';

const DEFAULT_IGNORED_KEYS = 'hostname';
const IGNORED_KEY_SEPARATOR = ',';
const UNSAFE_CONTROL_CHARACTERS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/gu;
const LINE_BREAK = '\n';
const FRAME_PADDING = 1;

export function makePrettyOptions(options: PrettyOptions = {}): PrettyOptions {
  return {
    ...options,
    ignore: [options.ignore ?? DEFAULT_IGNORED_KEYS, ALERT_KEY].join(IGNORED_KEY_SEPARATOR),
    messageFormat: options.messageFormat ?? formatMessage,
  };
}

const formatMessage: MessageFormatFunc = (log, messageKey, _levelLabel, extras) => {
  const message = String(log[messageKey] ?? '').replace(UNSAFE_CONTROL_CHARACTERS, '');

  if (log[ALERT_KEY] !== true) return message;

  return `${LINE_BREAK}${extras.colors.bold(extras.colors.red(frame(message)))}`;
};

function frame(message: string): string {
  const lines = message.split(LINE_BREAK);
  const width = Math.max(...lines.map((line) => line.length));
  const padding = ' '.repeat(FRAME_PADDING);
  const border = '═'.repeat(width + 2 * FRAME_PADDING);

  return [`╔${border}╗`, ...lines.map((line) => `║${padding}${line.padEnd(width)}${padding}║`), `╚${border}╝`].join(
    LINE_BREAK,
  );
}
