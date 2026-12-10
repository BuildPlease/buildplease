import { LocalizableText } from '@neutral/l10n/localizable-text';
import { describe, expect, it } from 'vitest';

describe('LocalizableText', () => {
  it('reads its own values only and keeps a frozen copy', () => {
    const input = { en: 'Restaurant', sk: '' };
    const text = new LocalizableText(input);

    input.en = 'Changed';

    expect(text.getLocalized('en')).toBe('Restaurant');
    expect(text.getLocalized('sk')).toBeNull();
    expect(text.getLocalized('constructor')).toBeNull();
    expect(Object.isFrozen(text.values)).toBe(true);
    expect(JSON.stringify(text)).toBe('{"en":"Restaurant","sk":""}');
  });
});
