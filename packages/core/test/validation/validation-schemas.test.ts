import { DateTime } from '@neutral/date-time/date-time';
import { LocalDate } from '@neutral/date-time/local-date';
import { LocalTime } from '@neutral/date-time/local-time';
import { ObjectId } from '@neutral/object-id/object-id';
import { ValidationSchemas } from '@neutral/validation';
import { describe, expect, it } from 'vitest';

describe('ValidationSchemas', () => {
  it.each([
    ['a UUID', 'the UUID', '550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000'],
    ['another string', 'nothing', 'not-a-uuid', undefined],
  ])('given %s, when it is parsed as a UUID, then it returns %s', (_name, _outcome, value, expected) => {
    const result = ValidationSchemas.UUID.safeParse(value);

    expect(result.data).toStrictEqual(expected);
  });

  it.each([
    ['an ISO date-time', 'a DateTime', '2026-07-28T12:34:56.000Z', new DateTime('2026-07-28T12:34:56.000Z')],
    ['an invalid string', 'nothing', 'invalid', undefined],
  ])('given %s, when it is parsed as a DateTime, then it returns %s', (_name, _outcome, value, expected) => {
    const result = ValidationSchemas.DateTime.safeParse(value);

    expect(result.data).toStrictEqual(expected);
  });

  it.each([
    ['a padded identifier', 'a trimmed ObjectId', '  example-id  ', new ObjectId('example-id')],
    ['a blank identifier', 'nothing', '   ', undefined],
  ])('given %s, when it is parsed as an ObjectId, then it returns %s', (_name, _outcome, value, expected) => {
    const result = ValidationSchemas.ObjectId.safeParse(value);

    expect(result.data).toStrictEqual(expected);
  });

  it.each([
    ['an ISO date', 'a LocalDate', '2026-12-08', LocalDate.fromIso('2026-12-08')],
    ['a date that does not exist', 'nothing', '2026-02-29', undefined],
  ])('given %s, when it is parsed as a LocalDate, then it returns %s', (_name, _outcome, value, expected) => {
    const result = ValidationSchemas.LocalDate.safeParse(value);

    expect(result.data).toStrictEqual(expected);
  });

  it.each([
    ['an ISO time', 'a LocalTime', '23:59', LocalTime.fromIso('23:59')],
    ['a time with seconds', 'nothing', '12:00:00', undefined],
  ])('given %s, when it is parsed as a LocalTime, then it returns %s', (_name, _outcome, value, expected) => {
    const result = ValidationSchemas.LocalTime.safeParse(value);

    expect(result.data).toStrictEqual(expected);
  });

  it('given a lowercase IANA time zone, when it is parsed, then it returns the canonical letter case', () => {
    const result = ValidationSchemas.TimeZone.parse('europe/bratislava');

    expect(result).toBe('Europe/Bratislava');
  });

  it('given a UTC offset, when it is parsed as a time zone, then the issue names the time_zone format', () => {
    const result = ValidationSchemas.TimeZone.safeParse('+02:00');

    expect(result.error?.issues[0]).toMatchObject({ format: 'time_zone' });
  });

  it.each([
    ['an ISO weekday', 'the weekday', 7, 7],
    ['a number outside the ISO range', 'nothing', 0, undefined],
  ])('given %s, when it is parsed as a Weekday, then it returns %s', (_name, _outcome, value, expected) => {
    const result = ValidationSchemas.Weekday.safeParse(value);

    expect(result.data).toStrictEqual(expected);
  });
});
