<div align="center">
  <h1>@buildplease/apikit</h1>
  <p>ApiKit is the BuildPlease runtime and infrastructure kit for backend applications.</p>
  <hr>
</div>

<br>

## Installation

```bash
pnpm add @buildplease/core @buildplease/apikit
```

<br>

## Configuration

Define `environment.config.ts`:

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

<br>

## Build

Generate the application metadata in `.apikit/` before compiling your TypeScript entrypoint.

```bash
apikit build
```

<br>

## Runtime

[![Fastify](https://img.shields.io/badge/Fastify-000000?logo=fastify&logoColor=white)](https://fastify.dev/)

The production environment above loads `.env.production` from the application directory. Create that file and compile `src/main.ts` to `dist/main.js` before running the application.

```bash
apikit run --env production -- node dist/main.js
```

Start from the application entrypoint:

```ts
import { ApiKitApplication } from '@buildplease/apikit';
import { appAssembly } from './app.js';

await ApiKitApplication.run({
  assemblies: () => [...appAssembly()],
});
```

<br>

## Email

Resolve `EmailDeliveryController` through `Symbols.DI.Email.DeliveryController`. Its `send()` method accepts a rendered `EmailMessage` or an `EmailTemplate<TData>`. Templates render with the default EJS formatter. A failed render is logged and rejected before SMTP opens.

| Setting               | Purpose                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------- |
| `email.templatesPath` | Template directory, such as `Resources.Email.Templates`. Defaults to `./src/templates`. |
| `email.globals`       | Shared values under `globals`, including a default UTC `generatedDate`.                 |
| `templatePath`        | File relative to the template directory. The `.ejs` extension is optional.              |
| `fallbackPath`        | Alternative file in the same directory tree if the primary file is missing.             |

<br>

## License

MIT
