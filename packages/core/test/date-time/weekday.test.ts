import { resolveWeekday } from '@neutral/date-time/weekday';
import { describe, expect, it } from 'vitest';

describe('Weekday', () => {
  it.each([0, 1.5])('given %s, when it is resolved as a weekday, then it throws', (value) => {
    expect(() => resolveWeekday(value)).toThrow();
  });
});
