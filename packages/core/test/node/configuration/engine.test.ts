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
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

const build: Build = {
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
const context = {
  build: build,
  environment: environment,
};

describe('Environment Configuration engine', () => {
  afterEach(() => {
    delete process.env.CONFIG_ENGINE_ORIGIN;
    delete process.env.CONFIG_ENGINE_PORT;
    delete process.env.CONFIG_ENGINE_REQUIRED;
    delete process.env.CONFIG_ENGINE_OPTIONAL;
  });

  it('resolves a complete config tree with one required build context', async () => {
    const config = defineCoreConfiguration(environments, {
      origin: from.env('CONFIG_ENGINE_ORIGIN').default('http://localhost:30000'),
      port: from.env('CONFIG_ENGINE_PORT').default('30000').map(Number),
      mode: from.byEnvironment({ test: 'local', production: 'remote' }),
      identifier: from.compute(({ build: build, environment: current }) => {
        return `${build.name.original}:${current.name}`;
      }),
    });

    await expect(resolveConfigurationDefinition(config, context)).resolves.toEqual({
      origin: 'http://localhost:30000',
      port: 30_000,
      mode: 'local',
      identifier: '@test/example:test',
    });

    process.env.CONFIG_ENGINE_ORIGIN = ' https://api.example.com ';
    process.env.CONFIG_ENGINE_PORT = '30100';

    const resolved = await resolveConfigurationDefinition(config, context);
    expect(resolved.origin).toBe(' https://api.example.com ');
    expect(resolved.port).toBe(30_100);
  });

  it.each(['', ' \t ', 'value', ' value '])(
    'preserves environment strings %j through sources and fields',
    async (value) => {
      const StringConfiguration = defineConfiguration('example.string', {
        value: field.string().default('field-default'),
      });
      const source = from.env('CONFIG_ENGINE_REQUIRED').default('source-default');
      const config = defineCoreConfiguration(environments, {
        raw: source,
        typed: StringConfiguration({ value: source }),
      });
      process.env.CONFIG_ENGINE_REQUIRED = value;

      await expect(resolveConfigurationDefinition(config, context)).resolves.toEqual({
        raw: value,
        typed: { value: value },
      });
    },
  );

  it('keeps missing environment values undefined and supports explicit empty defaults', async () => {
    const StringConfiguration = defineConfiguration('example.string-default', {
      value: field.string().default(''),
    });
    const config = defineCoreConfiguration(environments, {
      missing: from.env('CONFIG_ENGINE_REQUIRED'),
      sourceDefault: StringConfiguration({ value: from.env('CONFIG_ENGINE_REQUIRED').default('') }),
      fieldDefault: StringConfiguration({}),
    });

    const resolved = await resolveConfigurationDefinition(config, context);

    expectTypeOf(resolved.missing).toEqualTypeOf<string | undefined>();
    expect(resolved).toEqual({
      missing: undefined,
      sourceDefault: { value: '' },
      fieldDefault: { value: '' },
    });
  });

  it('provides explicit nonblank validation without coercing string types', () => {
    const nonBlank = field.nonBlankString();

    expect(nonBlank.parse(' value ', 'example.value')).toBe('value');
    for (const value of ['', ' \t ']) {
      expect(() => nonBlank.parse(value, 'example.value')).toThrow('example.value must not be empty.');
    }
    expect(() => field.string().parse(42, 'example.value')).toThrow('example.value must be string.');
    expect(() => nonBlank.parse(42, 'example.value')).toThrow('example.value must be string.');
  });

  it('resolves required optional sources and fails clearly when they are missing', async () => {
    const config = defineCoreConfiguration(environments, {
      path: from.env('CONFIG_ENGINE_REQUIRED').required(),
    });

    await expect(resolveConfigurationDefinition(config, context)).rejects.toThrow(
      'Missing required configuration: config.path',
    );

    for (const value of ['', ' \t ', ' /tmp/app.log ']) {
      process.env.CONFIG_ENGINE_REQUIRED = value;

      await expect(resolveConfigurationDefinition(config, context)).resolves.toEqual({ path: value });
    }
  });

  it('supports custom required source messages and nullish values', async () => {
    const missingConfig = defineCoreConfiguration(environments, {
      path: from.env('CONFIG_ENGINE_REQUIRED').required('LOGGER_PATH must be provided.'),
    });
    const nullConfig = defineCoreConfiguration(environments, {
      value: from.static(null).required(),
    });

    await expect(resolveConfigurationDefinition(missingConfig, context)).rejects.toThrow(
      'LOGGER_PATH must be provided.',
    );
    await expect(resolveConfigurationDefinition(nullConfig, context)).rejects.toThrow(
      'Missing required configuration: config.value',
    );
  });

  it('resolves every source form through a typed configuration contract', async () => {
    const SourceConfiguration = defineConfiguration('example.source-compatibility', {
      required: field.string(),
      optional: field.string(),
      static: field.string(),
      computed: field.string(),
      environment: field.string(),
    });
    const input = {
      required: from.env('CONFIG_ENGINE_REQUIRED').required(),
      optional: from.env('CONFIG_ENGINE_OPTIONAL').default('fallback'),
      static: from.static('static-value'),
      computed: from.compute(() => 'computed-value'),
      environment: from.byEnvironment({ test: 'test-value', production: 'production-value' }),
    };

    SourceConfiguration(input);

    process.env.CONFIG_ENGINE_REQUIRED = 'required-value';

    await expect(resolveConfiguration(SourceConfiguration, input, context)).resolves.toEqual({
      required: 'required-value',
      optional: 'fallback',
      static: 'static-value',
      computed: 'computed-value',
      environment: 'test-value',
    });
  });

  it('preserves non-plain runtime values while resolving plain configuration objects', async () => {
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

    const resolved = await resolveConfigurationDefinition(config, context);

    expect(resolved.nested.mode).toBe('local');
    expect(resolved.createdAt).toBe(createdAt);
    expect(resolved.api).toBe(api);
    expect(resolved.map).toBe(map);
    expect(resolved.set).toBe(set);
    expect(resolved.pattern).toBe(pattern);
    expect(resolved.marker).toBe(marker);
  });

  it('fails clearly for invalid runtime environment cases and missing root context', async () => {
    const config = defineCoreConfiguration(environments, {
      mode: from.byEnvironment({ test: 'test', production: 'production' }),
    });
    const invalidEnvironment = {
      name: 'staging',
    };

    await expect(
      resolveConfigurationDefinition(config, {
        build: build,
        environment: invalidEnvironment,
      } as never),
    ).rejects.toThrow('config.mode has no value for environment "staging".');

    await expect(resolveConfigurationDefinition(config, undefined as never)).rejects.toThrow(
      'config requires runtime environment.',
    );
    await expect(resolveConfigurationDefinition(config, { environment: environment } as never)).rejects.toThrow(
      'config requires build.',
    );
  });

  it('accepts only decimal numbers in number fields', async () => {
    const LimitConfiguration = defineConfiguration('example.limit', { value: field.number() });

    await expect(resolveConfiguration(LimitConfiguration, { value: ' -12.5 ' })).resolves.toEqual({ value: -12.5 });
    await expect(resolveConfiguration(LimitConfiguration, { value: 42 })).resolves.toEqual({ value: 42 });

    for (const value of ['', '   ', '0x10', '0b1', '1e3', 'Infinity', NaN, Infinity, -Infinity]) {
      await expect(resolveConfiguration(LimitConfiguration, { value: value })).rejects.toThrow(
        'example.limit.value must be number.',
      );
    }
  });

  it('maps only the selected value once per resolution, including missing optional values', async () => {
    const increment = vi.fn((value: number) => value + 1);
    const Settings = defineConfiguration('settings', {
      count: field.number().default(2).map(increment),
      label: field
        .string()
        .optional()
        .map((value) => value ?? 'missing'),
      mode: field.boolean().map(String).default('auto'),
    });

    expect(increment).not.toHaveBeenCalled();
    const settings = await resolveConfiguration(Settings, { count: 0, label: '', mode: false });
    expectTypeOf(settings.label).toEqualTypeOf<string>();
    expect(settings).toEqual({ count: 1, label: '', mode: 'false' });
    await expect(resolveConfiguration(Settings, { count: null })).resolves.toEqual({
      count: 3,
      label: 'missing',
      mode: 'auto',
    });
    expect(increment.mock.calls).toEqual([[0], [2]]);
  });

  it('isolates mutable defaults and mapped values across resolutions', async () => {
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

    await expect(resolveConfiguration(Settings, undefined)).resolves.toEqual({ tags: [], permissions: ['read'] });
  });

  it('applies field presence rules to array items resolved from sources', async () => {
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

    await expect(resolveConfiguration(Items, { counts: [missing, '0'], names: ['a'] })).resolves.toEqual({
      counts: [3, 1],
      names: ['a'],
    });
    await expect(resolveConfiguration(Items, { counts: [], names: [missing] })).rejects.toThrow(
      'Missing required configuration: items.names[0]',
    );
  });

  it('checks primitive defaults when they are used', async () => {
    const Settings = defineConfiguration('settings', {
      name: field.nonBlankString().default(' '),
      count: field.number().default(NaN),
    });

    await expect(resolveConfiguration(Settings, {})).rejects.toThrow('settings.name must not be empty.');
    await expect(resolveConfiguration(Settings, { name: 'ok' })).rejects.toThrow('settings.count must be number.');
  });

  it('resolves reusable configurations without forcing root build context', async () => {
    const ServerConfiguration = defineConfiguration('example.server', {
      host: field.nonBlankString(),
      port: field.number(),
      secure: field.boolean().default(false),
    });

    await expect(resolveConfiguration(ServerConfiguration, { host: ' localhost ', port: '30100' })).resolves.toEqual({
      host: 'localhost',
      port: 30_100,
      secure: false,
    });
  });

  it('preserves boolean parsing and rejects present blank environment values', async () => {
    const BooleanConfiguration = defineConfiguration('example.boolean', {
      value: field.boolean().default(false),
    });
    const input = { value: from.env('CONFIG_ENGINE_OPTIONAL') };

    await expect(resolveConfiguration(BooleanConfiguration, input)).resolves.toEqual({ value: false });

    process.env.CONFIG_ENGINE_OPTIONAL = ' TRUE ';
    await expect(resolveConfiguration(BooleanConfiguration, input)).resolves.toEqual({ value: true });

    process.env.CONFIG_ENGINE_OPTIONAL = ' false ';
    await expect(resolveConfiguration(BooleanConfiguration, input)).resolves.toEqual({ value: false });

    for (const value of ['', ' \t ', '1']) {
      process.env.CONFIG_ENGINE_OPTIONAL = value;
      await expect(resolveConfiguration(BooleanConfiguration, input)).rejects.toThrow(
        'example.boolean.value must be boolean.',
      );
    }
  });
});
