import { DateFormat } from '@neutral/date-time/date-format';
import { DateTime } from '@neutral/date-time/date-time';
import { describe, expect, it } from 'vitest';

describe('DateFormat', () => {
  it('formats the technical patterns in UTC', () => {
    const value = new DateTime('2025-06-05T15:24:00+02:00');

    expect(value.format(DateFormat.RFC_3339)).toBe('2025-06-05T13:24:00.000Z');
    expect(value.format(DateFormat.RSS)).toBe('Thu, 05 Jun 2025 13:24:00 +0000');
    expect(value.format(DateFormat.ALT_RSS)).toBe('05 Jun 2025 13:24:00 +0000');
    expect(value.format(DateFormat.HTTP_HEADER)).toBe('Thu, 05 Jun 2025 13:24:00 GMT');
    expect(value.format(DateFormat.STANDARD)).toBe('Thu Jun 05 13:24:00 +0000 2025');
    expect(value.format(DateFormat.EXTENDED)).toBe('Thu 05-Jun-2025 AD 13:24:00.000 UTC');
  });
});
