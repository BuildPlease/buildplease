import type { Assembly, AssemblyContainer } from '@buildplease/core';
import { Symbols } from '@buildplease/webkit';
import { type WebKitApplicationContext, WebKitApplication } from '@neutral/application';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('WebKitApplication', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registers the framework assemblies before the application assemblies', async () => {
    const isFormatterBound = vi.fn((container: AssemblyContainer) => container.isBound(Symbols.DI.Formatter.Unit));
    const assembly: Assembly = { assemble: isFormatterBound };

    const runtime = await WebKitApplication.run({ hooks: { assemblies: () => [assembly] } });

    expect(isFormatterBound).toHaveReturnedWith(true);
    expect(runtime.scope.container.isBound(Symbols.DI.Formatter.Unit)).toBe(true);
    await runtime.close();
  });

  it('prepares the assembled scope and closes the same context once', async () => {
    const key = Symbol('service');
    const prepare = vi.fn(async ({ scope }: WebKitApplicationContext) => {
      expect(scope.getInstance<string>(key)).toBe('registered');
    });
    const close = vi.fn(async () => {});

    const runtime = await WebKitApplication.run({
      hooks: {
        assemblies: () => [{ assemble: (container) => container.bind(key).toConstantValue('registered') }],
        prepare: prepare,
        close: close,
      },
    });

    expect(prepare).toHaveBeenCalledExactlyOnceWith({ scope: runtime.scope });
    expect(close).not.toHaveBeenCalled();
    await Promise.all([runtime.close(), runtime.close()]);
    expect(close).toHaveBeenCalledExactlyOnceWith(prepare.mock.calls[0]?.[0]);
  });

  it('propagates hook failures to the host', async () => {
    const failure = new Error('Hook failed.');
    const fail = async () => {
      throw failure;
    };

    await expect(WebKitApplication.run({ hooks: { prepare: fail } })).rejects.toBe(failure);
    const runtime = await WebKitApplication.run({ hooks: { close: fail } });
    await expect(runtime.close()).rejects.toBe(failure);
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

    await expect(WebKitApplication.run({ hooks: { assemblies: () => [assembly] } })).rejects.toBe(failure);
    expect(exit).not.toHaveBeenCalled();
  });
});
