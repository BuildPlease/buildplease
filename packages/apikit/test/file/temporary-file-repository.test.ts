import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { ScopeController } from '@buildplease/core';
import { type Logger, LoggerImpl } from '@buildplease/core/node';
import { FrameworkIdentity } from '@buildplease/identity';
import { FileAssembly } from '@src-internal/di/assemblies/file';
import { TemporaryFileRepositoryImpl } from '@src-internal/file/temporary-file-repository';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type TemporaryFileRepository, FormatType } from '@/file';
import { Symbols } from '@/symbols';

describe('TemporaryFileRepository', () => {
  let outerDirectory: string;
  let rootDirectory: string;
  let repository: TemporaryFileRepositoryImpl;

  beforeEach(async () => {
    outerDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'apikit-temporary-file-'));
    vi.spyOn(os, 'tmpdir').mockReturnValue(outerDirectory);
    repository = new TemporaryFileRepositoryImpl(new LoggerImpl({ enabled: false }));
    rootDirectory = repository.rootDirectory;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await fs.rm(outerDirectory, { recursive: true, force: true });
  });

  it('owns an isolated root and leaves other temporary files untouched on close', async () => {
    const other = new TemporaryFileRepositoryImpl(new LoggerImpl({ enabled: false }));
    const file = await repository.save('cover', Buffer.from('content'), new FormatType('txt'), 'request');

    expect(path.dirname(rootDirectory)).toBe(outerDirectory);
    expect(path.basename(rootDirectory).startsWith(`${FrameworkIdentity.name}-apikit-`)).toBe(true);
    expect(other.rootDirectory).not.toBe(rootDirectory);

    await repository.close();

    await expect(fs.stat(file)).rejects.toThrow();
    expect((await fs.stat(other.rootDirectory)).isDirectory()).toBe(true);
    await other.close();
  });

  it('shares one root in the application scope and removes it on deactivation', async () => {
    const scope = new ScopeController();
    scope.container.bind<Logger>(Symbols.DI.Logging.Logger).toConstantValue(new LoggerImpl({ enabled: false }));
    await scope.registerAssemblies([new FileAssembly()]);

    const first = scope.getInstance<TemporaryFileRepository>(Symbols.DI.Repository.TemporaryFile);
    const second = scope.getInstance<TemporaryFileRepository>(Symbols.DI.Repository.TemporaryFile);

    expect(first).toBe(second);
    await scope.container.unbindAsync(Symbols.DI.Repository.TemporaryFile);
    await expect(fs.stat(first.rootDirectory)).rejects.toThrow();
    expect((await fs.stat(outerDirectory)).isDirectory()).toBe(true);
  });

  it('saves and deletes inside the temporary directory', async () => {
    const filePath = await repository.save('cover', Buffer.from('content'), new FormatType('txt'), 'request/cover');

    expect(filePath).toBe(path.join(rootDirectory, 'request', 'cover', 'cover.txt'));
    expect(await fs.readFile(filePath, 'utf8')).toBe('content');

    await repository.deleteDirectory('request');

    await expect(fs.stat(path.join(rootDirectory, 'request'))).rejects.toThrow();
  });

  it('never deletes the temporary directory itself', async () => {
    await expect(repository.deleteDirectory('')).rejects.toThrow('Path outside temporary directory');
    await expect(repository.deleteDirectory('.')).rejects.toThrow('Path outside temporary directory');

    expect((await fs.stat(rootDirectory)).isDirectory()).toBe(true);
  });

  it('does not remove files or directories outside its root', async () => {
    const outsideDirectory = path.join(outerDirectory, 'outside');
    const outsideFile = path.join(outsideDirectory, 'keep.txt');
    await fs.mkdir(outsideDirectory);
    await fs.writeFile(outsideFile, 'keep');

    await expect(repository.deleteDirectory('../outside')).rejects.toThrow('Path outside temporary directory');
    await expect(repository.delete('../outside/keep.txt')).rejects.toThrow('Path outside temporary directory');
    expect(await fs.readFile(outsideFile, 'utf8')).toBe('keep');
  });

  it('rejects file names that leave the temporary directory', async () => {
    const content = Buffer.from('content');
    const type = new FormatType('txt');

    await expect(repository.save('../../escaped', content, type, 'request')).rejects.toThrow(
      'Path outside temporary directory',
    );
    await expect(repository.save('x', content, type, '../outside')).rejects.toThrow('Path outside temporary directory');

    await expect(fs.stat(path.join(outerDirectory, 'escaped.txt'))).rejects.toThrow();
    await expect(fs.stat(path.join(outerDirectory, 'outside'))).rejects.toThrow();
  });
});
