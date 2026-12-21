import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  createDirectory,
  createFile,
  removePath,
  removePathAsync,
  resolveDirectory,
  resolveDirectoryAsync,
  resolvePath,
} from '@node/file/file';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('file helpers', () => {
  let sandbox: string;

  beforeEach(() => {
    sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'core-file-'));
  });

  afterEach(() => {
    fs.rmSync(sandbox, { recursive: true, force: true });
  });

  // MARK: - resolvePath

  it.each([
    ['a file URL', 'file:///app/src/module.ts'],
    ['a directory path', '/app/src'],
  ])('given %s as the base, when a path is resolved, then it is relative to that directory', (_name, base) => {
    const result = resolvePath(base, 'data.json');

    expect(result).toBe('/app/src/data.json');
  });

  it('given a URL with another protocol as the base, when a path is resolved, then it throws', () => {
    expect(() => resolvePath('https://example.com/module.ts', 'data.json')).toThrow();
  });

  // MARK: - removePath

  it('given a missing path, when it is removed, then nothing happens', () => {
    const missing = path.join(sandbox, 'missing');

    expect(() => removePath(missing)).not.toThrow();
  });

  it('given a missing path and force off, when it is removed, then it throws', () => {
    const missing = path.join(sandbox, 'missing');

    expect(() => removePath(missing, { force: false })).toThrow();
  });

  it('given a missing path, when it is removed asynchronously, then it resolves', async () => {
    const missing = path.join(sandbox, 'missing');

    const promise = removePathAsync(missing);

    await expect(promise).resolves.toBeUndefined();
  });

  it('given a missing path and force off, when it is removed asynchronously, then it rejects', async () => {
    const missing = path.join(sandbox, 'missing');

    const promise = removePathAsync(missing, { force: false });

    await expect(promise).rejects.toThrow();
  });

  // MARK: - resolveDirectory

  it('given an existing directory, when it is resolved, then it returns its path', () => {
    const result = resolveDirectory(sandbox);

    expect(result).toBe(sandbox);
  });

  it.each([
    ['a missing path', 'missing'],
    ['a file', 'notes.txt'],
  ])('given %s, when it is resolved as a directory, then it throws', (_name, name) => {
    createFile(path.join(sandbox, 'notes.txt'), 'content');

    expect(() => resolveDirectory(path.join(sandbox, name))).toThrow();
  });

  it('given an existing directory, when it is resolved asynchronously, then it returns its path', async () => {
    const result = await resolveDirectoryAsync(sandbox);

    expect(result).toBe(sandbox);
  });

  it.each([
    ['a missing path', 'missing'],
    ['a file', 'notes.txt'],
  ])('given %s, when it is resolved as a directory asynchronously, then it rejects', async (_name, name) => {
    createFile(path.join(sandbox, 'notes.txt'), 'content');

    const promise = resolveDirectoryAsync(path.join(sandbox, name));

    await expect(promise).rejects.toThrow();
  });

  // MARK: - createDirectory

  it('given a nested name with a dot, when a directory is created, then it exists', () => {
    const result = createDirectory(path.join(sandbox, 'releases', 'v1.2'));

    expect(fs.statSync(result).isDirectory()).toBe(true);
  });
});
