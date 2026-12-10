import { mkdir, mkdtemp, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { Console } from '@buildplease/core/node';
import { clean } from '@src-cli/commands/clean';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function exists(pathName: string): Promise<boolean> {
  try {
    await stat(pathName);
    return true;
  } catch {
    return false;
  }
}

describe('clean', () => {
  let originalCwd: string;
  let rootDir: string;

  beforeEach(async () => {
    originalCwd = process.cwd();
    rootDir = await mkdtemp(path.join(tmpdir(), 'devkit-'));

    vi.spyOn(Console.prototype, 'start').mockImplementation(() => undefined);
    vi.spyOn(Console.prototype, 'info').mockImplementation(() => undefined);
    vi.spyOn(Console.prototype, 'log').mockImplementation(() => undefined);
    vi.spyOn(Console.prototype, 'success').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(rootDir, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it('removes package build output folders from workspace projects', async () => {
    await mkdir(path.join(rootDir, 'packages/core/dist'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/.output'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/src'), { recursive: true });

    process.chdir(rootDir);

    await clean();

    await expect(exists(path.join(rootDir, 'packages/core/dist'))).resolves.toBe(false);
    await expect(exists(path.join(rootDir, 'packages/core/.output'))).resolves.toBe(false);
    await expect(exists(path.join(rootDir, 'packages/core/src'))).resolves.toBe(true);
  });

  it('removes nested workspace package output and the root turbo cache only', async () => {
    await mkdir(path.join(rootDir, '.turbo/cache'), { recursive: true });
    await mkdir(path.join(rootDir, 'build'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/nuxtkit/playground/.nuxt'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/nuxtkit/playground/.output'), { recursive: true });
    await writeFile(path.join(rootDir, 'packages/nuxtkit/playground/package.json'), '{}');
    await mkdir(path.join(rootDir, 'packages/nuxtkit/src/build'), { recursive: true });

    process.chdir(rootDir);

    await clean();

    await expect(exists(path.join(rootDir, '.turbo'))).resolves.toBe(false);
    await expect(exists(path.join(rootDir, 'build'))).resolves.toBe(true);
    await expect(exists(path.join(rootDir, 'packages/nuxtkit/playground/.nuxt'))).resolves.toBe(false);
    await expect(exists(path.join(rootDir, 'packages/nuxtkit/playground/.output'))).resolves.toBe(false);
    await expect(exists(path.join(rootDir, 'packages/nuxtkit/src/build'))).resolves.toBe(true);
  });

  it.each([
    { targets: ['packages'], directories: ['dist', '..'] },
    { targets: ['packages', '..'], directories: ['dist'] },
    { targets: ['packages'], directories: ['.'] },
    { targets: ['.'], directories: ['dist'] },
  ])('rejects unsafe configuration before deleting anything: %j', async (cleanConfig) => {
    await mkdir(path.join(rootDir, '.turbo'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/dist'), { recursive: true });
    await writeFile(
      path.join(rootDir, 'devkit.config.json'),
      JSON.stringify({ clean: { ...cleanConfig, mode: 'override' } }),
    );
    process.chdir(rootDir);

    await expect(clean()).rejects.toThrow('Clean path outside allowed directory');
    await expect(exists(path.join(rootDir, '.turbo'))).resolves.toBe(true);
    await expect(exists(path.join(rootDir, 'packages/core/dist'))).resolves.toBe(true);
  });

  it('rejects an output reached through a symlink outside its project', async () => {
    const project = path.join(rootDir, 'packages/core');
    const other = path.join(rootDir, 'other');
    await mkdir(path.join(project, 'dist'), { recursive: true });
    await mkdir(path.join(other, 'output'), { recursive: true });
    await symlink(other, path.join(project, 'linked'), 'junction');
    await writeFile(
      path.join(rootDir, 'devkit.config.json'),
      JSON.stringify({ clean: { mode: 'override', targets: ['packages'], directories: ['dist', 'linked/output'] } }),
    );
    process.chdir(rootDir);

    await expect(clean()).rejects.toThrow('Clean path outside allowed directory');
    await expect(exists(path.join(project, 'dist'))).resolves.toBe(true);
    await expect(exists(path.join(other, 'output'))).resolves.toBe(true);
  });
});
