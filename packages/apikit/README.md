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
    host: from.env('SERVER_HOST').default('127.0.0.1'),
    port: from.env('SERVER_PORT').default('30000'),
  },
});
```

<br>

## Build

Prepare the application metadata:

```bash
apikit build
```

<br>

## Runtime

[![Fastify](https://img.shields.io/badge/Fastify-000000?logo=fastify&logoColor=white)](https://fastify.dev/)

Run the application with a selected environment:

```bash
apikit run --env production -- node dist/main.js
```

Start from the application entrypoint:

```ts
import { ApiKitApplication } from '@buildplease/apikit';
import { appAssembly } from './app';

await ApiKitApplication.run({
  assemblies: () => [...appAssembly()],
});
```

<br>

## License

MIT
