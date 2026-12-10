import { filterObject, isEmptyObject, isNonEmptyObject, isPlainObject, isRecord } from '@neutral/utils/object-utils';
import { describe, expect, it } from 'vitest';

describe('object utils', () => {
  it('filters nullish and empty nested values', () => {
    const value = filterObject(
      {
        name: 'Project',
        empty: '',
        missing: undefined,
        nested: {
          value: 'ok',
          emptyArray: [],
          emptyObject: {},
        },
      },
      {
        filterEmptyArray: true,
        filterEmptyObject: true,
        filterEmptyString: true,
      },
    );

    expect(value).toEqual({
      name: 'Project',
      nested: {
        value: 'ok',
      },
    });
  });

  it('keeps dates, maps and class instances and filters objects without a prototype', () => {
    class Marker {}

    const date = new Date(0);
    const map = new Map();
    const marker = new Marker();
    const bare = Object.assign(Object.create(null) as Record<string, unknown>, { value: 'ok' });
    const emptyBare = Object.create(null) as Record<string, unknown>;

    const value = filterObject(
      { date: date, map: map, marker: marker, bare: bare, emptyBare: emptyBare },
      { filterEmptyObject: true },
    );

    expect(value).toEqual({ date: date, map: map, marker: marker, bare: { value: 'ok' } });
    expect(value.date).toBe(date);
    expect(value.marker).toBe(marker);
  });

  it('preserves a prototype-named own property without changing the result prototype', () => {
    const value = filterObject({ ['__proto__']: { keep: 'value', remove: null } });

    expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
    expect(Object.hasOwn(value, '__proto__')).toBe(true);
    expect(value['__proto__']).toEqual({ keep: 'value' });
  });

  it('detects empty, non-empty, and plain objects', () => {
    class Value {}

    expect(isEmptyObject({})).toBe(true);
    expect(isNonEmptyObject({ id: '1' })).toBe(true);
    expect(isPlainObject({ id: '1' })).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);
    expect(isPlainObject(new Value())).toBe(false);
    expect(isRecord(new Value())).toBe(true);
    expect(isRecord([])).toBe(false);
  });
});
