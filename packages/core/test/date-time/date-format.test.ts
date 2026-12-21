import { DateFormat } from '@neutral/date-time/date-format';
import { DateTime } from '@neutral/date-time/date-time';
import { describe, expect, it } from 'vitest';

describe('DateFormat', () => {
  it.each([
    ['RFC_3339', DateFormat.RFC_3339, '2025-06-05T13:24:00.000Z'],
    ['RSS', DateFormat.RSS, 'Thu, 05 Jun 2025 13:24:00 +0000'],
    ['ALT_RSS', DateFormat.ALT_RSS, '05 Jun 2025 13:24:00 +0000'],
    ['HTTP_HEADER', DateFormat.HTTP_HEADER, 'Thu, 05 Jun 2025 13:24:00 GMT'],
    ['STANDARD', DateFormat.STANDARD, 'Thu Jun 05 13:24:00 +0000 2025'],
    ['EXTENDED', DateFormat.EXTENDED, 'Thu 05-Jun-2025 AD 13:24:00.000 UTC'],
  ])('when a DateTime is formatted as %s, then it returns the documented example', (_name, pattern, expected) => {
    const sut = new DateTime('2025-06-05T13:24:00Z');

    const result = sut.format(pattern);

    expect(result).toBe(expected);
  });
});
