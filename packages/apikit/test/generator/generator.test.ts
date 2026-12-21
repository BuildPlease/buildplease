import { readFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { generateBuild } from '@src-internal/generator/steps/generate-build';
import { generateEnvironment } from '@src-internal/generator/steps/generate-environment';
import { generateEnvironmentFile } from '@src-internal/generator/steps/generate-environment-file';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const ENVIRONMENTS = {
  test: { file: '.env.test', alias: ' beta ' },
  production: { file: '.env.production' },
  'pre-production': {},
} as const;

let outputDir: string;

beforeEach(async () => {
  outputDir = await mkdtemp(join(tmpdir(), 'apikit-generator-'));
});

afterEach(async () => {
  await rm(outputDir, { recursive: true, force: true });
});

describe('generateBuild', () => {
  const sut = generateBuild;

  it('when a build is generated, then its values are written', () => {
    const build = {
      name: { original: '@test/example', base: 'example' },
      version: '1.2.3',
      id: '019c0000-0000-7000-8000-000000000000',
      createdAt: '2026-07-29T14:00:00.000Z',
    } as const;
    const file = join(outputDir, 'build.ts');

    sut(build, outputDir);

    expect(readFileSync(file, 'utf8')).toContain("original: '@test/example'");
    expect(readFileSync(file, 'utf8')).toContain("version: '1.2.3'");
    expect(readFileSync(file, 'utf8')).toContain("id: '019c0000-0000-7000-8000-000000000000'");
  });
});

describe('generateEnvironment', () => {
  const sut = generateEnvironment;

  it('when environments are generated, then names are quoted only where needed, aliases are trimmed and files are left out', () => {
    const file = join(outputDir, 'environment.ts');

    sut(ENVIRONMENTS, outputDir);

    expect(readFileSync(file, 'utf8')).toContain("test = 'test'");
    expect(readFileSync(file, 'utf8')).toContain('"pre-production" = \'pre-production\'');
    expect(readFileSync(file, 'utf8')).toContain('Environment["pre-production"]');
    expect(readFileSync(file, 'utf8')).toContain("alias: 'beta'");
    expect(readFileSync(file, 'utf8')).not.toContain('.env.test');
  });
});

describe('generateEnvironmentFile', () => {
  const sut = generateEnvironmentFile;

  it('when environment files are generated, then only environments with a file are written', () => {
    const file = join(outputDir, 'environment-file.ts');

    sut(ENVIRONMENTS, outputDir);

    expect(readFileSync(file, 'utf8')).toContain("'test': '.env.test'");
    expect(readFileSync(file, 'utf8')).toContain("'production': '.env.production'");
    expect(readFileSync(file, 'utf8')).not.toContain('pre-production');
  });
});
