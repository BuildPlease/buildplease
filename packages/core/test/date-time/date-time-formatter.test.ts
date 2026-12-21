import { DateTimeFormatterImpl } from '@internal/neutral/date-time/date-time-formatter';
import { DateTime } from '@neutral/date-time/date-time';
import { ZonedDateTime } from '@neutral/date-time/zoned-date-time';
import { beforeEach, describe, expect, it } from 'vitest';

describe('DateTimeFormatter', () => {
  let sut: DateTimeFormatterImpl;

  beforeEach(() => {
    sut = new DateTimeFormatterImpl();
  });

  it('given a DateTime, when it is formatted, then it shows the UTC time', () => {
    const value = new DateTime('2026-07-15T16:00:00Z');

    const result = sut.format(value, { locale: 'en-GB', hour: '2-digit', minute: '2-digit', hour12: false });

    expect(result).toBe('16:00');
  });

  it('given a ZonedDateTime, when it is formatted, then it shows the time in its time zone', () => {
    const value = ZonedDateTime.fromUtc(new DateTime('2026-07-15T16:00:00Z'), 'Europe/Bratislava');

    const result = sut.format(value, { locale: 'en-GB', hour: '2-digit', minute: '2-digit', hour12: false });

    expect(result).toBe('18:00');
  });

  it('given only a locale, when a DateTime is formatted, then it uses a medium date and a short time', () => {
    const value = new DateTime('2026-09-09T16:00:00Z');
    const expected = new Intl.DateTimeFormat('sk-SK', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(value.toDate());

    const result = sut.format(value, { locale: 'sk-SK' });

    expect(result).toBe(expected);
  });
});
