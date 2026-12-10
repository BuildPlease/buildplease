import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { runMain } from '@src-cli/run';
import { afterEach, describe, expect, it } from 'vitest';

const coreNodeEntry = createRequire(import.meta.url).resolve('@buildplease/core/node');

function writeConfiguration(dir: string, publicFields: string): void {
  writeFileSync(
    join(dir, 'environment.config.ts'),
    [
      `import { defineSource } from ${JSON.stringify(coreNodeEntry)};`,
      'const from = defineSource({});',
      `export default { public: ${publicFields} };`,
    ].join('\n'),
  );
}

async function withDirectory(prefix: string, run: (dir: string) => Promise<void>): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  try {
    await run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('webkit CLI', () => {
  afterEach(() => {
    delete process.env.WEBKIT_CLI_API_URL;
  });

  it('builds from a TypeScript configuration and an env file', () =>
    withDirectory('webkit-cli-', async (dir) => {
      writeConfiguration(dir, '{ apiUrl: from.env("WEBKIT_CLI_API_URL") }');
      writeFileSync(join(dir, '.env.mock'), 'WEBKIT_CLI_API_URL=https://ci.test\n');

      expect(await runMain(['build', '--dir', dir, '--env-file', join(dir, '.env.mock')])).toBe(0);
      expect(readFileSync(join(dir, '.webkit/public.mjs'), 'utf8')).toContain('https://ci.test');
    }));

  it('keeps process variables over env file values', () =>
    withDirectory('webkit-cli-precedence-', async (dir) => {
      writeConfiguration(dir, '{ apiUrl: from.env("WEBKIT_CLI_API_URL") }');
      writeFileSync(join(dir, '.env.mock'), 'WEBKIT_CLI_API_URL=https://file.test\n');
      process.env.WEBKIT_CLI_API_URL = 'https://process.test';

      await runMain(['build', '--dir', dir, '--env-file', join(dir, '.env.mock')]);

      expect(readFileSync(join(dir, '.webkit/public.mjs'), 'utf8')).toContain('https://process.test');
    }));

  it('resolves --dir and --env-file against the working directory', () =>
    withDirectory('webkit-cli-paths-', async (root) => {
      const workingDirectory = process.cwd();
      try {
        mkdirSync(join(root, 'app'));
        writeConfiguration(join(root, 'app'), '{ apiUrl: from.env("WEBKIT_CLI_API_URL") }');
        writeFileSync(join(root, '.env.mock'), 'WEBKIT_CLI_API_URL=https://cwd.test\n');
        process.chdir(root);

        expect(await runMain(['build', '--dir', 'app', '--env-file', '.env.mock'])).toBe(0);
        expect(readFileSync(join(root, 'app/.webkit/public.mjs'), 'utf8')).toContain('https://cwd.test');
      } finally {
        process.chdir(workingDirectory);
      }
    }));

  it('rejects a field that is not a source before writing files', () =>
    withDirectory('webkit-cli-invalid-', async (dir) => {
      writeFileSync(
        join(dir, 'environment.config.ts'),
        'export default { public: { apiUrl: { source: "env", name: "WEBKIT_CLI_API_URL" } } };',
      );

      await expect(runMain(['build', '--dir', dir])).rejects.toThrow('Invalid configuration');
      expect(existsSync(join(dir, '.webkit/public.mjs'))).toBe(false);
    }));

  it('rejects non-plain configuration objects before writing files', () =>
    withDirectory('webkit-cli-invalid-object-', async (dir) => {
      writeFileSync(join(dir, 'environment.config.ts'), 'export default { public: { apiUrl: new Date() } };');

      await expect(runMain(['build', '--dir', dir])).rejects.toThrow('Invalid configuration');
      expect(existsSync(join(dir, '.webkit/public.mjs'))).toBe(false);
    }));

  it('rejects a configuration with a private section', () =>
    withDirectory('webkit-cli-private-', async (dir) => {
      writeFileSync(join(dir, 'environment.config.ts'), 'export default { public: {}, private: {} };');

      await expect(runMain(['build', '--dir', dir])).rejects.toThrow('Invalid configuration');
      expect(existsSync(join(dir, '.webkit/public.mjs'))).toBe(false);
    }));

  it('rejects an empty env-file argument', async () => {
    await expect(runMain(['build', '--env-file', ''])).rejects.toThrow('Missing value for --env-file');
    await expect(runMain(['build', '--env-file', '   '])).rejects.toThrow('Missing value for --env-file');
  });

  it('rejects the removed runtime-prefix option', async () => {
    await expect(runMain(['build', '--runtime-prefix', 'NUXT_ENVIRONMENT'])).rejects.toThrow('Unknown build option');
  });

  it('fails clearly without environment.config.ts', () =>
    withDirectory('webkit-cli-missing-', async (dir) => {
      await expect(runMain(['build', '--dir', dir])).rejects.toThrow('Missing configuration file');
    }));
});
