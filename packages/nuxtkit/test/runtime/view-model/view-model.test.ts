import { describe, expect, it, vi } from 'vitest';
import { isReactive } from 'vue';

import { ViewModel } from '@/src/runtime/view-model/view-model';

const nuxtAppStub = vi.hoisted(() => ({
  server: false,
  isHydrating: false,
  runWithContext: (callback: () => Promise<void>) => callback(),
}));

vi.mock('#app', () => ({ useNuxtApp: () => nuxtAppStub }));
vi.mock(import('#nuxtkit/environment'), async (importOriginal) => ({
  ...(await importOriginal()),
  get isSSR() {
    return nuxtAppStub.server;
  },
  get isCSR() {
    return !nuxtAppStub.server;
  },
}));

class TestViewModel extends ViewModel<{ count: number }> {
  public readonly extra = this.defineState({ count: 0 });
  public fetchCount = 0;

  protected override async _fetchBeforeRendering(): Promise<void> {
    this.fetchCount++;
  }
}

describe('ViewModel', () => {
  it('when it is created, then its state and every defined state are reactive', () => {
    const sut = new TestViewModel({ count: 0 });

    expect(isReactive(sut.state)).toBe(true);
    expect(isReactive(sut.extra)).toBe(true);
  });

  it.each([
    ['no option on the server', 0, true, false, {}],
    ['runOnCSR on the server', 0, true, false, { runOnCSR: true }],
    ['runOnSSR on the server', 1, true, false, { runOnSSR: true }],
    ['runOnSSR on the client', 0, false, false, { runOnSSR: true }],
    ['runOnCSR on the client', 1, false, false, { runOnCSR: true }],
    ['runOnCSR while hydrating', 0, false, true, { runOnCSR: true }],
    ['runOnCSR and no skip while hydrating', 1, false, true, { runOnCSR: true, skipDuringHydration: false }],
  ])(
    'given %s, when it fetches before rendering, then the fetch count is %s',
    async (_name, expectedFetchCount, server, isHydrating, options) => {
      nuxtAppStub.server = server;
      nuxtAppStub.isHydrating = isHydrating;
      const sut = new TestViewModel({ count: 0 });

      await sut.fetchBeforeRendering(options);

      expect(sut.fetchCount).toBe(expectedFetchCount);
    },
  );
});
