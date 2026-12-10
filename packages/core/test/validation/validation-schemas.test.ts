import { DateTime } from '@neutral/date-time/date-time';
import { LocalDate } from '@neutral/date-time/local-date';
import { LocalTime } from '@neutral/date-time/local-time';
import { ObjectId } from '@neutral/object-id/object-id';
import { ValidationSchemas } from '@neutral/validation';
import { describe, expect, it } from 'vitest';

describe('ValidationSchemas', () => {
  describe('UUID', () => {
    it('accepts UUID values', () => {
      const result = ValidationSchemas.UUID.parse('550e8400-e29b-41d4-a716-446655440000');

      expect(result).toBe('550e8400-e29b-41d4-a716-446655440000');
    });

    it('rejects non-UUID values', () => {
      expect(() => ValidationSchemas.UUID.parse('not-a-uuid')).toThrow();
    });
  });

  describe('DateTime', () => {
    it('converts ISO date-time strings to DateTime', () => {
      const result = ValidationSchemas.DateTime.parse('2026-07-28T12:34:56.000Z');

      expect(result).toBeInstanceOf(DateTime);
      expect(result.getTime()).toBe(new Date('2026-07-28T12:34:56.000Z').getTime());
    });

    it('rejects invalid date-time strings before constructing DateTime', () => {
      expect(() => ValidationSchemas.DateTime.parse('invalid')).toThrow();
    });
  });

  describe('ObjectId', () => {
    it('converts non-empty strings to ObjectId', () => {
      const result = ValidationSchemas.ObjectId.parse('  example-id  ');

      expect(result).toBeInstanceOf(ObjectId);
      expect(result.value).toBe('example-id');
    });

    it('rejects empty identifiers', () => {
      expect(() => ValidationSchemas.ObjectId.parse('   ')).toThrow();
    });
  });

  describe('LocalDate and LocalTime', () => {
    it('converts ISO calendar values', () => {
      expect(ValidationSchemas.LocalDate.parse('2026-12-08')).toBeInstanceOf(LocalDate);
      expect(ValidationSchemas.LocalTime.parse('23:59')).toBeInstanceOf(LocalTime);
    });

    it('rejects values that do not exist or carry more precision', () => {
      expect(ValidationSchemas.LocalDate.safeParse('2026-02-29').success).toBe(false);
      expect(ValidationSchemas.LocalDate.safeParse('0000-01-01').success).toBe(false);
      expect(ValidationSchemas.LocalTime.safeParse('24:00').success).toBe(false);
      expect(ValidationSchemas.LocalTime.safeParse('12:00:00').success).toBe(false);
    });
  });

  describe('TimeZone and Weekday', () => {
    it('accepts IANA zones and ISO weekdays only', () => {
      expect(ValidationSchemas.TimeZone.parse('europe/bratislava')).toBe('Europe/Bratislava');
      expect(ValidationSchemas.TimeZone.safeParse('+02:00').error?.issues[0]).toMatchObject({
        code: 'invalid_format',
        format: 'time_zone',
      });
      expect(ValidationSchemas.Weekday.parse(7)).toBe(7);
      expect(ValidationSchemas.Weekday.safeParse(0).success).toBe(false);
    });
  });
});
