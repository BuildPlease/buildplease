/** ISO 8601 weekday numbers, from Monday (1) to Sunday (7). */
export const Weekday = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
} as const;

export type Weekday = (typeof Weekday)[keyof typeof Weekday];

/** All weekdays in ISO order, from Monday to Sunday. */
export const Weekdays = [
  Weekday.Monday,
  Weekday.Tuesday,
  Weekday.Wednesday,
  Weekday.Thursday,
  Weekday.Friday,
  Weekday.Saturday,
  Weekday.Sunday,
] as const satisfies readonly Weekday[];

/**
 * Returns the ISO weekday for a number.
 *
 * @throws {Error} If the value is not an integer from 1 to 7.
 */
export function resolveWeekday(value: number): Weekday {
  const weekday = Weekdays.find((candidate) => candidate === value);

  if (weekday === undefined) {
    throw new Error(`Invalid ISO weekday: ${value}`);
  }

  return weekday;
}
