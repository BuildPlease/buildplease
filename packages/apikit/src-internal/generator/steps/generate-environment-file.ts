import path from 'node:path';

import { type EnvironmentRegistry, createFile } from '@buildplease/core/node';
import { APIKIT_ENVIRONMENT_FILE_MODULE } from '@src-internal/configuration/apikit-output';
import { makeEnvironmentFilePath } from '@src-internal/configuration/environment-file';
import CodeBlockWriter from 'code-block-writer';

export function generateEnvironmentFile(environments: EnvironmentRegistry, outputPath: string): void {
  const writer = new CodeBlockWriter({
    newLine: '\n',
    indentNumberOfSpaces: 2,
    useTabs: false,
    useSingleQuote: true,
  });

  writer.writeLine('export const EnvironmentFiles = {');
  writer.indent(() => {
    for (const [name, environment] of Object.entries(environments)) {
      const filePath = makeEnvironmentFilePath(environment);
      if (filePath) writer.quote(name).write(': ').quote(filePath).write(',').newLine();
    }
  });
  writer.writeLine('} as const;');

  createFile(path.join(outputPath, `${APIKIT_ENVIRONMENT_FILE_MODULE}.ts`), writer.toString());
}
