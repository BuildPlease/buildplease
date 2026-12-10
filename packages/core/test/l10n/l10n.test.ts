import { describe, expect, it } from 'vitest';

import { CoreL10nResource, defineL10n, defineL10nResource } from '#l10n';

describe('l10n', () => {
  it('composes resources into typed localization keys', () => {
    const resource = CoreL10nResource.extend({
      resources: {
        sk: {
          app: {
            account: {
              title: 'Účet',
            },
          },
        },
      },
    });

    const l10n = defineL10n(resource);

    expect(l10n.App.Account.Title).toBe('app.account.title');
  });

  it('merges own resource keys without changing any prototype', () => {
    const resource = defineL10nResource({
      resources: { en: { ['__proto__']: { before: 'First' } } },
    });

    try {
      const extended = resource.extend({
        resources: { en: { ['__proto__']: { after: 'Second' } } },
      });

      expect(Object.getPrototypeOf(extended.resources.en)).toBe(Object.prototype);
      expect(Object.hasOwn(extended.resources.en, '__proto__')).toBe(true);
      expect(extended.resources.en['__proto__']).toEqual({ before: 'First', after: 'Second' });
      expect(Object.hasOwn(Object.prototype, 'before')).toBe(false);
      expect(Object.hasOwn(Object.prototype, 'after')).toBe(false);
      expect(resource.resources.en['__proto__']).toEqual({ before: 'First' });
    } finally {
      Reflect.deleteProperty(Object.prototype, 'before');
      Reflect.deleteProperty(Object.prototype, 'after');
    }
  });

  it('does not use inherited values from locales missing a key', () => {
    const resource = defineL10nResource({
      resources: { en: { ['__proto__']: 'Text' }, sk: {} },
    });

    expect(defineL10n(resource).Proto).toBe('__proto__');
  });

  it('rejects resource keys that collapse to the same typed property', () => {
    const resource = defineL10nResource({
      resources: {
        xx: {
          duplicate_key: 'First',
          'duplicate-key': 'Second',
        },
      },
    });

    expect(() => defineL10n(resource)).toThrow('Duplicate L10n key property: DuplicateKey');
  });
});
