import fs from 'node:fs';
import path from 'node:path';

import { APIKIT_OUTPUT_DIRECTORY } from './apikit-output';
import { importModule } from './load-module';

export async function loadPreparedModule(rootDir: string, moduleName: string, label: string): Promise<unknown> {
  const filePath = path.resolve(rootDir, APIKIT_OUTPUT_DIRECTORY, `${moduleName}.ts`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`${label} "${filePath}" does not exist.`);
  }

  try {
    return await importModule(rootDir, filePath);
  } catch {
    throw new Error(`${label} is invalid.`);
  }
}
