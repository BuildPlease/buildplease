import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parseBuildOptions, runMain } from '@src-cli/run';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';

const coreNodeEntry = createRequire(import.meta.url).resolve('@buildplease/core/node');

describe('runMain', () => {
  afterEach(() => {
    delete process.env.WEBKIT_CLI_API_URL;
    delete process.env.WEBKIT_CLI_EDGE_URL;
  });

  it('given a TypeScript configuration and an env file, when it builds, then it writes the values with process variables first', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'webkit-cli-'));
    onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
    const modulePath = join(dir, '.webkit', 'public.mjs');
    const envFilePath = join(dir, '.env.mock');
    writeFileSync(
      join(dir, 'environment.config.ts'),
      [
        `import { defineSource } from ${JSON.stringify(coreNodeEntry)};`,
        'const from = defineSource({});',
        'export default { public: { apiUrl: from.env("WEBKIT_CLI_API_URL"), edgeUrl: from.env("WEBKIT_CLI_EDGE_URL") } };',
      ].join('\n'),
    );
    writeFileSync(envFilePath, 'WEBKIT_CLI_API_URL=https://file.test\nWEBKIT_CLI_EDGE_URL=https://file-edge.test\n');
    process.env.WEBKIT_CLI_EDGE_URL = 'https://process.test';
    const sut = runMain;

    const exitCode = await sut(['build', '--dir', dir, '--env-file', envFilePath]);

    expect(exitCode).toBe(0);
    expect(readFileSync(modulePath, 'utf8')).toContain('"apiUrl": "https://file.test"');
    expect(readFileSync(modulePath, 'utf8')).toContain('"edgeUrl": "https://process.test"');
  });

  it('given a directory without environment.config.ts, when it builds, then it rejects', async () => {
    const missingDirFixture = join(import.meta.dirname, 'missing-app');
    const sut = runMain;

    const promise = sut(['build', '--dir', missingDirFixture]);

    await expect(promise).rejects.toThrow();
  });
});

describe('parseBuildOptions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given relative paths, when it parses, then it resolves them against the working directory', () => {
    vi.spyOn(process, 'cwd').mockReturnValue('/workspace');
    const sut = parseBuildOptions;

    const options = sut(['--dir', 'app', '--env-file', '.env.mock']);

    expect(options).toEqual({ dir: '/workspace/app', envFile: '/workspace/.env.mock' });
  });

  it.each([
    ['an empty --env-file value', ['--env-file', '']],
    ['a blank --env-file value', ['--env-file', '   ']],
    ['an unknown option', ['--runtime-prefix', 'NUXT_ENVIRONMENT']],
  ])('given %s, when it parses, then it throws', (_name, args) => {
    const sut = parseBuildOptions;

    expect(() => sut(args)).toThrow();
  });
});
