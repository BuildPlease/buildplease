/** IANA time-zone identifier, such as `Europe/Bratislava`. */
export type TimeZone = string;

const UTC_OFFSET_PATTERN = /^[+-]/u;

/**
 * @description Finds a time zone supported by the runtime.
 * @param value - IANA time-zone identifier in any letter case. UTC offsets such as `+02:00` carry no daylight-saving rules and are not time zones.
 * @returns The identifier in its canonical letter case, such as `Europe/Bratislava` for `europe/bratislava`, or `undefined` for an unsupported value.
 */
export function findTimeZone(value: string): TimeZone | undefined {
  if (typeof value !== 'string' || value.length === 0 || UTC_OFFSET_PATTERN.test(value)) return undefined;

  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

/**
 * @description Resolves a time zone supported by the runtime.
 * @param value - IANA time-zone identifier in any letter case.
 * @returns The identifier in its canonical letter case.
 * @throws {Error} If the runtime does not support the time zone.
 */
export function resolveTimeZone(value: string): TimeZone {
  const timeZone = findTimeZone(value);

  if (timeZone === undefined) {
    throw new Error(`Invalid IANA time zone: ${value}`);
  }

  return timeZone;
}
