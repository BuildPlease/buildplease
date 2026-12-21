import { DevKitDefaults, resolveDevKitConfig } from '@src-internal/configuration';
import { describe, expect, it } from 'vitest';

import { defineDevKitConfig } from '@/configuration';

describe('resolveDevKitConfig', () => {
  const sut = resolveDevKitConfig;

  it('given consumer entries, when the config is resolved, then they extend the defaults once each', () => {
    const config = defineDevKitConfig({
      ignore: ['**/.custom-generated/**'],
      clean: {
        targets: ['services'],
        directories: ['dist', '.custom-generated'],
      },
      format: {
        include: ['packages'],
      },
    });

    const resolved = sut(config);

    expect(resolved.ignore).toEqual([...DevKitDefaults.ignore, '**/.custom-generated/**']);
    expect(resolved.clean.targets).toEqual([...DevKitDefaults.clean.targets, 'services']);
    expect(resolved.clean.directories).toEqual([...DevKitDefaults.clean.directories, '.custom-generated']);
    expect(resolved.format.include).toEqual([...DevKitDefaults.format.include, 'packages']);
  });

  it('given override mode, when the config is resolved, then the consumer entries replace the defaults', () => {
    const config = defineDevKitConfig({
      clean: {
        mode: 'override',
        targets: ['services'],
        directories: ['.custom-generated'],
      },
      lint: {
        mode: 'override',
        include: ['src'],
      },
    });

    const resolved = sut(config);

    expect(resolved.clean).toEqual({ targets: ['services'], directories: ['.custom-generated'] });
    expect(resolved.lint.include).toEqual(['src']);
  });
});
