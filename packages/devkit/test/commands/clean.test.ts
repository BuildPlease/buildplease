import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { Console } from '@buildplease/core/node';
import { clean } from '@src-cli/commands/clean';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('clean', () => {
  const sut = clean;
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

  it('when it runs, then it removes the output of every workspace package and only the turbo cache at the root', async () => {
    await mkdir(path.join(rootDir, '.turbo/cache'), { recursive: true });
    await mkdir(path.join(rootDir, 'build'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/dist'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/.output'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/src'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/nuxtkit/playground/.nuxt'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/nuxtkit/src/build'), { recursive: true });
    await writeFile(path.join(rootDir, 'packages/nuxtkit/playground/package.json'), '{}');
    process.chdir(rootDir);

    await sut();

    expect(existsSync(path.join(rootDir, '.turbo'))).toBe(false);
    expect(existsSync(path.join(rootDir, 'build'))).toBe(true);
    expect(existsSync(path.join(rootDir, 'packages/core/dist'))).toBe(false);
    expect(existsSync(path.join(rootDir, 'packages/core/.output'))).toBe(false);
    expect(existsSync(path.join(rootDir, 'packages/core/src'))).toBe(true);
    expect(existsSync(path.join(rootDir, 'packages/nuxtkit/playground/.nuxt'))).toBe(false);
    expect(existsSync(path.join(rootDir, 'packages/nuxtkit/src/build'))).toBe(true);
  });

  it.each([
    ['a directory outside its project', { targets: ['packages'], directories: ['dist', '..'] }],
    ['a target at the root itself', { targets: ['.'], directories: ['dist'] }],
  ])('given %s, when it runs, then it fails before deleting anything', async (_name, cleanConfig) => {
    await mkdir(path.join(rootDir, '.turbo'), { recursive: true });
    await mkdir(path.join(rootDir, 'packages/core/dist'), { recursive: true });
    await writeFile(
      path.join(rootDir, 'devkit.config.json'),
      JSON.stringify({ clean: { ...cleanConfig, mode: 'override' } }),
    );
    process.chdir(rootDir);

    const promise = sut();

    await expect(promise).rejects.toThrow();
    expect(existsSync(path.join(rootDir, '.turbo'))).toBe(true);
    expect(existsSync(path.join(rootDir, 'packages/core/dist'))).toBe(true);
  });

  it('given an output reached through a symlink outside its project, when it runs, then it fails before deleting anything', async () => {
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

    const promise = sut();

    await expect(promise).rejects.toThrow();
    expect(existsSync(path.join(project, 'dist'))).toBe(true);
    expect(existsSync(path.join(other, 'output'))).toBe(true);
  });
});
