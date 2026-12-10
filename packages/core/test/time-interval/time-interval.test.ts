import { TimeInterval } from '@neutral/time-interval/time-interval';
import { describe, expect, it } from 'vitest';

import { makeInterval } from '#test/fixtures/time-interval';

describe('TimeInterval', () => {
  it('parses compact string intervals', () => {
    const interval = makeInterval('5m');

    expect(interval.milliseconds).toBe(300_000);
    expect(interval.seconds).toBe(300);
    expect(interval.minutes).toBe(5);
  });

  it('uses numeric input as milliseconds', () => {
    const interval = makeInterval(90_000);

    expect(interval.milliseconds).toBe(90_000);
    expect(interval.seconds).toBe(90);
    expect(interval.minutes).toBe(1);
  });

  it('returns all units as an object', () => {
    const interval = makeInterval('1w');

    expect(interval.toObject()).toEqual({
      milliseconds: 604_800_000,
      seconds: 604_800,
      minutes: 10_080,
      hours: 168,
      days: 7,
      weeks: 1,
    });
  });

  it('truncates negative intervals toward zero', () => {
    const interval = makeInterval('-90s');

    expect(interval.seconds).toBe(-90);
    expect(interval.minutes).toBe(-1);
    expect(interval.hours).toBe(0);
  });

  it('throws for empty, invalid or non-finite intervals', () => {
    expect(() => new TimeInterval(undefined)).toThrow('Invalid interval format: undefined');
    expect(() => new TimeInterval(null)).toThrow('Invalid interval format: null');
    expect(() => new TimeInterval('')).toThrow('Invalid interval format: ');
    expect(() => new TimeInterval('invalid')).toThrow('Invalid interval format: invalid');
    expect(() => new TimeInterval(Number.NaN)).toThrow('Invalid interval format: NaN');
    expect(() => new TimeInterval(Number.POSITIVE_INFINITY)).toThrow('Invalid interval format: Infinity');
  });
});
