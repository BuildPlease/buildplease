import { findTimeZone, resolveTimeZone } from '@neutral/date-time/time-zone';
import { describe, expect, it } from 'vitest';

describe('TimeZone', () => {
  it('finds IANA time zones in their canonical letter case', () => {
    expect(findTimeZone('Europe/Bratislava')).toBe('Europe/Bratislava');
    expect(findTimeZone('europe/bratislava')).toBe('Europe/Bratislava');
    expect(findTimeZone('utc')).toBe('UTC');
    expect(resolveTimeZone('america/new_york')).toBe('America/New_York');
  });

  it('rejects unknown zones, UTC offsets and padded values', () => {
    expect(findTimeZone('Not/A_Time_Zone')).toBeUndefined();
    expect(findTimeZone('+02:00')).toBeUndefined();
    expect(findTimeZone(' Europe/Bratislava')).toBeUndefined();
    expect(findTimeZone('')).toBeUndefined();
    // @ts-expect-error A JavaScript caller may omit the argument.
    expect(findTimeZone()).toBeUndefined();
    expect(() => resolveTimeZone('+02:00')).toThrow('Invalid IANA time zone: +02:00');
  });
});
