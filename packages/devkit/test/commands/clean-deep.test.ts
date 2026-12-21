import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { Console } from '@buildplease/core/node';
import { runExecutable } from '@src-cli/commands/run-bin';
import { run } from '@src-cli/main';
import { runCommand } from 'citty';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@src-cli/commands/run-bin', () => ({
  runExecutable: vi.fn(async () => undefined),
}));

const runExecutableSpy = vi.mocked(runExecutable);

describe('clean-deep', () => {
  const sut = run;
  let originalCwd: string;
  let rootDir: string;

  beforeEach(async () => {
    originalCwd = process.cwd();
    // NOTE: An empty working directory keeps the node_modules scan away from the repository.
    rootDir = await mkdtemp(path.join(tmpdir(), 'devkit-'));
    process.chdir(rootDir);
    runExecutableSpy.mockClear();

    vi.spyOn(Console.prototype, 'start').mockImplementation(() => undefined);
    vi.spyOn(Console.prototype, 'info').mockImplementation(() => undefined);
    vi.spyOn(Console.prototype, 'success').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(rootDir, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it('given --cache=false and --lock, when it runs, then it removes the lock file and only reinstalls', async () => {
    const lockPath = path.join(rootDir, 'pnpm-lock.yaml');
    await writeFile(lockPath, '');

    await runCommand(sut, { rawArgs: ['clean-deep', '--cache=false', '--lock'] });

    expect(existsSync(lockPath)).toBe(false);
    expect(runExecutableSpy.mock.calls.map(([, args]) => args)).toEqual([['install']]);
  });
});
