import {
  MILLISECONDS_PER_DAY,
  MILLISECONDS_PER_HOUR,
  MILLISECONDS_PER_MINUTE,
  MILLISECONDS_PER_SECOND,
  MILLISECONDS_PER_WEEK,
} from '@internal/neutral/time-interval/milliseconds';
import ms, { type StringValue } from 'ms';

/**
 * Represents a time interval in milliseconds, with helper methods for common time units.
 *
 * @param interval
 *   A number (milliseconds), a string in ms format (e.g. "2d", "10h", "30m"),
 *   or null/undefined (throws at runtime).
 *
 * @throws {Error}
 *   If `interval` is null/undefined, a number that is not finite, or a string that cannot be parsed by `ms()`.
 *
 * @example
 * const t1 = new TimeInterval("2h");
 * console.log(t1.milliseconds); // 7200000
 * console.log(t1.hours);        // 2
 *
 * @example
 * try {
 *   new TimeInterval("invalid");
 * } catch (err) {
 *   console.error(err.message); // "Invalid interval format: invalid"
 * }
 *
 * @example
 * try {
 *   new TimeInterval(null);
 * } catch (err) {
 *   console.error(err.message); // "Invalid interval format: null"
 * }
 */
export class TimeInterval {
  private readonly _milliseconds: number;

  constructor(interval: string | number | null | undefined) {
    const milliseconds = parseMilliseconds(interval);

    if (milliseconds === undefined) {
      throw new Error(`Invalid interval format: ${interval}`);
    }

    this._milliseconds = milliseconds;
  }

  /**
   * @returns The interval duration in milliseconds.
   */
  get milliseconds(): number {
    return this._milliseconds;
  }

  /**
   * @returns The interval duration in seconds.
   */
  get seconds(): number {
    return countWholeUnits(this._milliseconds, MILLISECONDS_PER_SECOND);
  }

  /**
   * @returns The interval duration in minutes.
   */
  get minutes(): number {
    return countWholeUnits(this._milliseconds, MILLISECONDS_PER_MINUTE);
  }

  /**
   * @returns The interval duration in hours.
   */
  get hours(): number {
    return countWholeUnits(this._milliseconds, MILLISECONDS_PER_HOUR);
  }

  /**
   * @returns The interval duration in days.
   */
  get days(): number {
    return countWholeUnits(this._milliseconds, MILLISECONDS_PER_DAY);
  }

  /**
   * @returns The interval duration in weeks.
   */
  get weeks(): number {
    return countWholeUnits(this._milliseconds, MILLISECONDS_PER_WEEK);
  }

  /**
   * @returns An object with all time units for programmatic use.
   */
  toObject(): {
    milliseconds: number;
    seconds: number;
    minutes: number;
    hours: number;
    days: number;
    weeks: number;
  } {
    return {
      milliseconds: this._milliseconds,
      seconds: this.seconds,
      minutes: this.minutes,
      hours: this.hours,
      days: this.days,
      weeks: this.weeks,
    };
  }
}

function parseMilliseconds(interval: string | number | null | undefined): number | undefined {
  if (typeof interval === 'number') return Number.isFinite(interval) ? interval : undefined;
  if (typeof interval !== 'string' || interval.trim() === '') return undefined;

  const milliseconds = ms(interval as StringValue);

  return Number.isFinite(milliseconds) ? milliseconds : undefined;
}

function countWholeUnits(milliseconds: number, millisecondsPerUnit: number): number {
  const units = Math.trunc(milliseconds / millisecondsPerUnit);

  return Object.is(units, -0) ? 0 : units;
}
