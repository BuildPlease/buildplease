import { LocalizableText } from '@neutral/l10n/localizable-text';
import { describe, expect, it } from 'vitest';

describe('LocalizableText', () => {
  it.each([
    ['an own value', 'Restaurant', 'en'],
    ['an empty value', null, 'sk'],
    ['an inherited property', null, 'constructor'],
  ])('given %s, when it is localized, then it returns %s', (_name, expected, language) => {
    const sut = new LocalizableText({ en: 'Restaurant', sk: '' });

    const result = sut.getLocalized(language);

    expect(result).toBe(expected);
  });

  it('given a text, when its input changes, then it keeps a frozen copy of the input', () => {
    const input = { en: 'Restaurant', sk: '' };
    const sut = new LocalizableText(input);

    input.en = 'Changed';

    expect(JSON.stringify(sut)).toBe('{"en":"Restaurant","sk":""}');
    expect(Object.isFrozen(sut.values)).toBe(true);
  });
});
