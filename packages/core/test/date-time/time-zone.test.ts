import { findTimeZone, resolveTimeZone } from '@neutral/date-time/time-zone';
import { describe, expect, it } from 'vitest';

describe('TimeZone', () => {
  it('when a lowercase IANA time zone is found, then it returns its canonical letter case', () => {
    const result = findTimeZone('europe/bratislava');

    expect(result).toBe('Europe/Bratislava');
  });

  it.each([
    ['an unknown zone', 'Not/A_Time_Zone'],
    ['a UTC offset', '+02:00'],
    ['a padded zone', ' Europe/Bratislava'],
    ['an empty string', ''],
  ])('given %s, when a time zone is found from it, then it is undefined', (_name, value) => {
    const result = findTimeZone(value);

    expect(result).toBeUndefined();
  });

  it('given a UTC offset, when it is resolved as a time zone, then it throws', () => {
    expect(() => resolveTimeZone('+02:00')).toThrow();
  });
});
