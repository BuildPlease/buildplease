import type { JSONSerializable } from '@neutral/utils/json-serializable';

const ISO_PATTERN = /^(\d{2}):(\d{2})$/u;

/**
 * Immutable wall-clock time of day at minute precision, without a date or a time zone,
 * such as an opening time.
 *
 * Its ISO 8601 form is `HH:mm`, from `00:00` to `23:59`.
 */
export class LocalTime implements JSONSerializable {
  public readonly hour: number;
  public readonly minute: number;

  /**
   * Creates a time of day.
   *
   * @param hour Hour from 0 to 23.
   * @param minute Minute from 0 to 59.
   * @throws {Error} If the time does not exist.
   */
  public constructor(hour: number, minute: number) {
    if (!isTimeOfDay(hour, minute)) {
      throw new Error(`Invalid local time: ${hour}:${minute}`);
    }

    this.hour = hour;
    this.minute = minute;
    Object.freeze(this);
  }

  /**
   * Finds a time of day in its ISO 8601 form, `HH:mm`.
   *
   * @returns The time, or `undefined` when the value is not an existing time in that form.
   */
  public static findFromIso(value: string): LocalTime | undefined {
    const match = ISO_PATTERN.exec(value);

    if (!match) return undefined;

    const hour = Number(match[1]);
    const minute = Number(match[2]);

    return isTimeOfDay(hour, minute) ? new LocalTime(hour, minute) : undefined;
  }

  /**
   * Creates a time of day from its ISO 8601 form, `HH:mm`.
   *
   * @throws {Error} If the value is not an existing time in that form.
   */
  public static fromIso(value: string): LocalTime {
    const time = LocalTime.findFromIso(value);

    if (time === undefined) {
      throw new Error(`Invalid local time: ${value}`);
    }

    return time;
  }

  /** Minutes since midnight, from 0 to 1439. */
  public get minuteOfDay(): number {
    return this.hour * 60 + this.minute;
  }

  /** Returns a negative number, zero or a positive number when this time is before, equal to or after the other. */
  public compareTo(other: LocalTime): number {
    return this.minuteOfDay - other.minuteOfDay;
  }

  public isEqualTo(other: LocalTime): boolean {
    return this.compareTo(other) === 0;
  }

  public isBefore(other: LocalTime): boolean {
    return this.compareTo(other) < 0;
  }

  public isAfter(other: LocalTime): boolean {
    return this.compareTo(other) > 0;
  }

  /** Returns the ISO 8601 form, `HH:mm`. */
  public toISOString(): string {
    return `${String(this.hour).padStart(2, '0')}:${String(this.minute).padStart(2, '0')}`;
  }

  public toJSON(): string {
    return this.toISOString();
  }

  public toString(): string {
    return this.toISOString();
  }
}

function isTimeOfDay(hour: number, minute: number): boolean {
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return false;

  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}
