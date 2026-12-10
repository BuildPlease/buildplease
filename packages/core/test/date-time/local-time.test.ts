import { LocalTime } from '@neutral/date-time/local-time';
import { describe, expect, it } from 'vitest';

describe('LocalTime', () => {
  it('reads and writes the ISO form at minute precision', () => {
    const value = LocalTime.fromIso('07:05');

    expect([value.hour, value.minute, value.minuteOfDay]).toEqual([7, 5, 425]);
    expect(value.toISOString()).toBe('07:05');
    expect(JSON.stringify({ value: value })).toBe('{"value":"07:05"}');
  });

  it('rejects times that do not exist or carry seconds', () => {
    expect(() => LocalTime.fromIso('24:00')).toThrow('Invalid local time: 24:00');
    expect(() => LocalTime.fromIso('12:00:00')).toThrow('Invalid local time: 12:00:00');
    expect(LocalTime.findFromIso('12:60')).toBeUndefined();
  });

  it('compares times of day', () => {
    const opening = LocalTime.fromIso('08:00');
    const closing = LocalTime.fromIso('17:30');

    expect(opening.isBefore(closing)).toBe(true);
    expect(closing.isAfter(opening)).toBe(true);
    expect(opening.isEqualTo(LocalTime.fromIso('08:00'))).toBe(true);
  });
});
