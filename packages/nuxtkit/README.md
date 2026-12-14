<div align="center">
  <h1>@buildplease/nuxtkit</h1>
  <p>NuxtKit provides utilities and integrations for Nuxt applications.</p>
  <hr>
</div>

<br>

## 1. Installation

[![Nuxt](https://img.shields.io/badge/Nuxt-00DC82?logo=nuxt&logoColor=black)](https://nuxt.com/)

```bash
pnpm add @buildplease/nuxtkit
```

NuxtKit declares Nuxt `^4.7.1`, Core and WebKit as peer dependencies.

> [!NOTE]
> If your application imports Core or WebKit directly, or missing peers are not installed automatically by your package manager, declare the packages explicitly:
>
> ```bash
> pnpm add @buildplease/core @buildplease/webkit
> ```
>
> Use versions that satisfy NuxtKit's peer dependency ranges.

<br>

## 2. Features

- i18n and L10n integration
- localized Zod validation
- localized errors with a configurable `errors.genericMessageFallback`
- reactive `ControllerImpl` status and `ViewModel` state with opt-in `fetchBeforeRendering()`
- HTTP requests and interceptors
- Nuxt composables and runtime helpers (`isSSR`, `isCSR`, `isDev`, `isHydrating()`)

<br>

## 3. How to use

### 3.1 Configuration

Add the module to `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ['@buildplease/nuxtkit'],

  nuxtkit: {
    debug: false,
    errors: {
      genericMessageFallback: 'Please try again later.',
    },
  },
});
```

| Option                          | Default                  |
| ------------------------------- | ------------------------ |
| `debug`                         | `true` in development    |
| `errors.genericMessageFallback` | `'Something went wrong'` |

### 3.2 Application scope

Start WebKit in a plugin and provide its scope as `scopeController`. `useInstance()` resolves services from it.

```ts
// app/plugins/00.webkit.client.ts
import { WebKitApplication } from '@buildplease/webkit/browser';
import 'reflect-metadata';

import { AppAssembly } from '~/assembly';

export default defineNuxtPlugin({
  name: 'webkit',
  order: -1,
  async setup() {
    const runtime = await WebKitApplication.run({
      hooks: { assemblies: () => [new AppAssembly()] },
    });

    return { provide: { scopeController: runtime.scope } };
  },
});
```

### 3.3 ViewModel

A `ViewModel` keeps reactive `state` and receives the component lifecycle. Resolve it with `useInstance()` or create it, then bind it with `useBindViewModel()`.

```ts
const viewModel = useInstance<LoginViewModel>(Symbols.DI.Feature.Login.ViewModel);
useBindViewModel(viewModel);
```

| Member                                      | Use                                                      |
| ------------------------------------------- | -------------------------------------------------------- |
| `state`                                     | Reactive state from the constructor's initial value      |
| `defineState()`                             | Additional reactive state                                |
| `onMounted()`, `onUnmounted()` and others   | Vue lifecycle hooks, called through `useBindViewModel()` |
| `beforeRouteLeave()`, `beforeRouteUpdate()` | Router guards, awaited by the router                     |
| `_fetchBeforeRendering()`                   | Data loading, run by `fetchBeforeRendering()`            |

`fetchBeforeRendering()` runs `_fetchBeforeRendering()` only where it is enabled:

| Option                | Default | Runs                                      |
| --------------------- | ------- | ----------------------------------------- |
| `runOnSSR`            | `false` | During server rendering                   |
| `runOnCSR`            | `false` | In the browser                            |
| `skipDuringHydration` | `true`  | Skips the browser run while Nuxt hydrates |

### 3.4 Auto-imports

| Group       | Imports                                                         |
| ----------- | --------------------------------------------------------------- |
| Scope       | `useScopeController`, `useInstance`                             |
| UI state    | `ViewModel`, `useBindViewModel`, `Controller`, `ControllerImpl` |
| Errors      | `useErrorHandler`                                               |
| Locale      | `useCurrentLocale`                                              |
| Environment | `isSSR`, `isCSR`, `isDev`, `isHydrating`                        |
| HTTP        | `LanguageInterceptor`, `SSRRequestCookiesInterceptor`           |

<br>

## 4. Demo

One `app/pages/index.vue`: a view model with reactive state, a lifecycle hook and an action.

```vue
<script setup lang="ts">
interface CounterState {
  count: number;
  isMounted: boolean;
}

class CounterViewModel extends ViewModel<CounterState> {
  public constructor() {
    super({ count: 0, isMounted: false });
  }

  public override onMounted(): void {
    this.state.isMounted = true;
  }

  public increment(): void {
    this.state.count += 1;
  }
}

const viewModel = new CounterViewModel();
useBindViewModel(viewModel);
</script>

<template>
  <button
    :disabled="!viewModel.state.isMounted"
    @click="viewModel.increment()"
  >
    Count: {{ viewModel.state.count }}
  </button>
</template>
```

The button turns on once the page is mounted, and each click raises the count.

<br>

## 5. License

MIT
