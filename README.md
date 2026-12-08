<div align="center">
  <h1>BuildPlease</h1>
  <p><strong>A TypeScript application framework for Node.js and the browser, with its development tooling</strong></p>
  <p>Backend and frontend artifacts are fundamentally different by nature.<br>
  BuildPlease does not try to hide that difference — it gives both the same foundation, and lets them diverge only where they truly must.</p>
  <p>
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
    <img alt="Node.js" src="https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white">
  </p>
  <p>
    <a href="#-packages">Packages</a> ·
    <a href="./CONTRIBUTING.md">Contributing</a> ·
    <a href="./LICENSE">License</a>
  </p>
</div>

## 📦 Packages

**Prerequisites:** [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io)

| Package                         | What it is                                         | Install                                          |
| ------------------------------- | -------------------------------------------------- | ------------------------------------------------ |
| [`Core`](./packages/core)       | Application foundation, configuration, and CLI     | `pnpm add @buildplease/core`                     |
| [`ApiKit`](./packages/apikit)   | Backend/API runtime and infrastructure             | `pnpm add @buildplease/core @buildplease/apikit` |
| [`WebKit`](./packages/webkit)   | Framework-agnostic web runtime and networking      | `pnpm add @buildplease/core @buildplease/webkit` |
| [`NuxtKit`](./packages/nuxtkit) | Nuxt module, localization, validation, and helpers | `pnpm add @buildplease/nuxtkit`                  |
| [`DevKit`](./packages/devkit)   | Formatting, linting, and dependency checks         | `pnpm add -D @buildplease/devkit`                |

> [!TIP]
> Each package's README has its configuration and API.

## 📄 License

[MIT](./LICENSE)
