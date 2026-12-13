import { reactive } from 'vue';
import type { RouteLocationNormalizedLoaded, Router } from 'vue-router';

import { useRoute, useRouter } from '#app';

/**
 * Generic interface for a controller with reactive status.
 */
export interface Controller {
  /** Current status of the controller. */
  readonly status: 'idle' | 'loading' | 'failed';

  /** Indicates whether the controller is in a loading state. */
  readonly isLoading: boolean;
}

export abstract class ControllerImpl implements Controller {
  /** Internal reactive state. */
  protected state = reactive<{ status: Controller['status'] }>({ status: 'idle' });

  /**
   * Vue Router instance (non-reactive).
   * @readonly
   */
  protected get router(): Router {
    return useRouter();
  }

  /**
   * Current route (reactive).
   * @readonly
   */
  protected get route(): RouteLocationNormalizedLoaded {
    return useRoute();
  }

  /** Current controller status. */
  public get status(): Controller['status'] {
    return this.state.status;
  }

  /** `true` if the controller is currently loading. */
  public get isLoading(): boolean {
    return this.status === 'loading';
  }

  /**
   * Updates the reactive status.
   *
   * @param status - New status to assign
   */
  protected setStatus(status: Controller['status']): void {
    this.state.status = status;
  }
}
