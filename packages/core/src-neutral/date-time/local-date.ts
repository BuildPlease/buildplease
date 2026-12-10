import { tz } from '@date-fns/tz';
import { DateTime } from '@neutral/date-time/date-time';
import { type TimeZone, resolveTimeZone } from '@neutral/date-time/time-zone';
import { resolveWeekday, Weekday } from '@neutral/date-time/weekday';
import type { JSONSerializable } from '@neutral/utils/json-serializable';
import { format as formatDate } from 'date-fns';

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;

/**
 * Immutable calendar date without a time or a time zone, such as a birthday or a holiday.
 *
 * Its ISO 8601 form is `YYYY-MM-DD`.
 */
export class LocalDate implements JSONSerializable {
  public readonly year: number;
  public readonly month: number;
  public readonly day: number;

  /**
   * Creates a calendar date.
   *
   * @param year Year from 1 to 9999.
   * @param month Month from 1 to 12.
   * @param day Day of the month, valid for the month and year.
   * @throws {Error} If the date does not exist.
   */
  public constructor(year: number, month: number, day: number) {
    if (!isCalendarDate(year, month, day)) {
      throw new Error(`Invalid local date: ${year}-${month}-${day}`);
    }

    this.year = year;
    this.month = month;
    this.day = day;
    Object.freeze(this);
  }

  /**
   * Finds a calendar date in its ISO 8601 form, `YYYY-MM-DD`.
   *
   * @returns The date, or `undefined` when the value is not an existing date from year 1 to 9999 in that form.
   */
  public static findFromIso(value: string): LocalDate | undefined {
    const match = ISO_PATTERN.exec(value);

    if (!match) return undefined;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    return isCalendarDate(year, month, day) ? new LocalDate(year, month, day) : undefined;
  }

  /**
   * Creates a calendar date from its ISO 8601 form, `YYYY-MM-DD`.
   *
   * @throws {Error} If the value is not an existing date in that form.
   */
  public static fromIso(value: string): LocalDate {
    const date = LocalDate.findFromIso(value);

    if (date === undefined) {
      throw new Error(`Invalid local date: ${value}`);
    }

    return date;
  }

  /**
   * Returns the current calendar date in a time zone.
   *
   * @param timeZone IANA time zone whose wall clock decides the date.
   * @param now Instant to read, the current instant by default.
   */
  public static today(timeZone: TimeZone, now: DateTime = DateTime.now()): LocalDate {
    return LocalDate.fromIso(formatDate(now.toDate(), 'yyyy-MM-dd', { in: tz(resolveTimeZone(timeZone)) }));
  }

  /** ISO weekday of this date. */
  public get dayOfWeek(): Weekday {
    const date = new Date(0);
    date.setUTCFullYear(this.year, this.month - 1, this.day);

    const day = date.getUTCDay();

    return day === 0 ? Weekday.Sunday : resolveWeekday(day);
  }

  /** Returns a negative number, zero or a positive number when this date is before, equal to or after the other. */
  public compareTo(other: LocalDate): number {
    return this.year - other.year || this.month - other.month || this.day - other.day;
  }

  public isEqualTo(other: LocalDate): boolean {
    return this.compareTo(other) === 0;
  }

  public isBefore(other: LocalDate): boolean {
    return this.compareTo(other) < 0;
  }

  public isAfter(other: LocalDate): boolean {
    return this.compareTo(other) > 0;
  }

  /** Returns the ISO 8601 form, `YYYY-MM-DD`. */
  public toISOString(): string {
    return `${String(this.year).padStart(4, '0')}-${String(this.month).padStart(2, '0')}-${String(this.day).padStart(2, '0')}`;
  }

  public toJSON(): string {
    return this.toISOString();
  }

  public toString(): string {
    return this.toISOString();
  }
}

function isCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) return false;

  const date = new Date(0);
  date.setUTCFullYear(year, month, 0);

  return day <= date.getUTCDate();
}
