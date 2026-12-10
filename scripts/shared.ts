import { execFile as execFileCallback } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { promisify } from 'node:util';

const execFile = promisify(execFileCallback);

const CAPTURE_MAX_BUFFER_BYTES = 16 * 1024 * 1024;
const PUBLISHED_DEPENDENCY_FIELDS = ['dependencies', 'optionalDependencies', 'peerDependencies'] as const;

export const root = process.cwd();
export const summaryPath = path.resolve(root, 'pnpm-publish-summary.json');

export type PackageIdentity = {
  name: string;
  version: string;
};

export type WorkspacePackage = PackageIdentity & {
  directory: string;
  dependencyNames: string[];
};

export async function loadPublicPackages(): Promise<WorkspacePackage[]> {
  const packages: WorkspacePackage[] = [];

  for (const directory of await listWorkspaceDirectories()) {
    const manifest = await loadManifest(directory);
    if (manifest.private === true) continue;

    packages.push(resolvePublicPackage(directory, manifest));
  }

  return packages;
}

export async function loadPublishedPackages(): Promise<PackageIdentity[]> {
  const summary = await loadJson(summaryPath);

  if (!isRecord(summary) || !Array.isArray(summary.publishedPackages)) {
    throw new Error('Publish summary is missing publishedPackages.');
  }

  return summary.publishedPackages.map(resolvePackageIdentity);
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function runCapture(command: string, args: string[]): Promise<string> {
  try {
    const { stdout } = await execFile(command, args, {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: CAPTURE_MAX_BUFFER_BYTES,
    });

    return stdout.trim();
  } catch (error) {
    throw new Error(`${command} ${args.join(' ')} failed: ${getErrorMessage(error)}`);
  }
}

async function listWorkspaceDirectories(): Promise<string[]> {
  const output = await runCapture('pnpm', ['ls', '-r', '--depth', '-1', '--parseable']);

  return output
    .split('\n')
    .map((value) => value.trim())
    .filter(Boolean)
    .map((directory) => path.resolve(directory))
    .filter((directory) => directory !== root);
}

async function loadManifest(directory: string): Promise<Record<string, unknown>> {
  const manifest = await loadJson(path.join(directory, 'package.json'));

  if (!isRecord(manifest)) throw new Error(`Invalid package manifest: ${path.relative(root, directory)}`);

  return manifest;
}

function resolvePublicPackage(directory: string, manifest: Record<string, unknown>): WorkspacePackage {
  const relativeDirectory = path.relative(root, directory);

  if (typeof manifest.name !== 'string' || typeof manifest.version !== 'string') {
    throw new Error(`Invalid package manifest: ${relativeDirectory}`);
  }

  return {
    name: manifest.name,
    version: manifest.version,
    directory: relativeDirectory,
    dependencyNames: listDependencyNames(manifest),
  };
}

function listDependencyNames(manifest: Record<string, unknown>): string[] {
  const names = PUBLISHED_DEPENDENCY_FIELDS.flatMap((field) => {
    const dependencies = manifest[field];
    return isRecord(dependencies) ? Object.keys(dependencies) : [];
  });

  return [...new Set(names)];
}

function resolvePackageIdentity(value: unknown): PackageIdentity {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.version !== 'string') {
    throw new Error('Publish summary contains an invalid package.');
  }

  return {
    name: value.name,
    version: value.version,
  };
}

async function loadJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, 'utf8'));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
