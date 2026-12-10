const WORD_SEPARATOR_PATTERN = /[^a-zA-Z0-9]+/u;

/**
 * Checks if the value is a string and non-empty after trimming.
 *
 * @param value The value to check.
 * @returns True if value is a non-empty string.
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Checks if the value is null, undefined, or an empty string after trimming.
 *
 * @param value The value to check.
 * @returns True if value is null, undefined, or empty string.
 */
export function isNullOrEmpty(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === 'string' && value.trim().length === 0);
}

/**
 * Transforms an empty string or undefined to `null`. Otherwise, returns the string as is.
 */
export function emptyOrUndefinedStringToNull(value: string | undefined): string | null {
  if (value === undefined || value === '') return null;

  return value;
}

/**
 * Capitalizes the first character of a string.
 */
export function capitalized(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Joins the alphanumeric words of a string in PascalCase.
 *
 * @param value The value to convert, such as `email_code-sent`.
 * @returns The PascalCase form, such as `EmailCodeSent`.
 */
export function toPascalCase(value: string): string {
  return value
    .split(WORD_SEPARATOR_PATTERN)
    .filter((word) => word !== '')
    .map((word) => capitalized(word))
    .join('');
}
