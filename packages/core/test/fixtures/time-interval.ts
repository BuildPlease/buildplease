import { TimeInterval } from '@neutral/time-interval/time-interval';

export function makeInterval(value: string | number): TimeInterval {
  return new TimeInterval(value);
}
