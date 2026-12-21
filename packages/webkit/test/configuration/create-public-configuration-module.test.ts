import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { defineSource } from '@buildplease/core/node';
import { createPublicConfigurationModule } from '@internal/node/configuration/create-public-configuration-module';
import { defineWebKitConfiguration } from '@node/configuration';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const from = defineSource({});
const configurationFixture = defineWebKitConfiguration({
  public: {
    apiUrl: from.env('WEBKIT_TEST_API_URL'),
    nested: { edgeUrl: from.env('WEBKIT_TEST_EDGE_URL').default('https://fallback.test') },
  },
});

describe('createPublicConfigurationModule', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'webkit-build-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    delete process.env.WEBKIT_TEST_API_URL;
    delete process.env.WEBKIT_TEST_SECRET;
  });

  it('given public values and a secret, when it runs, then it writes only the public values and their declaration', async () => {
    const modulePath = join(dir, '.webkit', 'public.mjs');
    const declarationPath = join(dir, '.webkit', 'public.d.mts');
    process.env.WEBKIT_TEST_API_URL = 'https://ci.test';
    process.env.WEBKIT_TEST_SECRET = 'secret-that-must-never-ship';
    const sut = createPublicConfigurationModule;

    await sut({ dir: dir, configuration: configurationFixture });

    expect(readFileSync(modulePath, 'utf8')).toContain('"apiUrl": "https://ci.test"');
    expect(readFileSync(modulePath, 'utf8')).toContain('"edgeUrl": "https://fallback.test"');
    expect(readFileSync(modulePath, 'utf8')).not.toContain('secret-that-must-never-ship');
    expect(readFileSync(declarationPath, 'utf8')).toContain('readonly "apiUrl": string;');
    expect(readFileSync(declarationPath, 'utf8')).toContain('readonly "nested": {');
  });

  it('given a missing public value without a default, when it runs, then it rejects without writing files', async () => {
    const modulePath = join(dir, '.webkit', 'public.mjs');
    delete process.env.WEBKIT_TEST_API_URL;
    const sut = createPublicConfigurationModule;

    const promise = sut({ dir: dir, configuration: configurationFixture });

    await expect(promise).rejects.toThrow();
    expect(existsSync(modulePath)).toBe(false);
  });
});
