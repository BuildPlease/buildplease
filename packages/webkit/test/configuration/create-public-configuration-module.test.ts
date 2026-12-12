import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { defineSource } from '@buildplease/core/node';
import { createPublicConfigurationModule } from '@internal/node/configuration/create-public-configuration-module';
import { defineWebKitConfiguration } from '@node/configuration';
import { afterEach, describe, expect, it } from 'vitest';

const from = defineSource({});
const configuration = defineWebKitConfiguration({
  public: {
    apiUrl: from.env('WEBKIT_TEST_API_URL'),
    nested: { edgeUrl: from.env('WEBKIT_TEST_EDGE_URL').default('https://fallback.test') },
  },
});

async function withDirectory(run: (dir: string) => Promise<void>): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), 'webkit-build-'));
  try {
    await run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('createPublicConfigurationModule', () => {
  afterEach(() => {
    delete process.env.WEBKIT_TEST_API_URL;
    delete process.env.WEBKIT_TEST_EDGE_URL;
    delete process.env.WEBKIT_TEST_SECRET;
  });

  it('writes the declared public values and their declaration', () =>
    withDirectory(async (dir) => {
      process.env.WEBKIT_TEST_API_URL = 'https://ci.test';
      process.env.WEBKIT_TEST_SECRET = 'secret-that-must-never-ship';

      const result = await createPublicConfigurationModule({ dir: dir, configuration: configuration });
      const publicModule = readFileSync(join(result.outputDir, 'public.mjs'), 'utf8');
      const declaration = readFileSync(join(result.outputDir, 'public.d.mts'), 'utf8');

      expect(result.files).toEqual(['public.mjs', 'public.d.mts']);
      expect(publicModule).toContain('"apiUrl": "https://ci.test"');
      expect(publicModule).toContain('"edgeUrl": "https://fallback.test"');
      expect(publicModule).not.toContain('secret-that-must-never-ship');
      expect(declaration).toContain('readonly "apiUrl": string;');
      expect(declaration).toContain('readonly "nested": {');
    }));

  it('fails on a missing public value without a default before writing files', () =>
    withDirectory(async (dir) => {
      delete process.env.WEBKIT_TEST_API_URL;

      await expect(createPublicConfigurationModule({ dir: dir, configuration: configuration })).rejects.toThrow(
        'Missing required configuration: public.apiUrl',
      );
      expect(existsSync(join(dir, '.webkit/public.mjs'))).toBe(false);
    }));

  it('writes explicit empty public strings without applying defaults', () =>
    withDirectory(async (dir) => {
      process.env.WEBKIT_TEST_API_URL = '';
      process.env.WEBKIT_TEST_EDGE_URL = '';

      const result = await createPublicConfigurationModule({ dir: dir, configuration: configuration });
      const publicModule = readFileSync(join(result.outputDir, 'public.mjs'), 'utf8');
      const declaration = readFileSync(join(result.outputDir, 'public.d.mts'), 'utf8');

      expect(publicModule).toContain('"apiUrl": ""');
      expect(publicModule).toContain('"edgeUrl": ""');
      expect(publicModule).not.toContain('https://fallback.test');
      expect(declaration).toContain('readonly "apiUrl": string;');
      expect(declaration).toContain('readonly "edgeUrl": string;');
    }));

  it('writes an empty source default with the existing string declaration', () =>
    withDirectory(async (dir) => {
      const configuration = defineWebKitConfiguration({
        public: { apiUrl: from.env('WEBKIT_TEST_API_URL').default('') },
      });
      const result = await createPublicConfigurationModule({ dir: dir, configuration: configuration });

      expect(readFileSync(join(result.outputDir, 'public.mjs'), 'utf8')).toContain('"apiUrl": ""');
      expect(readFileSync(join(result.outputDir, 'public.d.mts'), 'utf8')).toContain('readonly "apiUrl": string;');
    }));
});
