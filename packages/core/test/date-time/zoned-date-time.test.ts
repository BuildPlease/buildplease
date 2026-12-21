import { DateTime } from '@neutral/date-time/date-time';
import { ZonedDateTime } from '@neutral/date-time/zoned-date-time';
import { describe, expect, it } from 'vitest';

const HOUR_MS = 60 * 60 * 1000;

describe('ZonedDateTime', () => {
  it.each([
    ['2026-07-15T18:00', 'Europe/Bratislava', '2026-07-15T16:00:00.000Z', 2 * HOUR_MS],
    ['2026-01-15T18:00', 'Europe/Bratislava', '2026-01-15T17:00:00.000Z', 1 * HOUR_MS],
    ['2026-07-15T18:00', 'Asia/Kathmandu', '2026-07-15T12:15:00.000Z', 5.75 * HOUR_MS],
    ['2026-03-29T01:59', 'Europe/Bratislava', '2026-03-29T00:59:00.000Z', 1 * HOUR_MS],
    ['2026-03-29T03:00', 'Europe/Bratislava', '2026-03-29T01:00:00.000Z', 2 * HOUR_MS],
    ['2026-10-25T01:59', 'Europe/Bratislava', '2026-10-24T23:59:00.000Z', 2 * HOUR_MS],
    ['2026-10-25T03:00', 'Europe/Bratislava', '2026-10-25T02:00:00.000Z', 1 * HOUR_MS],
  ])('when the local time %s in %s is read, then it is the instant %s', (localIso, timeZone, expected, offsetMs) => {
    const result = ZonedDateTime.fromLocalIso(localIso, timeZone);

    expect(result.toISOString()).toBe(expected);
    expect(result.timeZoneOffsetMs()).toBe(offsetMs);
  });

  it('given a local time in the spring DST gap, when it is read, then it throws', () => {
    expect(() => ZonedDateTime.fromLocalIso('2026-03-29T02:30', 'Europe/Bratislava')).toThrow();
  });

  it.each([
    ['2026-10-25T02:30', 'Europe/Bratislava'],
    ['2026-04-05T01:45', 'Australia/Lord_Howe'],
  ])(
    'given the local time %s in the autumn DST overlap of %s, when it is read, then it throws',
    (localIso, timeZone) => {
      expect(() => ZonedDateTime.fromLocalIso(localIso, timeZone)).toThrow();
    },
  );

  it('when the time zone changes, then the instant stays and the local time follows the new zone', () => {
    const sut = ZonedDateTime.fromUtc(new DateTime('2026-07-15T16:00:00Z'), 'Europe/Bratislava');

    const result = sut.withTimeZone('America/New_York');

    expect(result.toISOString()).toBe('2026-07-15T16:00:00.000Z');
    expect(sut.toLocalIsoMinutes()).toBe('2026-07-15T18:00');
    expect(result.toLocalIsoMinutes()).toBe('2026-07-15T12:00');
  });

  it('when it is serialized to JSON, then it is the UTC instant without the time zone', () => {
    const sut = new ZonedDateTime(new DateTime('2026-07-15T16:00:00Z'), 'Europe/Bratislava');

    const result = JSON.stringify({ value: sut });

    expect(result).toBe('{"value":"2026-07-15T16:00:00.000Z"}');
  });

  it('given an unknown time zone, when it is created, then it throws', () => {
    const instant = new Date('2026-01-01T00:00:00.000Z');

    expect(() => ZonedDateTime.fromUtc(instant, 'Not/A_Time_Zone')).toThrow();
  });

  it.each([
    ['an offset', '2026-07-15T18:00:00+02:00'],
    ['Z', '2026-07-15T16:00:00Z'],
  ])('given a local time with %s, when it is read, then it throws', (_name, localIso) => {
    expect(() => ZonedDateTime.fromLocalIso(localIso, 'Europe/Bratislava')).toThrow();
  });

  it('given an invalid local time, when it is read, then it throws', () => {
    expect(() => ZonedDateTime.fromLocalIso('not-a-date', 'Europe/Bratislava')).toThrow();
  });
});
