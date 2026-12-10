import { readdir, realpath, rm, stat } from 'node:fs/promises';
import path from 'node:path';

import { Console } from '@buildplease/core/node';
import { loadDevKitConfig, resolveDevKitConfig } from '@src-internal/configuration';

const cli = new Console();

const PACKAGE_MANIFEST = 'package.json';
const ROOT_DIRECTORIES = ['.turbo'] as const;

interface CleanResult {
  readonly deletedCount: number;
  readonly skippedCount: number;
}

async function directoryExists(pathName: string): Promise<boolean> {
  try {
    const result = await stat(pathName);
    return result.isDirectory();
  } catch {
    return false;
  }
}

async function fileExists(pathName: string): Promise<boolean> {
  try {
    const result = await stat(pathName);
    return result.isFile();
  } catch {
    return false;
  }
}

async function listDirectories(pathName: string): Promise<readonly string[]> {
  try {
    const entries = await readdir(pathName, { withFileTypes: true });
    const directories: string[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      directories.push(path.join(pathName, entry.name));
    }

    return directories;
  } catch {
    return [];
  }
}

async function listNestedPackages(projectPath: string): Promise<readonly string[]> {
  const directories = await listDirectories(projectPath);
  const packages: string[] = [];

  for (const directory of directories) {
    if (!(await fileExists(path.join(directory, PACKAGE_MANIFEST)))) continue;
    packages.push(directory);
  }

  return packages;
}

function displayPath(pathName: string): string {
  return path.relative(process.cwd(), pathName) || '.';
}

interface CleanProject {
  readonly path: string;
  readonly directories: readonly string[];
}

function assertInsideDirectory(root: string, candidate: string): void {
  const relative = path.relative(root, candidate);

  if (!relative || path.isAbsolute(relative) || relative === '..' || relative.startsWith(`..${path.sep}`)) {
    throw new Error(`Clean path outside allowed directory: ${candidate} (root: ${root})`);
  }
}

function resolveCleanPath(root: string, name: string): string {
  if (path.isAbsolute(name)) throw new Error(`Clean path must be relative: ${name}`);

  const candidate = path.resolve(root, name);
  assertInsideDirectory(root, candidate);
  return candidate;
}

async function validateCleanPath(root: string, candidate: string): Promise<void> {
  let actualPath: string;

  try {
    actualPath = await realpath(candidate);
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') return;
    throw error;
  }

  assertInsideDirectory(await realpath(root), actualPath);
}

async function planProject(projectPath: string, directories: readonly string[]): Promise<CleanProject> {
  for (const name of directories) {
    await validateCleanPath(projectPath, resolveCleanPath(projectPath, name));
  }

  return { path: projectPath, directories: directories };
}

async function cleanProject(project: CleanProject): Promise<CleanResult> {
  const { path: projectPath, directories } = project;
  cli.info(`Cleaning ${displayPath(projectPath)}`);

  let deletedCount = 0;
  let skippedCount = 0;

  for (const folderName of directories) {
    const folderPath = resolveCleanPath(projectPath, folderName);
    const exists = await directoryExists(folderPath);

    if (!exists) {
      cli.log(`  skip ${folderName}`);
      skippedCount += 1;
      continue;
    }

    await validateCleanPath(projectPath, folderPath);
    await rm(folderPath, { recursive: true, force: true });
    cli.success(`  deleted ${folderName}`);
    deletedCount += 1;
  }

  if (deletedCount === 0) {
    cli.log('  nothing to clean');
  }

  return { deletedCount: deletedCount, skippedCount: skippedCount };
}

async function planPackageTree(projectPath: string, directories: readonly string[]): Promise<CleanProject[]> {
  const projects = [await planProject(projectPath, directories)];

  for (const nestedPath of await listNestedPackages(projectPath)) {
    projects.push(...(await planPackageTree(nestedPath, directories)));
  }

  return projects;
}

function sumCounts(results: readonly CleanResult[], key: keyof CleanResult): number {
  return results.reduce((total, result) => total + result[key], 0);
}

export async function clean(): Promise<void> {
  const loaded = await loadDevKitConfig();
  const config = resolveDevKitConfig(loaded.config);

  const root = await realpath(loaded.rootDir);
  const projects = [await planProject(root, ROOT_DIRECTORIES)];

  for (const name of config.clean.directories) {
    resolveCleanPath(root, name);
  }

  for (const target of config.clean.targets) {
    const targetPath = resolveCleanPath(root, target);
    await validateCleanPath(root, targetPath);

    for (const projectPath of await listDirectories(targetPath)) {
      await validateCleanPath(root, projectPath);
      projects.push(...(await planPackageTree(projectPath, config.clean.directories)));
    }
  }

  cli.start('Cleaning build artifacts');

  const results: CleanResult[] = [];
  for (const project of projects) {
    results.push(await cleanProject(project));
  }

  const deletedCount = sumCounts(results, 'deletedCount');
  const skippedCount = sumCounts(results, 'skippedCount');

  cli.success(`Clean complete. Deleted: ${deletedCount}. Skipped: ${skippedCount}.`);
}
