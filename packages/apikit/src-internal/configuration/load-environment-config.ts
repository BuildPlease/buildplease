import fs from 'node:fs';

import { type ConfigurationDefinition, isConfigurationDefinition, resolvePath } from '@buildplease/core/node';

import { importModule, resolveRootDir } from './load-module';

const ENVIRONMENT_CONFIG_FILE = 'environment.config.ts';

export interface LoadEnvironmentConfigOptions {
  readonly dir?: string;
}

export interface LoadedConfig<Config extends ConfigurationDefinition = ConfigurationDefinition> {
  readonly config: Config;
  readonly configFilePath: string;
  readonly rootDir: string;
}

export async function loadEnvironmentConfig<Config extends ConfigurationDefinition = ConfigurationDefinition>(
  options: LoadEnvironmentConfigOptions = {},
): Promise<LoadedConfig<Config>> {
  return loadEnvironmentConfigInternal<Config>(options);
}

async function loadEnvironmentConfigInternal<Config extends ConfigurationDefinition>(
  options: LoadEnvironmentConfigOptions,
): Promise<LoadedConfig<Config>> {
  const rootDir = resolveRootDir(options.dir);

  try {
    const configFilePath = resolvePath(rootDir, ENVIRONMENT_CONFIG_FILE);

    if (!fs.existsSync(configFilePath)) {
      throw new Error(`Config file "${configFilePath}" does not exist.`);
    }

    const config = await importModule(rootDir, configFilePath, { default: true });

    if (!isConfigurationDefinition(config)) {
      throw new Error(`Environment config is invalid (${configFilePath}).`);
    }

    return {
      config: config as Config,
      configFilePath: configFilePath,
      rootDir: rootDir,
    };
  } catch (error) {
    throw makeLoadError(error);
  }
}

function makeLoadError(error: unknown): Error {
  return new Error(`Failed to load environment.config.ts: ${error instanceof Error ? error.message : String(error)}`, {
    cause: error,
  });
}
