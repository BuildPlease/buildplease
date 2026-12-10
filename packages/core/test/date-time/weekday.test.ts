import { resolveWeekday, Weekday, Weekdays } from '@neutral/date-time/weekday';
import { describe, expect, it } from 'vitest';

describe('Weekday', () => {
  it('lists ISO weekdays from Monday to Sunday', () => {
    expect(Weekdays).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(resolveWeekday(7)).toBe(Weekday.Sunday);
  });

  it('rejects numbers outside the ISO range', () => {
    expect(() => resolveWeekday(0)).toThrow('Invalid ISO weekday: 0');
    expect(() => resolveWeekday(1.5)).toThrow('Invalid ISO weekday: 1.5');
  });
});
