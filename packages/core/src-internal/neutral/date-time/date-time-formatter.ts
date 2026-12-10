import type { DateTime } from '@neutral/date-time/date-time';
import type { DateTimeFormatOptions, DateTimeFormatter } from '@neutral/date-time/date-time-formatter';
import { ZonedDateTime } from '@neutral/date-time/zoned-date-time';
import { injectable } from 'inversify';

@injectable()
export class DateTimeFormatterImpl implements DateTimeFormatter {
  public format(value: DateTime | ZonedDateTime, options?: DateTimeFormatOptions): string {
    const { locale, ...formatOptions } = options ?? {};
    const timeZone = value instanceof ZonedDateTime ? value.timeZone : 'UTC';
    const resolvedOptions = Object.keys(formatOptions).length === 0 ? defaultOptions : formatOptions;

    return new Intl.DateTimeFormat(locale, {
      ...resolvedOptions,
      timeZone: timeZone,
    }).format(value.toDate());
  }
}

const defaultOptions = {
  dateStyle: 'medium',
  timeStyle: 'short',
} as const satisfies Intl.DateTimeFormatOptions;
