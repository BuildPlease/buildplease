import { afterEach, describe, expect, it } from 'vitest';

import { CoreL10nResource, defineL10n, defineL10nResource } from '#l10n';

describe('l10n', () => {
  afterEach(() => {
    Reflect.deleteProperty(Object.prototype, 'before');
    Reflect.deleteProperty(Object.prototype, 'after');
  });

  it('when resources are defined as L10n, then their keys become typed properties', () => {
    const resource = CoreL10nResource.extend({ resources: { sk: { app: { account: { title: 'Účet' } } } } });

    const result = defineL10n(resource);

    expect(result.App.Account.Title).toBe('app.account.title');
  });

  it('given resources with a __proto__ key, when they are extended, then the keys merge as own data and no prototype changes', () => {
    const sut = defineL10nResource({ resources: { en: { ['__proto__']: { before: 'First' } } } });

    const result = sut.extend({ resources: { en: { ['__proto__']: { after: 'Second' } } } });

    expect(Object.getPrototypeOf(result.resources.en)).toBe(Object.prototype);
    expect(Object.hasOwn(result.resources.en, '__proto__')).toBe(true);
    expect(result.resources.en['__proto__']).toEqual({ before: 'First', after: 'Second' });
    expect(Object.hasOwn(Object.prototype, 'before')).toBe(false);
    expect(Object.hasOwn(Object.prototype, 'after')).toBe(false);
    expect(sut.resources.en['__proto__']).toEqual({ before: 'First' });
  });

  it('given a __proto__ key that one locale lacks, when L10n is defined, then it does not read an inherited value', () => {
    const resource = defineL10nResource({ resources: { en: { ['__proto__']: 'Text' }, sk: {} } });

    const result = defineL10n(resource);

    expect(result.Proto).toBe('__proto__');
  });

  it('given keys that collapse to the same property, when L10n is defined, then it throws', () => {
    const resource = defineL10nResource({ resources: { xx: { duplicate_key: 'First', 'duplicate-key': 'Second' } } });

    expect(() => defineL10n(resource)).toThrow();
  });
});
