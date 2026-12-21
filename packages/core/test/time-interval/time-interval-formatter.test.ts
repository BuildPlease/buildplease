import { TimeIntervalFormatterImpl } from '@internal/neutral/time-interval/time-interval-formatter';
import { TimeInterval } from '@neutral/time-interval/time-interval';
import { beforeEach, describe, expect, it } from 'vitest';

describe('TimeIntervalFormatter', () => {
  let sut: TimeIntervalFormatterImpl;

  beforeEach(() => {
    sut = new TimeIntervalFormatterImpl();
  });

  it.each([
    ['45s', '45 seconds'],
    ['5m', '5 minutes'],
    ['2h', '2 hours'],
    ['3d', '3 days'],
    ['14d', '2 weeks'],
  ])('when %s is formatted, then it uses the largest suitable unit: %s', (value, expected) => {
    const interval = new TimeInterval(value);

    const result = sut.format(interval, { locale: 'en-US' });

    expect(result).toBe(expected);
  });

  it('given a locale, when an interval is formatted, then it uses that locale', () => {
    const interval = new TimeInterval('2h');
    const englishText = sut.format(interval, { locale: 'en-US' });

    const result = sut.format(interval, { locale: 'sk-SK' });

    expect(result).not.toBe(englishText);
  });

  it('given a negative interval, when it is formatted, then it picks the unit by size and keeps the sign', () => {
    const interval = new TimeInterval('-90s');

    const result = sut.format(interval, { locale: 'en-US' });

    expect(result).toBe('-1.5 minutes');
  });
});
