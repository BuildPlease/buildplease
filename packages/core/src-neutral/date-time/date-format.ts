export enum DateFormat {
  /** ISO date only (yyyy-MM-dd), e.g. "2025-06-05". */
  ISO_DATE = 'yyyy-MM-dd',

  /** ISO date + time with UTC offset, e.g. "2025-06-05T13:24:00Z". */
  ISO_DATETIME = "yyyy-MM-dd'T'HH:mm:ssXXX",

  /** Month/day/year, e.g. "06/05/2025". */
  MM_DD_YYYY = 'MM/dd/yyyy',

  /** Full month name + day + year, e.g. "June 5, 2025". */
  FULL_MONTH_DAY_YEAR = 'MMMM d, yyyy',

  /** Abbreviated month + day + year, e.g. "Jun 5, 2025". */
  ABBR_MONTH_DAY_YEAR = 'MMM d, yyyy',

  /** RFC-3339 with milliseconds, e.g. "2025-06-05T13:24:00.000Z". */
  RFC_3339 = "yyyy-MM-dd'T'HH:mm:ss.SSSXXX",

  /** RSS date without the weekday, e.g. "05 Jun 2025 13:24:00 +0000". */
  ALT_RSS = 'dd MMM yyyy HH:mm:ss xx',

  /** RSS date, e.g. "Thu, 05 Jun 2025 13:24:00 +0000". */
  RSS = 'EEE, dd MMM yyyy HH:mm:ss xx',

  /** HTTP header date, e.g. "Thu, 05 Jun 2025 13:24:00 GMT". */
  HTTP_HEADER = "EEE, dd MMM yyyy HH:mm:ss 'GMT'",

  /** Standard date-time, e.g. "Thu Jun 05 13:24:00 +0000 2025". */
  STANDARD = 'EEE MMM dd HH:mm:ss xx yyyy',

  /** Extended date-time, e.g. "Thu 05-Jun-2025 AD 13:24:00.000 UTC". */
  EXTENDED = "eee dd-MMM-yyyy GG HH:mm:ss.SSS 'UTC'",
}
