import { TimeInterval } from '@neutral/time-interval/time-interval';
import { describe, expect, it } from 'vitest';

describe('TimeInterval', () => {
  it('given a number, when an interval is created, then it counts milliseconds', () => {
    const result = new TimeInterval(90_000);

    expect(result.milliseconds).toBe(90_000);
    expect(result.seconds).toBe(90);
    expect(result.minutes).toBe(1);
  });

  it('given a compact string, when an interval is created, then it returns every unit', () => {
    const result = new TimeInterval('1w');

    expect(result.toObject()).toEqual({
      milliseconds: 604_800_000,
      seconds: 604_800,
      minutes: 10_080,
      hours: 168,
      days: 7,
      weeks: 1,
    });
  });

  it('given a negative string, when an interval is created, then its units are truncated toward zero', () => {
    const result = new TimeInterval('-90s');

    expect(result.seconds).toBe(-90);
    expect(result.minutes).toBe(-1);
    expect(result.hours).toBe(0);
  });

  it.each([
    ['no value', undefined],
    ['an empty string', ''],
    ['an invalid string', 'invalid'],
    ['NaN', Number.NaN],
  ])('given %s, when an interval is created, then it throws', (_name, value) => {
    expect(() => new TimeInterval(value)).toThrow();
  });
});
