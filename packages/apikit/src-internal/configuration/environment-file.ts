import fs from 'node:fs';
import path from 'node:path';

import { isNonEmptyString, isRecord } from '@buildplease/core';
import type { EnvironmentDefinition } from '@buildplease/core/node';
import dotenvx from '@dotenvx/dotenvx';

import { APIKIT_ENVIRONMENT_FILE_MODULE } from './apikit-output';
import { loadPreparedModule } from './prepared-module';

const CURRENT_DIRECTORY = '.';
const PREPARED_LABEL = 'Prepared environment file';

export type PreparedEnvironmentFiles = Readonly<Record<string, string>>;

export function makeEnvironmentFilePath(environment: EnvironmentDefinition): string | undefined {
  const file = environment.file?.trim();
  if (!file) return undefined;

  return path.posix.join(environment.fileDir?.trim() || CURRENT_DIRECTORY, file);
}

export async function loadPreparedEnvironmentFiles(rootDir: string): Promise<PreparedEnvironmentFiles> {
  const module = await loadPreparedModule(rootDir, APIKIT_ENVIRONMENT_FILE_MODULE, PREPARED_LABEL);

  if (!isRecord(module) || !isRecord(module.EnvironmentFiles)) {
    throw new Error(`${PREPARED_LABEL} is invalid.`);
  }

  const files = module.EnvironmentFiles;

  if (!Object.values(files).every(isNonEmptyString)) {
    throw new Error(`${PREPARED_LABEL} is invalid.`);
  }

  return files as PreparedEnvironmentFiles;
}

export function loadEnvironmentFile(rootDir: string, file: string | undefined): void {
  if (file === undefined) return;

  const filePath = path.resolve(rootDir, file);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Environment file "${filePath}" does not exist.`);
  }

  const result = dotenvx.config({
    path: filePath,
    overload: false,
    quiet: true,
  });

  if (result.error) {
    throw new Error(`Environment file "${filePath}" cannot be loaded.`, { cause: result.error });
  }
}
