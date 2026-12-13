import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isReactive } from 'vue';

import { ViewModel } from '@/src/runtime/view-model/view-model';

const app = vi.hoisted(() => ({
  server: false,
  isHydrating: false,
  runWithContext: vi.fn((callback: () => Promise<void>) => callback()),
}));

vi.mock('#app', () => ({ useNuxtApp: () => app }));
vi.mock(import('#nuxtkit/environment'), async (importOriginal) => ({
  ...(await importOriginal()),
  get isSSR() {
    return app.server;
  },
  get isCSR() {
    return !app.server;
  },
}));

class TestViewModel extends ViewModel<{ count: number }> {
  public readonly extra = this.defineState({ count: 0 });

  protected override async _fetchBeforeRendering(): Promise<void> {
    this.extra.count++;
  }
}

describe('ViewModel', () => {
  beforeEach(() => {
    app.server = false;
    app.isHydrating = false;
    app.runWithContext.mockClear();
  });

  it('keeps additional reactive state independent of the primary state', () => {
    const model = new TestViewModel({ count: 1 });
    expect(isReactive(model.state)).toBe(true);
    expect(isReactive(model.extra)).toBe(true);
    expect(model.extra.count).toBe(0);
    expect(model.state.count).toBe(1);
  });

  it('fetches only in the selected Nuxt context and skips hydration by default', async () => {
    const model = new TestViewModel({ count: 0 });
    app.server = true;
    await model.fetchBeforeRendering();
    await model.fetchBeforeRendering({ runOnCSR: true });
    expect(app.runWithContext).not.toHaveBeenCalled();

    await model.fetchBeforeRendering({ runOnSSR: true });
    expect(model.extra.count).toBe(1);

    app.server = false;
    app.isHydrating = true;
    await model.fetchBeforeRendering({ runOnCSR: true });
    expect(model.extra.count).toBe(1);
    await model.fetchBeforeRendering({ runOnCSR: true, skipDuringHydration: false });
    expect(model.extra.count).toBe(2);

    app.isHydrating = false;
    await model.fetchBeforeRendering({ runOnSSR: true });
    await model.fetchBeforeRendering({ runOnCSR: true });
    expect(model.extra.count).toBe(3);
    expect(app.runWithContext).toHaveBeenCalledTimes(3);
  });
});
