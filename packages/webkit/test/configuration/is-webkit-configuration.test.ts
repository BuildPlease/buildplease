import { isWebKitConfiguration } from '@internal/node/configuration/is-webkit-configuration';
import { describe, expect, it } from 'vitest';

describe('isWebKitConfiguration', () => {
  it.each([
    [
      'a field that is not a source',
      { environments: {}, public: { apiUrl: { source: 'env', name: 'WEBKIT_API_URL' } } },
    ],
    ['a field that is not a plain object', { environments: {}, public: { apiUrl: new Date() } }],
    ['a private section', { environments: {}, public: {}, private: {} }],
    ['no environments', { public: {} }],
  ])('given %s, when it is checked, then it is not a configuration', (_name, value) => {
    const sut = isWebKitConfiguration;

    const result = sut(value);

    expect(result).toBe(false);
  });
});
