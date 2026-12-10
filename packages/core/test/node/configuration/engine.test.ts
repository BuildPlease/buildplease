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
import { afterEach, describe, expect, it } from 'vitest';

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
    expect(resolved.origin).toBe('https://api.example.com');
    expect(resolved.port).toBe(30_100);
  });

  it('resolves required optional sources and fails clearly when they are missing', async () => {
    const config = defineCoreConfiguration(environments, {
      path: from.env('CONFIG_ENGINE_REQUIRED').required(),
    });

    await expect(resolveConfigurationDefinition(config, context)).rejects.toThrow(
      'Missing required configuration: config.path',
    );

    process.env.CONFIG_ENGINE_REQUIRED = ' /tmp/app.log ';

    await expect(resolveConfigurationDefinition(config, context)).resolves.toEqual({
      path: '/tmp/app.log',
    });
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

    for (const value of ['', '   ', '0x10', '0b1', '1e3', 'Infinity']) {
      await expect(resolveConfiguration(LimitConfiguration, { value: value })).rejects.toThrow(
        'example.limit.value must be number.',
      );
    }
  });

  it('resolves reusable configurations without forcing root build context', async () => {
    const ServerConfiguration = defineConfiguration('example.server', {
      host: field.string(),
      port: field.number(),
      secure: field.boolean().default(false),
    });

    await expect(resolveConfiguration(ServerConfiguration, { host: ' localhost ', port: '30100' })).resolves.toEqual({
      host: 'localhost',
      port: 30_100,
      secure: false,
    });
  });
});
