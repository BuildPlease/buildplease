import { type Environment, isRecord } from '@buildplease/core';
import { validateEnvironmentName } from '@buildplease/core/node';

import { APIKIT_ENVIRONMENT_MODULE } from './apikit-output';
import { loadPreparedModule } from './prepared-module';

export async function loadPreparedEnvironments(rootDir: string): Promise<Readonly<Record<string, Environment>>> {
  const module = await loadPreparedModule(rootDir, APIKIT_ENVIRONMENT_MODULE, 'Prepared environment');

  return readPreparedEnvironments(module);
}

function readPreparedEnvironments(input: unknown): Readonly<Record<string, Environment>> {
  if (!isRecord(input) || !isRecord(input.Environment) || !isRecord(input.Environments)) {
    throw new Error('Prepared environment is invalid.');
  }

  const result: Record<string, Environment> = {};
  const environmentNames = Object.keys(input.Environment);
  const entries = Object.entries(input.Environments);

  if (!entries.length || environmentNames.length !== entries.length) {
    throw new Error('Prepared environment is invalid.');
  }

  for (const [name, value] of entries) {
    try {
      validateEnvironmentName(name);
    } catch {
      throw new Error('Prepared environment is invalid.');
    }

    if (input.Environment[name] !== name || !isRecord(value) || value.name !== name) {
      throw new Error('Prepared environment is invalid.');
    }

    const keys = Object.keys(value);
    const alias = value.alias;

    if (
      keys.some((key) => key !== 'name' && key !== 'alias') ||
      (alias !== undefined && (typeof alias !== 'string' || !alias.trim()))
    ) {
      throw new Error('Prepared environment is invalid.');
    }

    result[name] = {
      name: name,
      alias: typeof alias === 'string' ? alias.trim() : undefined,
    };
  }

  if (environmentNames.some((name) => !Object.prototype.hasOwnProperty.call(result, name))) {
    throw new Error('Prepared environment is invalid.');
  }

  return result;
}
