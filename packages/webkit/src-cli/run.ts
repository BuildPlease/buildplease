import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { type EnvironmentDefinition, resolveEnvironment } from '@buildplease/core/node';
import { createEnvironmentModule } from '@internal/node/configuration/create-environment-module';
import { createPublicConfigurationModule } from '@internal/node/configuration/create-public-configuration-module';
import { isWebKitConfiguration } from '@internal/node/configuration/is-webkit-configuration';
import type { WebKitConfiguration } from '@node/configuration';
import { createJiti } from 'jiti';

const CONFIGURATION_FILE = 'environment.config.ts';
const OUTPUT_DIRECTORY = '.webkit';

const HELP = [
  'Usage:',
  '  webkit build --env <environment> [--dir <directory>]',
  '',
  'Commands:',
  '  build   Generate the environment and public configuration modules with their TypeScript declarations.',
  '',
  'Variables already set in this process take precedence over the env file.',
].join('\n');

interface BuildOptions {
  readonly dir: string;
  readonly environment: string;
}

export async function runMain(argv: readonly string[]): Promise<number> {
  const command = argv[0];
  if (command === undefined || command === '--help' || command === '-h') {
    process.stdout.write(`${HELP}\n`);
    return 0;
  }
  if (command !== 'build') throw new Error(`${HELP}\nUnknown command "${command}".`);

  const options = parseBuildOptions(argv.slice(1));
  const configuration = await loadConfiguration(options.dir);
  const environment = resolveEnvironment(configuration.environments, options.environment);
  loadEnvironmentFile(options.dir, configuration.environments[environment.name]);

  const outputDir = join(options.dir, OUTPUT_DIRECTORY);
  mkdirSync(outputDir, { recursive: true });
  await createPublicConfigurationModule(configuration.public, environment, outputDir);
  createEnvironmentModule(configuration.environments, environment, outputDir);
  process.stdout.write(`Generated ${outputDir}\n`);
  return 0;
}

function loadEnvironmentFile(dir: string, definition: EnvironmentDefinition | undefined): void {
  if (definition?.file === undefined) return;

  const path = resolve(dir, definition.fileDir ?? '.', definition.file);
  if (!existsSync(path)) throw new Error(`Environment file "${path}" does not exist.`);

  process.loadEnvFile(path);
}

async function loadConfiguration(dir: string): Promise<WebKitConfiguration> {
  const path = resolve(dir, CONFIGURATION_FILE);
  if (!existsSync(path) || !statSync(path).isFile()) throw new Error(`Missing configuration file: ${path}`);

  const jiti = createJiti(dir, {
    interopDefault: true,
    extensions: ['.ts'],
    tsconfigPaths: true,
  });
  const configuration: unknown = await jiti.import(path, { default: true });
  if (!isWebKitConfiguration(configuration)) throw new Error(`Invalid configuration: ${path}`);

  return configuration;
}

export function parseBuildOptions(args: readonly string[]): BuildOptions {
  let dir = process.cwd();
  let environment: string | undefined;

  for (let index = 0; index < args.length; index += 2) {
    const option = args[index];
    if (option !== '--dir' && option !== '--env') {
      throw new Error(`Unknown build option: ${option}`);
    }

    const value = args[index + 1];
    if (value === undefined || !value.trim() || value.startsWith('--')) {
      throw new Error(`Missing value for ${option}`);
    }

    if (option === '--dir') {
      dir = resolve(process.cwd(), value);
    } else {
      environment = value;
    }
  }

  if (environment === undefined) throw new Error('build: --env <environment> is required.');

  return { dir: dir, environment: environment };
}
