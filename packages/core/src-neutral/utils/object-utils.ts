export interface ObjectFilterOptions {
  filterNull?: boolean;
  filterUndefined?: boolean;
  filterEmptyString?: boolean;
  filterEmptyObject?: boolean;
  filterEmptyArray?: boolean;
}

/**
 * Recursively filters properties from an object based on the provided options.
 *
 * @template T - The type of the object to filter.
 * @param {T} obj - The object to filter.
 * @param {ObjectFilterOptions} [options={}] - Options that determine which properties to filter out.
 * @param {boolean} [options.filterNull=true] - If true, properties with null values will be filtered out.
 * @param {boolean} [options.filterUndefined=true] - If true, properties with undefined values will be filtered out.
 * @param {boolean} [options.filterEmptyString=false] - If true, properties with empty string values will be filtered out.
 * @param {boolean} [options.filterEmptyObject=false] - If true, properties with empty object values will be filtered out.
 * @param {boolean} [options.filterEmptyArray=false] - If true, properties with empty array values will be filtered out.
 * @returns {Partial<T>} - A new object with the filtered properties.
 */
export function filterObject<T extends object | null | undefined>(
  obj: T,
  options: ObjectFilterOptions = {},
): Partial<T> {
  if (obj === null || obj === undefined) {
    return {} as Partial<T>;
  }

  const filters = resolveFilterOptions(options);
  const entries: [string, unknown][] = [];

  for (const [key, value] of Object.entries(obj)) {
    const filtered = isPlainObject(value) ? filterObject(value, options) : value;

    if (!isFilteredOut(filtered, filters)) entries.push([key, filtered]);
  }

  return Object.fromEntries(entries) as Partial<T>;
}

/**
 * Checks if a value is an object.
 *
 * @param {unknown} value - The value to check.
 * @returns {value is object} - True if the value is an object, false otherwise.
 */
export function isObject(value: unknown): value is object {
  return value !== null && typeof value === 'object';
}

/**
 * Checks if a value is a plain object without keys.
 *
 * @param {T | null | undefined} value - The value to check.
 * @returns {value is T} - True if the value is a plain object without keys, false otherwise.
 */
export function isEmptyObject<T extends object>(value: T | null | undefined): value is T {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Checks if a value is a non-empty object, ensuring it is not null, undefined, or empty.
 * This acts as a type guard.
 *
 * @param {T | null | undefined} value - The value to check.
 * @returns {value is T} - True if the value is a non-empty object, false otherwise.
 */
export function isNonEmptyObject<T extends object>(value: T | null | undefined): value is T {
  return isObject(value) && Object.keys(value).length > 0;
}

/**
 * Checks if a value is a plain object: an object literal or an object without a prototype, not a class instance or built-in object.
 *
 * @param {unknown} value - The value to check.
 * @returns {value is Record<string, unknown>} - True if the value is a plain object, false otherwise.
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!isObject(value)) return false;

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

/**
 * Checks if a value is an object that is not an array.
 *
 * @param {unknown} value - The value to check.
 * @returns {value is Record<string, unknown>} - True if the value is a non-array object, false otherwise.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return isObject(value) && !Array.isArray(value);
}

// MARK: - Private

function resolveFilterOptions(options: ObjectFilterOptions): Required<ObjectFilterOptions> {
  return {
    filterNull: options.filterNull ?? true,
    filterUndefined: options.filterUndefined ?? true,
    filterEmptyString: options.filterEmptyString ?? false,
    filterEmptyObject: options.filterEmptyObject ?? false,
    filterEmptyArray: options.filterEmptyArray ?? false,
  };
}

function isFilteredOut(value: unknown, filters: Required<ObjectFilterOptions>): boolean {
  if (filters.filterNull && value === null) return true;
  if (filters.filterUndefined && value === undefined) return true;
  if (filters.filterEmptyString && value === '') return true;
  if (filters.filterEmptyObject && isObject(value) && isEmptyObject(value)) return true;
  if (filters.filterEmptyArray && Array.isArray(value) && value.length === 0) return true;

  return false;
}
