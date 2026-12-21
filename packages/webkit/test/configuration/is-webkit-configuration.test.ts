import { isWebKitConfiguration } from '@internal/node/configuration/is-webkit-configuration';
import { describe, expect, it } from 'vitest';

describe('isWebKitConfiguration', () => {
  it.each([
    ['a field that is not a source', { public: { apiUrl: { source: 'env', name: 'WEBKIT_API_URL' } } }],
    ['a field that is not a plain object', { public: { apiUrl: new Date() } }],
    ['a private section', { public: {}, private: {} }],
  ])('given %s, when it is checked, then it is not a configuration', (_name, value) => {
    const sut = isWebKitConfiguration;

    const result = sut(value);

    expect(result).toBe(false);
  });
});
