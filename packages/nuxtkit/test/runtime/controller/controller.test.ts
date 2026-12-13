import { describe, expect, it } from 'vitest';
import { computed } from 'vue';

import { type Controller, ControllerImpl } from '@/src/runtime/controller/controller';

class TestController extends ControllerImpl {
  public update(status: Controller['status']): void {
    this.setStatus(status);
  }
}

describe('ControllerImpl', () => {
  it('updates reactive loading state when the status changes', () => {
    const controller = new TestController();
    const loading = computed(() => controller.isLoading);

    expect(controller.status).toBe('idle');
    expect(loading.value).toBe(false);
    controller.update('loading');
    expect(loading.value).toBe(true);
    controller.update('failed');
    expect(loading.value).toBe(false);
    expect(controller.status).toBe('failed');
  });
});
