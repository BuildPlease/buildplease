import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { ScopeController } from '@buildplease/core';
import { type Logger, LoggerImpl } from '@buildplease/core/node';
import { FileAssembly } from '@src-internal/di/assemblies/file';
import { TemporaryFileRepositoryImpl } from '@src-internal/file/temporary-file-repository';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type TemporaryFileRepository, FormatType } from '@/file';
import { Symbols } from '@/symbols';

const CONTENT = Buffer.from('content');
const TEXT_TYPE = new FormatType('txt');

let outerDirectory: string;

beforeEach(async () => {
  outerDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'apikit-temporary-file-'));
  vi.spyOn(os, 'tmpdir').mockReturnValue(outerDirectory);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await fs.rm(outerDirectory, { recursive: true, force: true });
});

describe('TemporaryFileRepository', () => {
  let sut: TemporaryFileRepositoryImpl;

  beforeEach(() => {
    sut = new TemporaryFileRepositoryImpl(new LoggerImpl({ enabled: false }));
  });

  it('given another repository, when it closes, then only its own root is removed', async () => {
    const other = new TemporaryFileRepositoryImpl(new LoggerImpl({ enabled: false }));

    await sut.close();

    await expect(fs.stat(sut.rootDirectory)).rejects.toThrow();
    expect((await fs.stat(other.rootDirectory)).isDirectory()).toBe(true);
  });

  it('when a file is saved, then it is written into its directory inside the root', async () => {
    const filePath = await sut.save('cover', CONTENT, TEXT_TYPE, 'request/cover');

    expect(filePath).toBe(path.join(sut.rootDirectory, 'request', 'cover', 'cover.txt'));
    expect(await fs.readFile(filePath, 'utf8')).toBe('content');
  });

  it('given a saved file, when its directory is deleted, then the directory is gone', async () => {
    await sut.save('cover', CONTENT, TEXT_TYPE, 'request/cover');

    await sut.deleteDirectory('request');

    await expect(fs.stat(path.join(sut.rootDirectory, 'request'))).rejects.toThrow();
  });

  it.each([
    ['the root is deleted as an empty path', () => sut.deleteDirectory('')],
    ['the root is deleted as "."', () => sut.deleteDirectory('.')],
    ['a directory outside is deleted', () => sut.deleteDirectory('../outside')],
    ['a file outside is deleted', () => sut.delete('../outside/keep.txt')],
    [
      'a file is saved with a name that leaves the root',
      () => sut.save('../../escaped', CONTENT, TEXT_TYPE, 'request'),
    ],
    ['a file is saved into a directory outside', () => sut.save('x', CONTENT, TEXT_TYPE, '../outside')],
  ])('given a file outside the root, when %s, then it fails and the root and the file stay', async (_name, act) => {
    const outsideFile = path.join(outerDirectory, 'outside', 'keep.txt');
    await fs.mkdir(path.dirname(outsideFile));
    await fs.writeFile(outsideFile, 'keep');

    const promise = act();

    await expect(promise).rejects.toThrow();
    expect((await fs.stat(sut.rootDirectory)).isDirectory()).toBe(true);
    expect(await fs.readFile(outsideFile, 'utf8')).toBe('keep');
  });
});

describe('FileAssembly', () => {
  let scope: ScopeController;

  beforeEach(() => {
    scope = new ScopeController();
    scope.container.bind<Logger>(Symbols.DI.Logging.Logger).toConstantValue(new LoggerImpl({ enabled: false }));
  });

  it('given a repository from the application scope, when its binding is removed, then its root is removed', async () => {
    const sut = new FileAssembly();
    await scope.registerAssemblies([sut]);
    const repository = scope.getInstance<TemporaryFileRepository>(Symbols.DI.Repository.TemporaryFile);

    await scope.container.unbindAsync(Symbols.DI.Repository.TemporaryFile);

    await expect(fs.stat(repository.rootDirectory)).rejects.toThrow();
  });
});
