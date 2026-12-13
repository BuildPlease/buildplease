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

NuxtKit supports Nuxt `^4.6.0`. Core and WebKit are peer dependencies so consumers can share compatible versions with their application.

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
- networking layer and http basics
- Nuxt composables and runtime helpers (`isSSR`, `isCSR`, `isDev`, `isHydrating()`)

Use `defineState()` for additional reactive state. Override `_fetchBeforeRendering()` and call `fetchBeforeRendering()` with `runOnSSR`, `runOnCSR` or both enabled.

Client fetching skips hydration by default. Set `skipDuringHydration` to `false` to run the hook during hydration.

<br>

## 3. Configuration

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

<br>

## 4. License

MIT
