import type { DateTime } from '@neutral/date-time/date-time';
import type { ZonedDateTime } from '@neutral/date-time/zoned-date-time';

/**
 * Human-readable date-time formatting options.
 *
 * @remarks
 * The time zone is owned by the temporal value: `DateTime` formats in UTC and
 * `ZonedDateTime` formats in its configured IANA time zone. Callers may select
 * locale and standard `Intl.DateTimeFormat` presentation options, but cannot
 * override the temporal value's time zone here.
 */
export type DateTimeFormatOptions = Omit<Intl.DateTimeFormatOptions, 'timeZone'> & {
  /** Locale used for human-readable presentation. */
  locale?: string | string[];
};

export interface DateTimeFormatter {
  /**
   * Formats a temporal value for human-readable presentation.
   *
   * @remarks
   * `DateTime` is always formatted in UTC. `ZonedDateTime` is formatted in its
   * configured IANA time zone. Locale affects presentation only and never the
   * represented instant or time zone.
   *
   * When options are omitted, a medium date with short time is used.
   *
   * @param value
   * Temporal value to format.
   *
   * @param options
   * Optional locale and `Intl.DateTimeFormat` presentation options.
   */
  format(value: DateTime | ZonedDateTime, options?: DateTimeFormatOptions): string;
}
