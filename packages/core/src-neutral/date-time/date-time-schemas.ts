import { DateTime } from '@neutral/date-time/date-time';
import { LocalDate } from '@neutral/date-time/local-date';
import { LocalTime } from '@neutral/date-time/local-time';
import { findTimeZone, resolveTimeZone } from '@neutral/date-time/time-zone';
import { Weekdays } from '@neutral/date-time/weekday';
import { z } from 'zod';

export const DateTimeSchema = z.iso.datetime().transform((value) => new DateTime(value));
export const LocalDateSchema = z
  .stringFormat('date', (value) => LocalDate.findFromIso(value) !== undefined)
  .transform((value) => LocalDate.fromIso(value));
export const LocalTimeSchema = z
  .stringFormat('time', (value) => LocalTime.findFromIso(value) !== undefined)
  .transform((value) => LocalTime.fromIso(value));
export const TimeZoneSchema = z
  .stringFormat('time_zone', (value) => findTimeZone(value) !== undefined)
  .transform((value) => resolveTimeZone(value));
export const WeekdaySchema = z.literal(Weekdays);

export type DateTimeDTO = z.input<typeof DateTimeSchema>;
export type LocalDateDTO = z.input<typeof LocalDateSchema>;
export type LocalTimeDTO = z.input<typeof LocalTimeSchema>;
export type TimeZoneDTO = z.input<typeof TimeZoneSchema>;
export type WeekdayDTO = z.input<typeof WeekdaySchema>;
