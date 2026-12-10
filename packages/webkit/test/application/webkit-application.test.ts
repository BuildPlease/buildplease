import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { Symbols } from '@buildplease/webkit';
import { WebKitApplication } from '@neutral/application';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('WebKitApplication', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registers the framework assemblies before the application assemblies', async () => {
    const isFormatterBound = vi.fn((container: AssemblyContainer) => container.isBound(Symbols.DI.Formatter.Unit));
    const assembly: Assembly = { assemble: isFormatterBound };

    const runtime = await WebKitApplication.run({ assemblies: [assembly] });

    expect(isFormatterBound).toHaveReturnedWith(true);
    expect(runtime.scope.container.isBound(Symbols.DI.Formatter.Unit)).toBe(true);
  });

  it('rejects with the error of a failing assembly and keeps the process running', async () => {
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('Process exited.');
    });
    const failure = new Error('Assembly failed.');
    const assembly: Assembly = {
      assemble: () => {
        throw failure;
      },
    };

    await expect(WebKitApplication.run({ assemblies: [assembly] })).rejects.toBe(failure);
    expect(exit).not.toHaveBeenCalled();
  });
});
