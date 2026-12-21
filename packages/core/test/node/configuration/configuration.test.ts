import { defineCoreConfiguration, defineEnvironments, resolveEnvironment } from '@node/configuration';
import { describe, expect, it } from 'vitest';

describe('Environment Configuration definitions', () => {
  it('given an alias with spaces, when the environment is resolved, then it returns the name and the trimmed alias', () => {
    const environments = defineEnvironments({ test: { file: '.env.test', alias: ' Beta Release ' } });

    const result = resolveEnvironment(environments, 'test');

    expect(result).toEqual({ name: 'test', alias: 'Beta Release' });
  });

  it.each([
    ['an empty name', ''],
    ['a name with a space', 'my test'],
  ])('given %s, when environments are defined, then it throws', (_name, name) => {
    expect(() => defineEnvironments({ [name]: {} })).toThrow();
  });

  it.each([
    ['no environments', {}],
    ['a definition that is not an object', { test: null }],
    ['a blank alias', { test: { alias: ' ' } }],
    ['a blank file', { test: { file: ' ' } }],
    ['a blank file directory', { test: { fileDir: ' ' } }],
  ])('given %s, when a configuration is defined, then it throws', (_name, environments) => {
    expect(() => defineCoreConfiguration(environments as never, {})).toThrow();
  });

  it('given an inherited property name, when it is resolved as an environment, then it throws', () => {
    const environments = defineEnvironments({ test: {} });

    expect(() => resolveEnvironment(environments, 'toString')).toThrow();
  });

  it('given dotenv file metadata, when the environment is resolved, then the result has only the name and alias', () => {
    const environments = defineEnvironments({ test: { file: '.env.test', fileDir: './environment' } });

    const result = resolveEnvironment(environments, 'test');

    expect(result).toEqual({ name: 'test', alias: undefined });
  });
});
