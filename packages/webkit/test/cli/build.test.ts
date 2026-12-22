import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parseBuildOptions, runMain } from '@src-cli/run';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const coreNodeEntry = createRequire(import.meta.url).resolve('@buildplease/core/node');
const configurationFixture = [
  `import { defineEnvironments, defineSource } from ${JSON.stringify(coreNodeEntry)};`,
  'const environments = defineEnvironments({',
  '  staging: { file: ".env.staging" },',
  '  production: { file: ".env.production" },',
  '});',
  'const from = defineSource(environments);',
  'export default {',
  '  environments: environments,',
  '  public: { apiUrl: from.env("WEBKIT_CLI_API_URL"), edgeUrl: from.env("WEBKIT_CLI_EDGE_URL") },',
  '};',
].join('\n');

describe('runMain', () => {
  let dir: string;
  let outputDir: string;
  let publicModulePath: string;
  let environmentModulePath: string;
  let environmentDeclarationPath: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'webkit-cli-'));
    outputDir = join(dir, '.webkit');
    publicModulePath = join(outputDir, 'public.mjs');
    environmentModulePath = join(outputDir, 'environment.mjs');
    environmentDeclarationPath = join(outputDir, 'environment.d.mts');
    writeFileSync(join(dir, 'environment.config.ts'), configurationFixture);
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    delete process.env.WEBKIT_CLI_API_URL;
    delete process.env.WEBKIT_CLI_EDGE_URL;
  });

  it('given an environment, when it builds, then it selects it and takes its file with process variables first', async () => {
    writeFileSync(
      join(dir, '.env.staging'),
      'WEBKIT_CLI_API_URL=https://file.test\nWEBKIT_CLI_EDGE_URL=https://file-edge.test\n',
    );
    process.env.WEBKIT_CLI_EDGE_URL = 'https://process.test';
    const sut = runMain;

    const exitCode = await sut(['build', '--env', 'staging', '--dir', dir]);

    expect(exitCode).toBe(0);
    expect(readFileSync(publicModulePath, 'utf8')).toContain('"apiUrl": "https://file.test"');
    expect(readFileSync(publicModulePath, 'utf8')).toContain('"edgeUrl": "https://process.test"');
    await expect(import(environmentModulePath)).resolves.toMatchObject({
      Environment: { staging: 'staging', production: 'production' },
      environment: 'staging',
    });
    expect(readFileSync(environmentDeclarationPath, 'utf8')).toContain('"staging" = "staging"');
    expect(readFileSync(environmentDeclarationPath, 'utf8')).toContain('const environment: Environment');
  });

  it.each([
    ['an environment that is not configured', 'test'],
    ['an environment without its file', 'production'],
  ])('given %s, when it builds, then it rejects without writing files', async (_name, environment) => {
    process.env.WEBKIT_CLI_API_URL = 'https://process.test';
    process.env.WEBKIT_CLI_EDGE_URL = 'https://process.test';
    const sut = runMain;

    const promise = sut(['build', '--env', environment, '--dir', dir]);

    await expect(promise).rejects.toThrow();
    expect(existsSync(outputDir)).toBe(false);
  });

  it('given a directory without environment.config.ts, when it builds, then it rejects', async () => {
    const missingDirFixture = join(import.meta.dirname, 'missing-app');
    const sut = runMain;

    const promise = sut(['build', '--env', 'staging', '--dir', missingDirFixture]);

    await expect(promise).rejects.toThrow();
  });
});

describe('parseBuildOptions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given a relative directory and an environment, when it parses, then it resolves only the directory', () => {
    vi.spyOn(process, 'cwd').mockReturnValue('/workspace');
    const sut = parseBuildOptions;

    const options = sut(['--dir', 'app', '--env', 'staging']);

    expect(options).toEqual({ dir: '/workspace/app', environment: 'staging' });
  });

  it.each([
    ['no --env', ['--dir', 'app']],
    ['an option as the --env value', ['--env', '--dir']],
    ['a blank --env value', ['--env', '   ']],
    ['an unknown option', ['--env', 'staging', '--runtime-prefix', 'NUXT_ENVIRONMENT']],
  ])('given %s, when it parses, then it throws', (_name, args) => {
    const sut = parseBuildOptions;

    expect(() => sut(args)).toThrow();
  });
});
