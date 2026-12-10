import { type Build, isNonEmptyString, isRecord } from '@buildplease/core';
import { validate as validateUUID } from 'uuid';

import { APIKIT_BUILD_MODULE } from './apikit-output';
import { resolveRootDir } from './load-module';
import { loadPreparedModule } from './prepared-module';

export interface LoadBuildOptions {
  readonly dir?: string;
}

export async function loadBuild(options: LoadBuildOptions = {}): Promise<Build> {
  const rootDir = resolveRootDir(options.dir);
  const module = await loadPreparedModule(rootDir, APIKIT_BUILD_MODULE, 'Prepared build');

  return readBuild(module);
}

function readBuild(input: unknown): Build {
  if (!isRecord(input) || !isRecord(input.Build)) {
    throw new Error('Prepared build is invalid.');
  }

  const build = input.Build;
  const name = build.name;

  if (
    !isRecord(name) ||
    !isNonEmptyString(name.original) ||
    !isNonEmptyString(name.base) ||
    !isNonEmptyString(build.version) ||
    !isNonEmptyString(build.id) ||
    !validateUUID(build.id) ||
    !isISODate(build.createdAt)
  ) {
    throw new Error('Prepared build is invalid.');
  }

  return {
    name: {
      original: name.original,
      base: name.base,
    },
    version: build.version,
    id: build.id,
    createdAt: build.createdAt,
  };
}

function isISODate(input: unknown): input is string {
  if (!isNonEmptyString(input)) return false;

  const date = new Date(input);

  return !Number.isNaN(date.getTime()) && date.toISOString() === input;
}
