<div align="center">
  <h1>BuildPlease</h1>
  <p><strong>A TypeScript application framework for Node.js and the browser, with its development tooling</strong></p>
  <p>Backend and frontend artifacts are fundamentally different by nature.<br>
  BuildPlease does not try to hide that difference — it gives both the same foundation, and lets them diverge only where they truly must.</p>
  <hr>
</div>

<br>

## 1. 📦 Packages

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

| Package                         | What it is                                        | Install                                          |
| ------------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| [`Core`](./packages/core)       | Shared application foundation and configuration   | `pnpm add @buildplease/core`                     |
| [`ApiKit`](./packages/apikit)   | Backend/API runtime and infrastructure            | `pnpm add @buildplease/core @buildplease/apikit` |
| [`WebKit`](./packages/webkit)   | Framework-agnostic web runtime and networking     | `pnpm add @buildplease/core @buildplease/webkit` |
| [`NuxtKit`](./packages/nuxtkit) | Nuxt module, localization, validation and helpers | `pnpm add @buildplease/nuxtkit`                  |
| [`DevKit`](./packages/devkit)   | Formatting, linting and dependency checks         | `pnpm add -D @buildplease/devkit`                |

> [!NOTE]
> NuxtKit declares Core and WebKit as peer dependencies. Declare them directly if your application imports them or your package manager does not install missing peers automatically. See [NuxtKit installation](./packages/nuxtkit#1-installation).

> [!TIP]
> Each package README describes its configuration and public API.

<br>

## 2. 💻 Development

[![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)

Use the Node.js version specified by [Verify](./.github/workflows/verify.yml) and the pnpm version pinned in [`package.json`](./package.json).

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
```

See [Contributing](./CONTRIBUTING.md) for engineering rules and the contribution workflow.

<br>

## 3. 📄 License

[MIT](./LICENSE)
