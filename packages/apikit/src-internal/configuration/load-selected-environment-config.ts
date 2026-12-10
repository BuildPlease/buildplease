import type { Environment } from '@buildplease/core';
import {
  type ConfigurationDefinition,
  type EnvironmentFromRegistry,
  type EnvironmentRegistry,
  resolveEnvironment,
} from '@buildplease/core/node';

import {
  type PreparedEnvironmentFiles,
  loadEnvironmentFile,
  loadPreparedEnvironmentFiles,
  makeEnvironmentFilePath,
} from './environment-file';
import { type LoadedConfig, type LoadEnvironmentConfigOptions, loadEnvironmentConfig } from './load-environment-config';
import { resolveRootDir } from './load-module';
import { loadPreparedEnvironments } from './prepared-environment';
import { readSelectedEnvironmentName } from './selection';

export interface LoadedEnvironmentConfig<
  Config extends ConfigurationDefinition = ConfigurationDefinition,
> extends LoadedConfig<Config> {
  readonly environment: EnvironmentFromRegistry<Config['environments']>;
}

interface PreparedEnvironmentSetup {
  readonly environments: Readonly<Record<string, Environment>>;
  readonly files: PreparedEnvironmentFiles;
}

export async function loadSelectedEnvironmentConfig<Config extends ConfigurationDefinition = ConfigurationDefinition>(
  options: LoadEnvironmentConfigOptions = {},
): Promise<LoadedEnvironmentConfig<Config>> {
  const environmentName = readSelectedEnvironmentName();
  const rootDir = resolveRootDir(options.dir);
  const prepared: PreparedEnvironmentSetup = {
    environments: await loadPreparedEnvironments(rootDir),
    files: await loadPreparedEnvironmentFiles(rootDir),
  };

  const preparedEnvironment = prepared.environments[environmentName];
  if (!preparedEnvironment) throw new Error(`Environment "${environmentName}" is not configured.`);

  loadEnvironmentFile(rootDir, prepared.files[environmentName]);

  const loaded = await loadEnvironmentConfig<Config>({ dir: rootDir });
  validatePreparedEnvironments(loaded.config.environments, prepared);

  return {
    ...loaded,
    environment: preparedEnvironment as EnvironmentFromRegistry<Config['environments']>,
  };
}

function validatePreparedEnvironments(source: EnvironmentRegistry, prepared: PreparedEnvironmentSetup): void {
  const sourceEntries = Object.entries(source);
  const preparedNames = Object.keys(prepared.environments);

  if (sourceEntries.length !== preparedNames.length) throw makeStaleEnvironmentError();

  for (const [name, definition] of sourceEntries) {
    const sourceEnvironment = resolveEnvironment(source, name);
    const preparedEnvironment = prepared.environments[name];

    if (
      !preparedEnvironment ||
      preparedEnvironment.name !== sourceEnvironment.name ||
      preparedEnvironment.alias !== sourceEnvironment.alias ||
      prepared.files[name] !== makeEnvironmentFilePath(definition)
    ) {
      throw makeStaleEnvironmentError();
    }
  }
}

function makeStaleEnvironmentError(): Error {
  return new Error('Prepared environments do not match configured environments.');
}
