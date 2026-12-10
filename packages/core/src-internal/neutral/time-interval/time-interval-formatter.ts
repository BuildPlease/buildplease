import {
  MILLISECONDS_PER_DAY,
  MILLISECONDS_PER_HOUR,
  MILLISECONDS_PER_MINUTE,
  MILLISECONDS_PER_SECOND,
  MILLISECONDS_PER_WEEK,
} from '@internal/neutral/time-interval/milliseconds';
import type { TimeInterval } from '@neutral/time-interval/time-interval';
import type { TimeIntervalFormatOptions, TimeIntervalFormatter } from '@neutral/time-interval/time-interval-formatter';
import { injectable } from 'inversify';

@injectable()
export class TimeIntervalFormatterImpl implements TimeIntervalFormatter {
  public format(value: TimeInterval, options?: TimeIntervalFormatOptions): string {
    const { locale, ...formatOptions } = options ?? {};
    const milliseconds = value.milliseconds;
    const absoluteMilliseconds = Math.abs(milliseconds);

    let divisor = MILLISECONDS_PER_SECOND;
    let unit: Intl.NumberFormatOptions['unit'] = 'second';

    if (absoluteMilliseconds >= MILLISECONDS_PER_WEEK) {
      divisor = MILLISECONDS_PER_WEEK;
      unit = 'week';
    } else if (absoluteMilliseconds >= MILLISECONDS_PER_DAY) {
      divisor = MILLISECONDS_PER_DAY;
      unit = 'day';
    } else if (absoluteMilliseconds >= MILLISECONDS_PER_HOUR) {
      divisor = MILLISECONDS_PER_HOUR;
      unit = 'hour';
    } else if (absoluteMilliseconds >= MILLISECONDS_PER_MINUTE) {
      divisor = MILLISECONDS_PER_MINUTE;
      unit = 'minute';
    }

    return new Intl.NumberFormat(locale, {
      unitDisplay: 'long',
      ...formatOptions,
      style: 'unit',
      unit: unit,
    }).format(milliseconds / divisor);
  }
}
