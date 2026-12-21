import { ScopeController } from '@buildplease/core';
import { beforeEach, describe, expect, it } from 'vitest';

import { useInstance } from '@/src/runtime/scope/use-instance';
import { useScopeController } from '@/src/runtime/scope/use-scope-controller';
import { resetNuxtApp, setNuxtApp } from '#test/mocks/nuxt-app';

describe('useInstance', () => {
  const sut = useInstance;

  beforeEach(() => {
    resetNuxtApp();
  });

  it('given the application provides a scope, when an instance is used, then it comes from that scope', () => {
    const symbol = Symbol('service');
    const instanceFixture = { value: 'resolved' };
    const scope = new ScopeController();
    scope.container.bind(symbol).toConstantValue(instanceFixture);
    setNuxtApp({ $scopeController: scope });

    const instance = sut<typeof instanceFixture>(symbol);

    expect(instance).toBe(instanceFixture);
  });
});

describe('useScopeController', () => {
  const sut = useScopeController;

  beforeEach(() => {
    resetNuxtApp();
  });

  it('given the application provides no scope, when the scope controller is used, then it fails', () => {
    setNuxtApp({});

    expect(() => sut()).toThrow();
  });
});
