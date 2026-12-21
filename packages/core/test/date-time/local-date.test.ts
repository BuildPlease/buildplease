import { DateTime } from '@neutral/date-time/date-time';
import { LocalDate } from '@neutral/date-time/local-date';
import { Weekday } from '@neutral/date-time/weekday';
import { describe, expect, it } from 'vitest';

describe('LocalDate', () => {
  it('when an ISO date is read, then it has its fields and writes the same ISO form', () => {
    const result = LocalDate.fromIso('2028-02-29');

    expect([result.year, result.month, result.day]).toEqual([2028, 2, 29]);
    expect(result.toISOString()).toBe('2028-02-29');
    expect(JSON.stringify({ value: result })).toBe('{"value":"2028-02-29"}');
  });

  it.each([
    ['a day that does not exist', '2026-02-29'],
    ['an unpadded month', '2026-1-01'],
    ['a month that does not exist', '2026-13-01'],
    ['the year 0', '0000-01-01'],
  ])('given %s, when a date is found from it, then it is undefined', (_name, value) => {
    const result = LocalDate.findFromIso(value);

    expect(result).toBeUndefined();
  });

  it('given a date that does not exist, when it is read from ISO, then it throws', () => {
    expect(() => LocalDate.fromIso('2026-02-29')).toThrow();
  });

  it.each([
    ['Europe/Bratislava', '2027-01-01'],
    ['America/New_York', '2026-12-31'],
  ])('given the instant 2026-12-31T23:30Z, when today is read in %s, then it is %s', (timeZone, expected) => {
    const now = new DateTime('2026-12-31T23:30:00Z');

    const result = LocalDate.today(timeZone, now);

    expect(result.toISOString()).toBe(expected);
  });

  it.each([
    ['a Monday', '2026-12-07', Weekday.Monday],
    ['a Sunday', '2026-12-13', Weekday.Sunday],
  ])('given %s, when its weekday is read, then it is the ISO weekday', (_name, value, expected) => {
    const sut = LocalDate.fromIso(value);

    const result = sut.dayOfWeek;

    expect(result).toBe(expected);
  });

  it.each([
    ['0050-01-01', 'Saturday', Weekday.Saturday],
    ['0001-01-01', 'Monday', Weekday.Monday],
  ])('given %s before the year 100, when its weekday is read, then it is %s', (value, _name, expected) => {
    const sut = LocalDate.fromIso(value);

    const result = sut.dayOfWeek;

    expect(result).toBe(expected);
  });

  it('when two dates are compared, then the earlier is before, the later is after and the same date is equal', () => {
    const sut = LocalDate.fromIso('2026-12-07');
    const later = LocalDate.fromIso('2026-12-13');

    const result = {
      before: sut.isBefore(later),
      after: later.isAfter(sut),
      equal: sut.isEqualTo(LocalDate.fromIso('2026-12-07')),
    };

    expect(result).toEqual({ before: true, after: true, equal: true });
  });
});
