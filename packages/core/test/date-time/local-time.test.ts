import { LocalTime } from '@neutral/date-time/local-time';
import { describe, expect, it } from 'vitest';

describe('LocalTime', () => {
  it('when an ISO time is read, then it has its fields and writes the same ISO form', () => {
    const result = LocalTime.fromIso('07:05');

    expect([result.hour, result.minute, result.minuteOfDay]).toEqual([7, 5, 425]);
    expect(result.toISOString()).toBe('07:05');
    expect(JSON.stringify({ value: result })).toBe('{"value":"07:05"}');
  });

  it.each([
    ['an hour that does not exist', '24:00'],
    ['a minute that does not exist', '12:60'],
    ['seconds', '12:00:00'],
  ])('given %s, when a time is found from it, then it is undefined', (_name, value) => {
    const result = LocalTime.findFromIso(value);

    expect(result).toBeUndefined();
  });

  it('given a time that does not exist, when it is read from ISO, then it throws', () => {
    expect(() => LocalTime.fromIso('24:00')).toThrow();
  });

  it('when two times are compared, then the earlier is before, the later is after and the same time is equal', () => {
    const sut = LocalTime.fromIso('08:00');
    const later = LocalTime.fromIso('17:30');

    const result = {
      before: sut.isBefore(later),
      after: later.isAfter(sut),
      equal: sut.isEqualTo(LocalTime.fromIso('08:00')),
    };

    expect(result).toEqual({ before: true, after: true, equal: true });
  });
});
