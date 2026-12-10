import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';

import {
  type PackageIdentity,
  type WorkspacePackage,
  getErrorMessage,
  loadPublicPackages,
  loadPublishedPackages,
  root,
  summaryPath,
} from './shared.ts';

const PACK_DIRECTORY_PREFIX = 'release-pack-';

type FailedPackage = PackageIdentity & {
  error: string;
};

type SkippedPackage = PackageIdentity & {
  reason: string;
};

type PublishSummary = {
  publishedPackages: PackageIdentity[];
  failedPackages: FailedPackage[];
  skippedPackages: SkippedPackage[];
};

const summary: PublishSummary = {
  publishedPackages: [],
  failedPackages: [],
  skippedPackages: [],
};

try {
  await writeSummary();

  const packages = sortByDependencies(await loadPublicPackages());

  await packPackages(packages);

  for (const pkg of packages) {
    await releasePackage(pkg);
    await writeSummary();
  }

  printSummary();

  if (summary.failedPackages.length > 0 || summary.skippedPackages.length > 0) process.exitCode = 1;
} catch (error) {
  const message = getErrorMessage(error);

  console.error(`::error title=Release failed::${message.replaceAll('\n', ' ')}`);
  console.error(`Release failed: ${message}`);

  process.exitCode = 1;
}

function sortByDependencies(packages: WorkspacePackage[]): WorkspacePackage[] {
  const pending = [...packages];
  const sorted: WorkspacePackage[] = [];

  while (pending.length > 0) {
    const index = pending.findIndex((pkg) => !dependsOnAny(pkg, pending));

    if (index < 0) throw new Error(`Workspace dependency cycle: ${pending.map((pkg) => pkg.name).join(', ')}`);

    sorted.push(...pending.splice(index, 1));
  }

  return sorted;
}

function dependsOnAny(pkg: WorkspacePackage, packages: WorkspacePackage[]): boolean {
  return packages.some((other) => pkg.dependencyNames.includes(other.name));
}

async function packPackages(packages: WorkspacePackage[]): Promise<void> {
  const destination = await mkdtemp(path.join(tmpdir(), PACK_DIRECTORY_PREFIX));

  try {
    for (const pkg of packages) await packPackage(pkg, destination);
  } finally {
    await rm(destination, { recursive: true, force: true });
  }
}

async function packPackage(pkg: WorkspacePackage, destination: string): Promise<void> {
  const identity = formatIdentity(pkg);

  console.log(`\nPacking ${identity}...\n`);

  try {
    await run('pnpm', ['--filter', pkg.name, 'pack', '--pack-destination', destination]);
  } catch (error) {
    throw new Error(`${identity} failed to pack: ${getErrorMessage(error)}`);
  }
}

async function releasePackage(pkg: WorkspacePackage): Promise<void> {
  const skipReason = findSkipReason(pkg);

  if (skipReason) {
    skipPackage(pkg, skipReason);
    return;
  }

  await publishPackage(pkg);
}

function findSkipReason(pkg: WorkspacePackage): string | undefined {
  for (const name of pkg.dependencyNames) {
    if (summary.failedPackages.some((item) => item.name === name)) return `${name} failed`;
    if (summary.skippedPackages.some((item) => item.name === name)) return `${name} was skipped`;
  }

  return undefined;
}

function skipPackage(pkg: WorkspacePackage, reason: string): void {
  summary.skippedPackages.push({
    name: pkg.name,
    version: pkg.version,
    reason: reason,
  });

  console.error(`::error title=Publish skipped::${formatIdentity(pkg)} skipped: ${reason}.`);
}

async function publishPackage(pkg: WorkspacePackage): Promise<void> {
  const identity = formatIdentity(pkg);

  console.log(`\nPublishing ${identity}...\n`);

  await rm(summaryPath, { force: true });

  try {
    await run('pnpm', ['--filter', pkg.name, 'publish', '--no-git-checks', '--report-summary']);

    const publishedPackages = await loadPublishedPackages();
    const published = publishedPackages.some((item) => item.name === pkg.name && item.version === pkg.version);

    if (!published) {
      console.log(`− ${identity} is already published`);
      return;
    }

    summary.publishedPackages.push({
      name: pkg.name,
      version: pkg.version,
    });

    console.log(`✓ Published ${identity}`);
  } catch (error) {
    summary.failedPackages.push({
      name: pkg.name,
      version: pkg.version,
      error: getErrorMessage(error),
    });

    console.error(`::error title=Publish failed::${identity} failed to publish.`);
  }
}

async function writeSummary(): Promise<void> {
  await writeFile(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
}

function printSummary(): void {
  const lines = [
    ...summary.publishedPackages.map((pkg) => `✓ ${formatIdentity(pkg)}`),
    ...summary.failedPackages.map((pkg) => `✗ ${formatIdentity(pkg)}`),
    ...summary.skippedPackages.map((pkg) => `− ${formatIdentity(pkg)} (skipped: ${pkg.reason})`),
  ];

  console.log('\nRelease summary:\n');
  console.log(lines.length > 0 ? lines.join('\n') : 'No packages were published.');
}

function formatIdentity(pkg: PackageIdentity): string {
  return `${pkg.name}@${pkg.version}`;
}

async function run(command: string, args: string[]): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      env: process.env,
      stdio: 'inherit',
    });

    child.on('error', reject);

    child.on('close', (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(signal ? `${command} terminated by signal ${signal}.` : `${command} exited with code ${code}.`));
    });
  });
}
