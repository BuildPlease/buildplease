import { filterObject, isEmptyObject, isNonEmptyObject, isPlainObject, isRecord } from '@neutral/utils/object-utils';
import { describe, expect, it } from 'vitest';

class Value {}

describe('object utils', () => {
  it('given nullish and empty nested values, when the object is filtered, then only filled values stay', () => {
    const input = {
      name: 'Project',
      empty: '',
      missing: undefined,
      nested: {
        value: 'ok',
        emptyArray: [],
        emptyObject: {},
      },
    };

    const result = filterObject(input, { filterEmptyArray: true, filterEmptyObject: true, filterEmptyString: true });

    expect(result).toEqual({ name: 'Project', nested: { value: 'ok' } });
  });

  it('given dates, maps, class instances and objects without a prototype, when empty objects are filtered, then only the empty bare object goes', () => {
    class Marker {}
    const date = new Date(0);
    const map = new Map();
    const marker = new Marker();
    const bare = Object.assign(Object.create(null) as Record<string, unknown>, { value: 'ok' });
    const emptyBare = Object.create(null) as Record<string, unknown>;

    const result = filterObject(
      { date: date, map: map, marker: marker, bare: bare, emptyBare: emptyBare },
      { filterEmptyObject: true },
    );

    expect(result).toEqual({ date: date, map: map, marker: marker, bare: { value: 'ok' } });
    expect(result.date).toBe(date);
    expect(result.marker).toBe(marker);
  });

  it('given a __proto__ own property, when the object is filtered, then it stays an own property and the prototype is unchanged', () => {
    const input = { ['__proto__']: { keep: 'value', remove: null } };

    const result = filterObject(input);

    expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    expect(Object.hasOwn(result, '__proto__')).toBe(true);
    expect(result['__proto__']).toEqual({ keep: 'value' });
  });

  it.each<[string, string, boolean, (value: object) => boolean, object]>([
    ['isEmptyObject', 'an empty object', true, isEmptyObject, {}],
    ['isEmptyObject', 'an object with a key', false, isEmptyObject, { id: '1' }],
    ['isNonEmptyObject', 'an object with a key', true, isNonEmptyObject, { id: '1' }],
    ['isNonEmptyObject', 'an empty object', false, isNonEmptyObject, {}],
    ['isPlainObject', 'an object without a prototype', true, isPlainObject, Object.create(null) as object],
    ['isPlainObject', 'a class instance', false, isPlainObject, new Value()],
    ['isRecord', 'a class instance', true, isRecord, new Value()],
    ['isRecord', 'an array', false, isRecord, []],
  ])('when %s checks %s, then it returns %s', (_name, _valueName, expected, guard, value) => {
    const result = guard(value);

    expect(result).toBe(expected);
  });
});
