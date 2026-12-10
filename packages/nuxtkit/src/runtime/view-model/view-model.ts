import type { Awaitable } from '@buildplease/core';
import { reactive } from 'vue';
import type { RouteLocationNormalizedLoaded, Router } from 'vue-router';

import { useRoute, useRouter } from '#app';
import type { ViewModelLifecycle } from '#nuxtkit/view-model/view-model-lifecycle';

/**
 * Base class for managing reactive state and lifecycle logic in UI view models.
 *
 * @template T State shape
 */
export abstract class ViewModel<T extends Record<string, any> = Record<string, any>> implements ViewModelLifecycle {
  /**
   * Reactive state for the ViewModel.
   * @readonly
   */
  public readonly state: T;

  constructor(initialState: T) {
    this.state = reactive(initialState) as T;
  }

  /**
   * Vue Router instance.
   * @readonly
   */
  protected get router(): Router {
    return useRouter();
  }

  /**
   * Reactive route location.
   * @readonly
   */
  protected get route(): RouteLocationNormalizedLoaded {
    return useRoute();
  }

  // MARK: - Lifecycle (default no-op methods)

  public onMounted(): Awaitable<void> {}
  public onBeforeMount(): Awaitable<void> {}
  public onUnmounted(): Awaitable<void> {}
  public onBeforeUnmount(): Awaitable<void> {}

  public onUpdated(): Awaitable<void> {}
  public onBeforeUpdate(): Awaitable<void> {}

  public onActivated(): Awaitable<void> {}
  public onDeactivated(): Awaitable<void> {}

  public onRenderTracked(_input: unknown): void {}
  public onRenderTriggered(_input: unknown): void {}

  public onError(_error: unknown, _info?: string): void {}

  public beforeRouteLeave(
    _to: RouteLocationNormalizedLoaded,
    _from: RouteLocationNormalizedLoaded,
  ): Awaitable<boolean | void> {}

  public beforeRouteUpdate(
    _to: RouteLocationNormalizedLoaded,
    _from: RouteLocationNormalizedLoaded,
  ): Awaitable<boolean | void> {}

  public onServerPrefetch(): Awaitable<void> {}
}
