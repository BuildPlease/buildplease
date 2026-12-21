import { runNodeBin } from '@src-cli/commands/run-bin';
import { format, formatFix } from '@src-cli/commands/tool-commands';
import { loadDevKitConfig } from '@src-internal/configuration';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { defineDevKitConfig } from '@/configuration';

vi.mock('@src-cli/commands/run-bin', () => ({
  runNodeBin: vi.fn(async () => undefined),
}));

vi.mock(import('@src-internal/configuration'), async (importOriginal) => ({
  ...(await importOriginal()),
  loadDevKitConfig: vi.fn(),
}));

const runNodeBinSpy = vi.mocked(runNodeBin);
const loadDevKitConfigStub = vi.mocked(loadDevKitConfig);

describe('tool commands', () => {
  beforeEach(() => {
    runNodeBinSpy.mockClear();
    loadDevKitConfigStub.mockResolvedValue({
      config: defineDevKitConfig({ ignore: ['**/.custom/**', '!**/keep/**'] }),
      rootDir: '/repo',
    });
  });

  it.each([
    ['format', format, '--check'],
    ['formatFix', formatFix, '--write'],
  ])('when %s runs, then Prettier gets every ignore entry as a negated glob', async (_name, sut, flag) => {
    await sut(['--log-level', 'debug']);

    expect(runNodeBinSpy).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.arrayContaining(['.', '!**/pnpm-lock.yaml', '!**/.custom/**', '!**/keep/**', flag, '--log-level']),
    );
  });
});
