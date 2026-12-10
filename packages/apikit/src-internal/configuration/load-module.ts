import { resolveDirectory, resolvePath } from '@buildplease/core/node';
import { createJiti } from 'jiti';

const MODULE_EXTENSIONS = ['.ts'];

export interface ImportModuleOptions {
  readonly default?: true;
}

export function resolveRootDir(dir?: string): string {
  const rootDir = dir ? resolvePath(process.cwd(), dir) : process.cwd();

  return resolveDirectory(rootDir);
}

export async function importModule(
  rootDir: string,
  filePath: string,
  options: ImportModuleOptions = {},
): Promise<unknown> {
  const jiti = createJiti(rootDir, {
    interopDefault: false,
    extensions: MODULE_EXTENSIONS,
    tsconfigPaths: true,
  });

  return jiti.import(filePath, options);
}
