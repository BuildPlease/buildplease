import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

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

  it('resolves against the directory of a file URL and rejects other URLs', () => {
    const base = pathToFileURL(path.join(sandbox, 'module.ts')).href;

    expect(resolvePath(base, 'data.json')).toBe(path.join(sandbox, 'data.json'));
    expect(resolvePath(sandbox, 'data.json')).toBe(path.join(sandbox, 'data.json'));
    expect(() => resolvePath('https://example.com/module.ts', 'data.json')).toThrow(
      'Unsupported base URL: https://example.com/module.ts',
    );
  });

  it('throws for a missing path only when force is false', async () => {
    const missing = path.join(sandbox, 'missing');

    expect(() => removePath(missing)).not.toThrow();
    await expect(removePathAsync(missing)).resolves.toBeUndefined();
    expect(() => removePath(missing, { force: false })).toThrow('ENOENT');
    await expect(removePathAsync(missing, { force: false })).rejects.toThrow('ENOENT');
  });

  it('resolves only existing directories, in both forms', async () => {
    const file = createFile(path.join(sandbox, 'notes.txt'), 'content');
    const missing = path.join(sandbox, 'missing');

    expect(resolveDirectory(sandbox)).toBe(sandbox);
    await expect(resolveDirectoryAsync(sandbox)).resolves.toBe(sandbox);
    expect(() => resolveDirectory(missing)).toThrow(`Directory not found: ${missing}`);
    await expect(resolveDirectoryAsync(missing)).rejects.toThrow(`Directory not found: ${missing}`);
    expect(() => resolveDirectory(file)).toThrow(`Not a directory: ${file}`);
    await expect(resolveDirectoryAsync(file)).rejects.toThrow(`Not a directory: ${file}`);
  });

  it('creates nested directories, also when the name has a dot', () => {
    const directory = createDirectory(path.join(sandbox, 'releases', 'v1.2'));

    expect(fs.statSync(directory).isDirectory()).toBe(true);
  });
});
