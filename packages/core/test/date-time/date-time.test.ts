import { DateFormat } from '@neutral/date-time/date-format';
import { DateTime } from '@neutral/date-time/date-time';
import { Weekday } from '@neutral/date-time/weekday';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('DateTime', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('when it is created without input, then it holds the current instant', () => {
    vi.setSystemTime(new Date('2026-09-09T18:00:00.000Z'));

    const result = new DateTime();

    expect(result.toISOString()).toBe('2026-09-09T18:00:00.000Z');
  });

  it.each([
    ['a date', '2026-09-09', '2026-09-09T00:00:00.000Z'],
    ['a date-time without an offset', '2026-09-09T18:00:00', '2026-09-09T18:00:00.000Z'],
    ['a date-time with a positive offset', '2026-09-09T20:00:00+02:00', '2026-09-09T18:00:00.000Z'],
    ['a date-time with a negative offset', '2026-09-09T13:00:00-05:00', '2026-09-09T18:00:00.000Z'],
  ])('given %s, when it is created, then it holds the UTC instant', (_name, input, expected) => {
    const result = new DateTime(input);

    expect(result.toISOString()).toBe(expected);
  });

  it('when it is serialized to JSON, then it is the UTC ISO string', () => {
    const sut = new DateTime('2026-09-09T20:00:00+02:00');

    const result = sut.toJSON();

    expect(result).toBe('2026-09-09T18:00:00.000Z');
  });

  it('given it was created from a Date, when the Date changes, then it keeps its value', () => {
    const input = new Date('2026-09-09T18:00:00.000Z');
    const sut = new DateTime(input);

    input.setUTCFullYear(1900);

    expect(sut.toISOString()).toBe('2026-09-09T18:00:00.000Z');
  });

  it('given a Date it returned, when the Date changes, then it keeps its value', () => {
    const sut = new DateTime('2026-09-09T18:00:00Z');
    const output = sut.toDate();

    output.setUTCFullYear(1900);

    expect(sut.toISOString()).toBe('2026-09-09T18:00:00.000Z');
  });

  it('given an input with an offset, when its fields are read, then they are UTC', () => {
    const sut = new DateTime('2026-09-09T23:45:30-05:00');

    const result = [sut.year, sut.month, sut.dayOfMonth, sut.hours, sut.minutes, sut.seconds];

    expect(result).toEqual([2026, 9, 10, 4, 45, 30]);
  });

  it('when the hours are set, then it returns a new value and keeps the original', () => {
    const sut = new DateTime('2026-09-10T04:45:30Z');

    const result = sut.settingHours(18);

    expect(result.toISOString()).toBe('2026-09-10T18:45:30.000Z');
    expect(sut.toISOString()).toBe('2026-09-10T04:45:30.000Z');
  });

  it('given September, when the month is set to 1, then it is January', () => {
    const sut = new DateTime('2026-09-13T12:00:00Z');

    const result = sut.settingMonth(1);

    expect(result.month).toBe(1);
    expect(result.toISOString()).toBe('2026-01-13T12:00:00.000Z');
  });

  it('given a Sunday, when its week is read, then the week runs from Monday to Sunday', () => {
    const sut = new DateTime('2026-09-13T12:00:00Z');

    const result = [
      sut.startOfWeek().toISOString(),
      sut.settingDayOfWeek(Weekday.Monday).toISOString(),
      sut.endOfWeek().toISOString(),
    ];

    expect(sut.dayOfWeek).toBe(Weekday.Sunday);
    expect(result).toEqual(['2026-09-07T00:00:00.000Z', '2026-09-07T12:00:00.000Z', '2026-09-13T23:59:59.999Z']);
  });

  it('given the day the clocks change, when its day boundaries and the next day are read, then they are UTC', () => {
    const sut = new DateTime('2026-03-29T23:30:00Z');

    const result = [sut.startOfDay().toISOString(), sut.endOfDay().toISOString(), sut.addingDays(1).toISOString()];

    expect(result).toEqual(['2026-03-29T00:00:00.000Z', '2026-03-29T23:59:59.999Z', '2026-03-30T23:30:00.000Z']);
  });

  it('given two inputs with different offsets on the same UTC day, when they are compared by day, then they match', () => {
    const sut = new DateTime('2026-09-09T23:30:00-02:00');
    const other = new DateTime('2026-09-10T20:00:00+09:00');

    const result = sut.isSameDayAs(other);

    expect(result).toBe(true);
  });

  it('when it is formatted with a pattern, then it uses UTC', () => {
    const sut = new DateTime('2026-09-09T20:00:00+02:00');

    const result = sut.format(DateFormat.ISO_DATETIME);

    expect(result).toBe('2026-09-09T18:00:00Z');
  });

  it('when it is created from a Unix timestamp, then the timestamp counts seconds', () => {
    const result = DateTime.fromUnixTimestamp(1);

    expect(result.toISOString()).toBe('1970-01-01T00:00:01.000Z');
  });

  it.each([
    ['an invalid string', 'not-a-date'],
    ['an invalid Date', new Date(Number.NaN)],
  ])('given %s, when it is created, then it throws', (_name, input) => {
    expect(() => new DateTime(input)).toThrow();
  });
});
