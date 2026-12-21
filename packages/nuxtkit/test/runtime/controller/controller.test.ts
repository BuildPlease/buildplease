import { describe, expect, it, vi } from 'vitest';
import { watch } from 'vue';

import { type Controller, ControllerImpl } from '@/src/runtime/controller/controller';

class TestController extends ControllerImpl {
  public update(status: Controller['status']): void {
    this.setStatus(status);
  }
}

describe('ControllerImpl', () => {
  it('when the status changes to loading, then a watcher of the loading state sees it', () => {
    const isLoadingSpy = vi.fn();
    const sut = new TestController();
    watch(() => sut.isLoading, isLoadingSpy, { flush: 'sync' });

    sut.update('loading');

    expect(isLoadingSpy).toHaveBeenCalledWith(true, false, expect.anything());
  });
});
