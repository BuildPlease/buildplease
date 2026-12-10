import { DateTime } from '@neutral/date-time/date-time';
import { LocalDate } from '@neutral/date-time/local-date';
import { Weekday } from '@neutral/date-time/weekday';
import { describe, expect, it } from 'vitest';

describe('LocalDate', () => {
  it('reads and writes the ISO form', () => {
    const value = LocalDate.fromIso('2028-02-29');

    expect([value.year, value.month, value.day]).toEqual([2028, 2, 29]);
    expect(value.toISOString()).toBe('2028-02-29');
    expect(JSON.stringify({ value: value })).toBe('{"value":"2028-02-29"}');
  });

  it('rejects dates that do not exist', () => {
    expect(() => LocalDate.fromIso('2026-02-29')).toThrow('Invalid local date: 2026-02-29');
    expect(() => LocalDate.fromIso('2026-1-01')).toThrow('Invalid local date: 2026-1-01');
    expect(LocalDate.findFromIso('2026-13-01')).toBeUndefined();
    expect(LocalDate.findFromIso('0000-01-01')).toBeUndefined();
  });

  it('reads today from the wall clock of a time zone', () => {
    const now = new DateTime('2026-12-31T23:30:00Z');

    expect(LocalDate.today('Europe/Bratislava', now).toISOString()).toBe('2027-01-01');
    expect(LocalDate.today('America/New_York', now).toISOString()).toBe('2026-12-31');
  });

  it('returns the ISO weekday and compares dates', () => {
    const monday = LocalDate.fromIso('2026-12-07');
    const sunday = LocalDate.fromIso('2026-12-13');

    expect(monday.dayOfWeek).toBe(Weekday.Monday);
    expect(sunday.dayOfWeek).toBe(Weekday.Sunday);
    expect(monday.isBefore(sunday)).toBe(true);
    expect(sunday.isAfter(monday)).toBe(true);
    expect(monday.isEqualTo(LocalDate.fromIso('2026-12-07'))).toBe(true);
  });

  it('returns the weekday of years before 100', () => {
    expect(LocalDate.fromIso('0050-01-01').dayOfWeek).toBe(Weekday.Saturday);
    expect(LocalDate.fromIso('0001-01-01').dayOfWeek).toBe(Weekday.Monday);
  });
});
