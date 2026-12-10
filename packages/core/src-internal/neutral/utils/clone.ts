import { isPlainObject } from '@neutral/utils/object-utils';

export function clone(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => clone(item));
  if (isPlainObject(value)) return cloneObject(value);

  return value;
}

function cloneObject(value: Readonly<Record<string, unknown>>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
}
