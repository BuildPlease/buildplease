import type { TimeInterval } from '@neutral/time-interval/time-interval';

export type TimeIntervalFormatOptions = Omit<Intl.NumberFormatOptions, 'style' | 'unit'> & {
  /** Locale used for human-readable presentation. */
  locale?: string | string[];
};

export interface TimeIntervalFormatter {
  /**
   * Formats a time interval using the largest suitable localized unit.
   *
   * @remarks
   * Locale affects presentation only. The represented interval is never
   * rounded or otherwise changed before it is passed to `Intl.NumberFormat`.
   *
   * @param value
   * Time interval to format.
   *
   * @param options
   * Optional locale and `Intl.NumberFormat` presentation options. Unit style
   * and the selected unit are owned by the formatter.
   */
  format(value: TimeInterval, options?: TimeIntervalFormatOptions): string;
}
