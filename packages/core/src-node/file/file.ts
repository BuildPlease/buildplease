import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface RemovePathOptions {
  readonly recursive?: boolean;
  readonly force?: boolean;
  readonly cleanOnly?: boolean;
}

const FILE_PROTOCOL = 'file:';
const MISSING_PATH_CODE = 'ENOENT';
const ENCODING = 'utf8';
const EMPTY_FILE_LENGTH = 0;
const REMOVE_RETRY_COUNT = 3;
const REMOVE_RETRY_DELAY_MS = 100;

// MARK: - Paths

/**
 * Resolve `relative` against `base`, unless `relative` is already absolute,
 * in which case just normalize and return it.
 *
 * @param {string} base
 *   A `file://` URL or filesystem path to serve as the base.
 * @param {string} relative
 *   A relative path (e.g. `./foo` or `../bar`) or an absolute filesystem path.
 * @returns {string}
 *   The resulting absolute (normalized) filesystem path.
 * @throws {Error}
 *   If `base` is a URL with another protocol than `file:`.
 */
export function resolvePath(base: string, relative: string): string {
  if (path.isAbsolute(relative)) return path.normalize(relative);

  return path.resolve(resolveBaseDirectory(base), relative);
}

/**
 * Resolves an existing directory.
 *
 * @param {string} target
 *   Directory path (relative or absolute).
 * @returns {string}
 *   The absolute, resolved path.
 * @throws {Error}
 *   If the path does not exist or is not a directory.
 */
export function resolveDirectory(target: string): string {
  const absolutePath = resolveFromWorkingDirectory(target);

  assertDirectory(absolutePath, findStats(absolutePath));

  return absolutePath;
}

/**
 * Resolves an existing directory.
 *
 * @async
 * @param target - Directory path (relative or absolute).
 * @returns Absolute resolved path.
 * @throws {Error} If the path does not exist or is not a directory.
 */
export async function resolveDirectoryAsync(target: string): Promise<string> {
  const absolutePath = resolveFromWorkingDirectory(target);

  assertDirectory(absolutePath, await findStatsAsync(absolutePath));

  return absolutePath;
}

// MARK: - Removal

/**
 * Remove or clean a file or directory.
 *
 * @param {string} target
 *   File or directory path (relative or absolute).
 * @param {RemovePathOptions} [options]
 *   Removal options.
 * @param {boolean} [options.recursive=true]
 *   Recurse into subdirectories when deleting a directory.
 * @param {boolean} [options.force=true]
 *   Ignore “not found” errors.
 * @param {boolean} [options.cleanOnly=false]
 *   When true:
 *     - For a directory: delete its contents but leave the directory itself.
 *     - For a file: truncate it without deleting the file.
 * @throws {Error}
 *   If the path does not exist and `force` is false.
 */
export function removePath(target: string, options: RemovePathOptions = {}): void {
  const absolutePath = resolveFromWorkingDirectory(target);
  const removal = resolveRemoveOptions(options);
  const stats = removal.force ? findStats(absolutePath) : fs.statSync(absolutePath);

  if (stats === undefined) return;
  if (removal.cleanOnly && stats.isDirectory()) return removeEntries(absolutePath, removal);
  if (removal.cleanOnly && stats.isFile()) return fs.truncateSync(absolutePath, EMPTY_FILE_LENGTH);

  fs.rmSync(absolutePath, makeRemoveOptions(stats, removal));
}

/**
 * Remove or clean a file or directory.
 *
 * @async
 * @param target - File or directory path (relative or absolute).
 * @param options - Removal options.
 * @param [options.recursive=true] - Recurse into subdirectories when deleting a directory.
 * @param [options.force=true] - Ignore “not found” errors (i.e. don’t throw if the path doesn’t exist).
 * @param [options.cleanOnly=false] - If true:
 *   - For a directory: delete its contents but leave the directory itself.
 *   - For a file: truncate it (empty its contents) without deleting the file.
 * @throws {Error} If the path does not exist and `force` is false.
 */
export async function removePathAsync(target: string, options: RemovePathOptions = {}): Promise<void> {
  const absolutePath = resolveFromWorkingDirectory(target);
  const removal = resolveRemoveOptions(options);
  const stats = removal.force ? await findStatsAsync(absolutePath) : await fsp.stat(absolutePath);

  if (stats === undefined) return;
  if (removal.cleanOnly && stats.isDirectory()) return removeEntriesAsync(absolutePath, removal);
  if (removal.cleanOnly && stats.isFile()) return fsp.truncate(absolutePath, EMPTY_FILE_LENGTH);

  await fsp.rm(absolutePath, makeRemoveOptions(stats, removal));
}

// MARK: - Creation

/**
 * Creates a directory and its missing parents.
 *
 * @param {string} target
 *   The path to the directory (relative or absolute).
 * @returns {string}
 *   The absolute path to the directory.
 * @throws {Error}
 *   If a file already exists at that path or one of its parents.
 */
export function createDirectory(target: string): string {
  const absolutePath = resolveFromWorkingDirectory(target);

  fs.mkdirSync(absolutePath, { recursive: true });

  return absolutePath;
}

/**
 * Creates a directory and its missing parents.
 *
 * @async
 * @param target - The path to the directory.
 * @returns Absolute path to the directory.
 * @throws {Error} If a file already exists at that path or one of its parents.
 */
export async function createDirectoryAsync(target: string): Promise<string> {
  const absolutePath = resolveFromWorkingDirectory(target);

  await fsp.mkdir(absolutePath, { recursive: true });

  return absolutePath;
}

/**
 * Creates a file if it doesn't exist, and optionally seeds/appends content.
 * The parent directory must exist.
 *
 * @param {string} target
 *   Path to the file (relative or absolute).
 * @param {string} [content='']
 *   Optional string to write into the file (appended if it already exists).
 * @returns {string}
 *   The absolute path to the file.
 * @throws {Error}
 *   If the parent directory does not exist, the path exists but is not a file, or writing fails.
 */
export function createFile(target: string, content: string = ''): string {
  const absolutePath = resolveFromWorkingDirectory(target);

  resolveDirectory(path.dirname(absolutePath));

  const stats = findStats(absolutePath);

  if (stats === undefined) {
    fs.writeFileSync(absolutePath, content, ENCODING);
    return absolutePath;
  }

  assertFile(absolutePath, stats);

  if (content) fs.appendFileSync(absolutePath, content, ENCODING);

  return absolutePath;
}

/**
 * Creates a file if it doesn't exist, and optionally seeds/appends content.
 * The parent directory must exist.
 *
 * @async
 * @param target - Path to the file (relative or absolute).
 * @param content - Optional string to write into the file (appended if exists).
 * @returns Absolute path to the file.
 * @throws {Error} If the parent directory does not exist, the path exists but is not a file, or writing fails.
 */
export async function createFileAsync(target: string, content: string = ''): Promise<string> {
  const absolutePath = resolveFromWorkingDirectory(target);

  await resolveDirectoryAsync(path.dirname(absolutePath));

  const stats = await findStatsAsync(absolutePath);

  if (stats === undefined) {
    await fsp.writeFile(absolutePath, content, ENCODING);
    return absolutePath;
  }

  assertFile(absolutePath, stats);

  if (content) await fsp.appendFile(absolutePath, content, ENCODING);

  return absolutePath;
}

// MARK: - Private

function resolveBaseDirectory(base: string): string {
  if (path.isAbsolute(base) || !URL.canParse(base)) return base;

  const url = new URL(base);

  if (url.protocol !== FILE_PROTOCOL) throw new Error(`Unsupported base URL: ${base}`);

  return path.dirname(fileURLToPath(url));
}

function resolveFromWorkingDirectory(target: string): string {
  return resolvePath(process.cwd(), target);
}

function resolveRemoveOptions(options: RemovePathOptions): Required<RemovePathOptions> {
  return {
    recursive: options.recursive ?? true,
    force: options.force ?? true,
    cleanOnly: options.cleanOnly ?? false,
  };
}

function makeRemoveOptions(stats: fs.Stats, removal: Required<RemovePathOptions>): fs.RmOptions {
  return {
    recursive: stats.isDirectory() && removal.recursive,
    force: removal.force,
    maxRetries: REMOVE_RETRY_COUNT,
    retryDelay: REMOVE_RETRY_DELAY_MS,
  };
}

function removeEntries(directory: string, removal: Required<RemovePathOptions>): void {
  for (const entry of fs.readdirSync(directory)) {
    fs.rmSync(path.join(directory, entry), { recursive: removal.recursive, force: removal.force });
  }
}

async function removeEntriesAsync(directory: string, removal: Required<RemovePathOptions>): Promise<void> {
  for (const entry of await fsp.readdir(directory)) {
    await fsp.rm(path.join(directory, entry), { recursive: removal.recursive, force: removal.force });
  }
}

function assertDirectory(absolutePath: string, stats: fs.Stats | undefined): void {
  if (stats === undefined) throw new Error(`Directory not found: ${absolutePath}`);
  if (!stats.isDirectory()) throw new Error(`Not a directory: ${absolutePath}`);
}

function assertFile(absolutePath: string, stats: fs.Stats): void {
  if (!stats.isFile()) throw new Error(`Not a file: ${absolutePath}`);
}

function findStats(absolutePath: string): fs.Stats | undefined {
  try {
    return fs.statSync(absolutePath);
  } catch (error) {
    if (isMissingPathError(error)) return undefined;
    throw error;
  }
}

async function findStatsAsync(absolutePath: string): Promise<fs.Stats | undefined> {
  try {
    return await fsp.stat(absolutePath);
  } catch (error) {
    if (isMissingPathError(error)) return undefined;
    throw error;
  }
}

function isMissingPathError(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === MISSING_PATH_CODE;
}
