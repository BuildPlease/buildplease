import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { APIKIT_OUTPUT_DIRECTORY } from '@src-internal/configuration/apikit-output';
import { loadEnvironmentFile } from '@src-internal/configuration/environment-file';
import { loadSelectedEnvironmentConfig } from '@src-internal/configuration/load-selected-environment-config';
import { APIKIT_ENVIRONMENT_VARIABLE } from '@src-internal/configuration/selection';
import { generateEnvironment, generateEnvironmentFile } from '@src-internal/generator/steps';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const PACKAGE_DIRECTORY = path.resolve(import.meta.dirname, '../..');
const HOST_VARIABLE = 'APIKIT_TEST_ENVIRONMENT_FILE_HOST';
const ENVIRONMENTS = { test: { file: '.env.test' } } as const;

const CONFIGURATION_SOURCE = `
import { defineCoreConfiguration, defineEnvironments } from '@buildplease/core/node';

const host = process.env.${HOST_VARIABLE};

export default defineCoreConfiguration(defineEnvironments(${JSON.stringify(ENVIRONMENTS)}), { host: host });
`;

describe('loadSelectedEnvironmentConfig', () => {
  const sut = loadSelectedEnvironmentConfig;
  let rootDir: string;

  beforeEach(async () => {
    rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'apikit-environment-file-'));
    vi.stubEnv(APIKIT_ENVIRONMENT_VARIABLE, 'test');

    await fs.symlink(path.join(PACKAGE_DIRECTORY, 'node_modules'), path.join(rootDir, 'node_modules'));
    await fs.writeFile(path.join(rootDir, 'environment.config.ts'), CONFIGURATION_SOURCE);

    const outputPath = path.join(rootDir, APIKIT_OUTPUT_DIRECTORY);
    await fs.mkdir(outputPath);
    generateEnvironment(ENVIRONMENTS, outputPath);
    generateEnvironmentFile(ENVIRONMENTS, outputPath);
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    delete process.env[HOST_VARIABLE];
    await fs.rm(rootDir, { recursive: true, force: true });
  });

  it('given a declared environment file, when the configuration is loaded, then the file is loaded before the configuration is imported', async () => {
    await fs.writeFile(path.join(rootDir, '.env.test'), `${HOST_VARIABLE}=env-file-host\n`);

    const loaded = await sut({ dir: rootDir });

    expect(loaded.config.input).toEqual({ host: 'env-file-host' });
  });
});

describe('loadEnvironmentFile', () => {
  const sut = loadEnvironmentFile;

  it('given a declared file that does not exist, when it is loaded, then it fails', () => {
    expect(() => sut(import.meta.dirname, '.env.missing')).toThrow();
  });
});
