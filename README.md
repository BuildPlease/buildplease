<div align="center">
  <h1>BuildPlease</h1>
  <p><strong>A TypeScript application framework for Node.js and the browser, with its development tooling</strong></p>
  <p><em>"Backend and frontend artifacts are fundamentally different by nature.<br>
  BuildPlease does not try to hide that difference - it gives both the same foundation, and lets them diverge only where they truly must."</em></p>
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

## 2. 🚀 How to use

### 2.1 ApiKit

[![Fastify](https://img.shields.io/badge/Fastify-000000?logo=fastify&logoColor=white)](https://fastify.dev/)

Define the environments and the server in `environment.config.ts`:

```ts
import { defineApiKitConfig, defineEnvironments, defineSource } from '@buildplease/apikit';

const environments = defineEnvironments({
  test: { file: '.env.test' },
  production: { file: '.env.production' },
});

const from = defineSource(environments);

export default defineApiKitConfig(environments, {
  server: {
    identifier: 'example-api',
    host: from.env('SERVER_HOST').default('127.0.0.1'),
    port: from.env('SERVER_PORT').default('30000'),
  },
});
```

Start the application and register its routes in `src/main.ts`:

```ts
import { ApiKitApplication } from '@buildplease/apikit';

await ApiKitApplication.run({
  plugins: ({ server }) => {
    server.get('/hello', async () => ({ message: 'Hello' }));
  },
});
```

Create `.env.production` in the application directory. Leave it empty to use the host and port defaults.

```bash
apikit build
```

Compile `src/main.ts` to `dist/main.js` with your TypeScript build, then start the application.

```bash
apikit run --env production -- node dist/main.js
```

```text
environment.config.ts
        │
   apikit build            prepares .apikit/ from the configuration
        │
   TypeScript build        compiles src/main.ts to dist/main.js
        │
   apikit run --env        loads the selected environment and starts the command
        │
 ApiKitApplication.run     registers the assemblies and plugins, then starts Fastify
```

> [!NOTE]
> `server` in `plugins` is the Fastify instance. Dependency injection assemblies go to `assemblies`. See [ApiKit](./packages/apikit).

### 2.2 WebKit

Define the environments and the public configuration in `environment.config.ts`:

```ts
import { defineEnvironments, defineSource, defineWebKitConfiguration } from '@buildplease/webkit/node';

const environments = defineEnvironments({
  staging: { file: '.env.staging' },
  production: { file: '.env.production' },
});

const from = defineSource(environments);

export default defineWebKitConfiguration(environments, {
  public: {
    apiUrl: from.env('APP_API_URL'),
    locale: from.env('APP_LOCALE').default('en'),
  },
});
```

Set `APP_API_URL` in `.env.production` and generate the modules before building the application.

```bash
webkit build --env production
```

Register the generated modules in `package.json`:

```json
{
  "imports": {
    "#webkit/environment": "./.webkit/environment.mjs",
    "#webkit/public": "./.webkit/public.mjs"
  }
}
```

Use `@buildplease/webkit/browser` for browser startup and `@buildplease/webkit/node` for Node process startup.

```ts
import { WebKitApplication } from '@buildplease/webkit/browser';
import configuration from '#webkit/public';

const runtime = await WebKitApplication.run();
const apiUrl = configuration.apiUrl;
```

```text
environment.config.ts
        │
   webkit build            writes the environments and public values into .webkit
        │
 WebKitApplication.run     registers the assemblies and returns the runtime scope
```

> [!NOTE]
> Public values are resolved at build time and ship to the browser. A missing value without a default fails the build. See [WebKit](./packages/webkit).

> [!TIP]
> Nuxt applications add [NuxtKit](./packages/nuxtkit) on top of WebKit.

<br>

## 3. 💻 Development

[![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)

**Prerequisites:** [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io)

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm lint
pnpm format
pnpm typecheck
pnpm test
```

See [Contributing](./CONTRIBUTING.md) for engineering rules and the contribution workflow.

<br>

## 4. 📄 License

[MIT](./LICENSE)
