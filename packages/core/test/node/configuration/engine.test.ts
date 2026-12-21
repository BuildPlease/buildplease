import type { Build } from '@neutral/build';
import {
  defineConfiguration,
  defineCoreConfiguration,
  defineEnvironments,
  defineSource,
  field,
  resolveConfiguration,
  resolveConfigurationDefinition,
  resolveEnvironment,
} from '@node/configuration';
import { afterEach, describe, expect, it, vi } from 'vitest';

const buildFixture: Build = {
  name: { original: '@test/example', base: 'example' },
  version: '1.0.0',
  id: '019c0000-0000-7000-8000-000000000000',
  createdAt: '2026-08-27T12:00:00.000Z',
};

const environments = defineEnvironments({
  test: { file: '.env.test' },
  production: { file: '.env.production' },
});
const from = defineSource(environments);
const environment = resolveEnvironment(environments, 'test');
const contextFixture = {
  build: buildFixture,
  environment: environment,
};

describe('Environment Configuration engine', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // MARK: - Configuration definitions

  it('given sources of every kind, when the configuration is resolved, then it returns the resolved tree', async () => {
    const config = defineCoreConfiguration(environments, {
      origin: from.env('CONFIG_ENGINE_ORIGIN').default('http://localhost:30000'),
      port: from.env('CONFIG_ENGINE_PORT').default('30000').map(Number),
      mode: from.byEnvironment({ test: 'local', production: 'remote' }),
      identifier: from.compute(({ build: build, environment: current }) => {
        return `${build.name.original}:${current.name}`;
      }),
    });

    const result = await resolveConfigurationDefinition(config, contextFixture);

    expect(result).toEqual({
      origin: 'http://localhost:30000',
      port: 30_000,
      mode: 'local',
      identifier: '@test/example:test',
    });
  });

  it.each([
    ['an empty value', ''],
    ['a padded value', ' value '],
  ])('given %s in the environment, when it is resolved, then it is kept as it is', async (_name, value) => {
    vi.stubEnv('CONFIG_ENGINE_REQUIRED', value);
    const StringConfiguration = defineConfiguration('example.string', {
      value: field.string().default('field-default'),
    });
    const source = from.env('CONFIG_ENGINE_REQUIRED').default('source-default');
    const config = defineCoreConfiguration(environments, {
      raw: source,
      typed: StringConfiguration({ value: source }),
    });

    const result = await resolveConfigurationDefinition(config, contextFixture);

    expect(result).toEqual({ raw: value, typed: { value: value } });
  });

  it('given missing environment values, when they are resolved, then they stay undefined or use an empty default', async () => {
    const StringConfiguration = defineConfiguration('example.string-default', {
      value: field.string().default(''),
    });
    const config = defineCoreConfiguration(environments, {
      missing: from.env('CONFIG_ENGINE_REQUIRED'),
      sourceDefault: StringConfiguration({ value: from.env('CONFIG_ENGINE_REQUIRED').default('') }),
      fieldDefault: StringConfiguration({}),
    });

    const result = await resolveConfigurationDefinition(config, contextFixture);

    expect(result).toEqual({
      missing: undefined,
      sourceDefault: { value: '' },
      fieldDefault: { value: '' },
    });
  });

  it('given a required source without a value, when it is resolved, then it rejects', async () => {
    const config = defineCoreConfiguration(environments, {
      path: from.env('CONFIG_ENGINE_REQUIRED').required(),
    });

    const promise = resolveConfigurationDefinition(config, contextFixture);

    await expect(promise).rejects.toThrow();
  });

  it('given a required source with an empty value, when it is resolved, then it returns the empty value', async () => {
    vi.stubEnv('CONFIG_ENGINE_REQUIRED', '');
    const config = defineCoreConfiguration(environments, {
      path: from.env('CONFIG_ENGINE_REQUIRED').required(),
    });

    const result = await resolveConfigurationDefinition(config, contextFixture);

    expect(result).toEqual({ path: '' });
  });

  it('given a required source with a custom message, when it has no value, then it rejects with that message', async () => {
    const config = defineCoreConfiguration(environments, {
      path: from.env('CONFIG_ENGINE_REQUIRED').required('LOGGER_PATH must be provided.'),
    });

    const promise = resolveConfigurationDefinition(config, contextFixture);

    await expect(promise).rejects.toThrow('LOGGER_PATH must be provided.');
  });

  it('given a required static null, when it is resolved, then it rejects', async () => {
    const config = defineCoreConfiguration(environments, {
      value: from.static(null).required(),
    });

    const promise = resolveConfigurationDefinition(config, contextFixture);

    await expect(promise).rejects.toThrow();
  });

  it('given non-plain runtime values, when the configuration is resolved, then they are kept as they are', async () => {
    class Marker {
      public constructor(public readonly value: string) {}
    }

    const createdAt = new Date('2026-08-27T12:00:00.000Z');
    const api = new URL('https://api.example.com');
    const map = new Map([['key', 'value']]);
    const set = new Set(['value']);
    const pattern = /example/u;
    const marker = new Marker('value');
    const config = defineCoreConfiguration(environments, {
      nested: {
        mode: from.byEnvironment({ test: 'local', production: 'remote' }),
      },
      createdAt: createdAt,
      api: api,
      map: map,
      set: set,
      pattern: pattern,
      marker: marker,
    });

    const result = await resolveConfigurationDefinition(config, contextFixture);

    expect(result.nested.mode).toBe('local');
    expect(result.createdAt).toBe(createdAt);
    expect(result.api).toBe(api);
    expect(result.map).toBe(map);
    expect(result.set).toBe(set);
    expect(result.pattern).toBe(pattern);
    expect(result.marker).toBe(marker);
  });

  it.each([
    ['an environment without a value', { build: buildFixture, environment: { name: 'staging' } }],
    ['no context', undefined],
    ['no build', { environment: environment }],
  ])('given %s, when the configuration is resolved, then it rejects', async (_name, context) => {
    const config = defineCoreConfiguration(environments, {
      mode: from.byEnvironment({ test: 'test', production: 'production' }),
    });

    const promise = resolveConfigurationDefinition(config, context as never);

    await expect(promise).rejects.toThrow();
  });

  // MARK: - Fields

  it('given a padded value, when it is parsed as a non-blank string, then it is trimmed', () => {
    const sut = field.nonBlankString();

    const result = sut.parse(' value ', 'example.value');

    expect(result).toBe('value');
  });

  it.each([
    ['a blank string as a non-blank string', field.nonBlankString(), ' \t '],
    ['a number as a string', field.string(), 42],
    ['a number as a non-blank string', field.nonBlankString(), 42],
  ])('given %s, when it is parsed, then it throws', (_name, sut, value) => {
    expect(() => sut.parse(value, 'example.value')).toThrow();
  });

  it.each([
    ['a padded decimal string', -12.5, ' -12.5 '],
    ['a number', 42, 42],
  ])('given %s, when it is resolved as a number field, then it returns %s', async (_name, expected, value) => {
    const LimitConfiguration = defineConfiguration('example.limit', { value: field.number() });

    const result = await resolveConfiguration(LimitConfiguration, { value: value });

    expect(result).toEqual({ value: expected });
  });

  it.each([
    ['a blank string', '   '],
    ['a hexadecimal string', '0x10'],
    ['an exponent', '1e3'],
    ['the string Infinity', 'Infinity'],
    ['NaN', Number.NaN],
    ['negative Infinity', Number.NEGATIVE_INFINITY],
  ])('given %s, when it is resolved as a number field, then it rejects', async (_name, value) => {
    const LimitConfiguration = defineConfiguration('example.limit', { value: field.number() });

    const promise = resolveConfiguration(LimitConfiguration, { value: value });

    await expect(promise).rejects.toThrow();
  });

  it('given mapped fields without values, when they are resolved, then each map runs once on the default or the missing value', async () => {
    const incrementSpy = vi.fn((value: number) => value + 1);
    const Settings = defineConfiguration('settings', {
      count: field.number().default(2).map(incrementSpy),
      label: field
        .string()
        .optional()
        .map((value) => value ?? 'missing'),
    });

    const result = await resolveConfiguration(Settings, { count: null });

    expect(result).toEqual({ count: 3, label: 'missing' });
    expect(incrementSpy.mock.calls).toEqual([[2]]);
  });

  it('given a default set after the map, when the value is missing, then the default is used as given', async () => {
    const Settings = defineConfiguration('settings', {
      mode: field.boolean().map(String).default('auto'),
    });

    const result = await resolveConfiguration(Settings, {});

    expect(result).toEqual({ mode: 'auto' });
  });

  it('given a resolved value was changed, when it is resolved again, then it gets fresh defaults and mapped values', async () => {
    const shared = ['read'];
    const Settings = defineConfiguration(
      'settings',
      field
        .custom<{ tags: string[] }>()
        .default({ tags: [] })
        .map((value) => ({
          tags: value.tags,
          permissions: shared,
        })),
    );
    const first = await resolveConfiguration(Settings, undefined);
    first.tags.push('changed');
    first.permissions.push('write');

    const result = await resolveConfiguration(Settings, undefined);

    expect(result).toEqual({ tags: [], permissions: ['read'] });
  });

  it('given array items from sources, when they are resolved, then each item applies its default and map', async () => {
    const Items = defineConfiguration('items', {
      counts: field.array(
        field
          .number()
          .default(2)
          .map((value) => value + 1),
      ),
      names: field.array(field.custom<string>()),
    });
    const missing = from.env('CONFIG_ENGINE_OPTIONAL');

    const result = await resolveConfiguration(Items, { counts: [missing, '0'], names: ['a'] });

    expect(result).toEqual({ counts: [3, 1], names: ['a'] });
  });

  it('given a required array item without a value, when it is resolved, then it rejects', async () => {
    const Items = defineConfiguration('items', {
      names: field.array(field.custom<string>()),
    });
    const missing = from.env('CONFIG_ENGINE_OPTIONAL');

    const promise = resolveConfiguration(Items, { names: [missing] });

    await expect(promise).rejects.toThrow();
  });

  it.each([
    ['the blank string default', { count: 1 }],
    ['the NaN number default', { name: 'ok' }],
  ])('given %s is used, when the configuration is resolved, then it rejects', async (_name, input) => {
    const Settings = defineConfiguration('settings', {
      name: field.nonBlankString().default(' '),
      count: field.number().default(Number.NaN),
    });

    const promise = resolveConfiguration(Settings, input);

    await expect(promise).rejects.toThrow();
  });

  it.each([
    ['no value', false, undefined],
    ['a padded TRUE', true, ' TRUE '],
    ['a padded false', false, ' false '],
  ])('given %s, when it is parsed as a boolean with a false default, then it returns %s', (_name, expected, value) => {
    const sut = field.boolean().default(false);

    const result = sut.parse(value, 'example.value');

    expect(result).toBe(expected);
  });

  it.each([
    ['an empty string', ''],
    ['a blank string', ' \t '],
    ['the string 1', '1'],
  ])('given %s, when it is parsed as a boolean with a default, then it throws', (_name, value) => {
    const sut = field.boolean().default(false);

    expect(() => sut.parse(value, 'example.value')).toThrow();
  });
});
