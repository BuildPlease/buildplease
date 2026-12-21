import type { AssemblyContainer } from '@buildplease/core';
import { Symbols } from '@buildplease/webkit';
import { WebKitApplication } from '@neutral/application';
import { describe, expect, it, vi } from 'vitest';

const hookFailureFixture = new Error('Hook failed.');

describe('WebKitApplication', () => {
  it('given an application assembly, when it runs, then the framework assemblies are registered first', async () => {
    const assemblySpy = vi.fn((container: AssemblyContainer) => container.isBound(Symbols.DI.Formatter.Unit));
    const sut = WebKitApplication;

    await sut.run({ hooks: { assemblies: () => [{ assemble: assemblySpy }] } });

    expect(assemblySpy).toHaveReturnedWith(true);
  });

  it('given an application assembly, when it runs, then prepare gets the assembled scope', async () => {
    const assemblySpy = vi.fn();
    const prepareSpy = vi.fn();
    const sut = WebKitApplication;

    const runtime = await sut.run({ hooks: { assemblies: () => [{ assemble: assemblySpy }], prepare: prepareSpy } });

    expect(assemblySpy).toHaveBeenCalledBefore(prepareSpy);
    expect(prepareSpy).toHaveBeenCalledExactlyOnceWith({ scope: runtime.scope });
  });

  it('given a failing prepare hook, when it runs, then it rejects with the failure', async () => {
    const prepareStub = vi.fn().mockRejectedValue(hookFailureFixture);
    const sut = WebKitApplication;

    const promise = sut.run({ hooks: { prepare: prepareStub } });

    await expect(promise).rejects.toBe(hookFailureFixture);
  });
});

describe('WebKitRuntime', () => {
  it('given a close hook, when it closes twice, then the hook runs once with the runtime scope', async () => {
    const closeSpy = vi.fn();
    const sut = await WebKitApplication.run({ hooks: { close: closeSpy } });

    await Promise.all([sut.close(), sut.close()]);

    expect(closeSpy).toHaveBeenCalledExactlyOnceWith({ scope: sut.scope });
  });

  it('given a failing close hook, when it closes, then it rejects with the failure', async () => {
    const closeStub = vi.fn().mockRejectedValue(hookFailureFixture);
    const sut = await WebKitApplication.run({ hooks: { close: closeStub } });

    const promise = sut.close();

    await expect(promise).rejects.toBe(hookFailureFixture);
  });
});
