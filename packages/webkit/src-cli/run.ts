import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

import { createPublicConfigurationModule } from '@internal/node/configuration/create-public-configuration-module';
import { isWebKitConfiguration } from '@internal/node/configuration/is-webkit-configuration';
import type { WebKitConfiguration } from '@node/configuration';
import { createJiti } from 'jiti';

const CONFIGURATION_FILE = 'environment.config.ts';

const HELP = [
  'Usage:',
  '  webkit build [--dir <directory>] [--env-file <file>]',
  '',
  'Commands:',
  '  build   Generate the public configuration module and its TypeScript declaration.',
  '',
  'No run command. Build inputs come from the environment of this process.',
].join('\n');

interface BuildOptions {
  readonly dir: string;
  readonly envFile?: string;
}

export async function runMain(argv: readonly string[]): Promise<number> {
  const command = argv[0];
  if (command === undefined || command === '--help' || command === '-h') {
    process.stdout.write(`${HELP}\n`);
    return 0;
  }
  if (command !== 'build') throw new Error(`${HELP}\nUnknown command "${command}".`);

  const options = parseBuildOptions(argv.slice(1));
  if (options.envFile) process.loadEnvFile(options.envFile);

  const configuration = await loadConfiguration(options.dir);
  const result = await createPublicConfigurationModule({ dir: options.dir, configuration: configuration });
  process.stdout.write(`Generated ${result.outputDir}\n`);
  return 0;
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
  let envFile: string | undefined;

  for (let index = 0; index < args.length; index += 2) {
    const option = args[index];
    if (option !== '--dir' && option !== '--env-file') {
      throw new Error(`Unknown build option: ${option}`);
    }

    const value = args[index + 1];
    if (value === undefined || !value.trim() || value.startsWith('--')) {
      throw new Error(`Missing value for ${option}`);
    }

    if (option === '--dir') {
      dir = resolve(process.cwd(), value);
    } else {
      envFile = resolve(process.cwd(), value);
    }
  }

  return { dir: dir, envFile: envFile };
}
