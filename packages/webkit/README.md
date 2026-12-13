<div align="center">
  <h1>@buildplease/webkit</h1>
  <p>WebKit is the BuildPlease runtime and infrastructure kit for web applications.</p>
  <hr>
</div>

<br>

## Installation

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.12.0-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

WebKit requires Node.js `>=20.12.0` when installed in a Node.js environment.

```bash
pnpm add @buildplease/core @buildplease/webkit
```

<br>

## Configuration

Define `environment.config.ts` with the sources of `@buildplease/core`:

```ts
import { defineSource, defineWebKitConfiguration } from '@buildplease/webkit/node';

const from = defineSource({});

export default defineWebKitConfiguration({
  public: {
    apiUrl: from.env('APP_API_URL'),
    cookieName: from.static('session'),
    locale: from.env('APP_LOCALE').default('en'),
  },
});
```

Run before the application's framework build:

```bash
webkit build
webkit build --env-file .env.production
```

`--dir` and `--env-file` resolve against the working directory. Variables already set in the process take precedence over the env file.

WebKit generates `.webkit/public.mjs` and its `.d.mts` declaration. Public values are resolved at build time and ship to the browser. Empty strings and whitespace are preserved; defaults apply only to missing values. A missing value without a default fails the build.

Register the import in the application's `package.json`:

```json
{
  "imports": {
    "#webkit/public": "./.webkit/public.mjs"
  }
}
```

<br>

## Runtime

Choose the `WebKitApplication` entry point for the scope you need.

| Import                        | Use                                         | Startup failure               |
| ----------------------------- | ------------------------------------------- | ----------------------------- |
| `@buildplease/webkit/browser` | Browser application                         | Rejects the startup promise   |
| `@buildplease/webkit/node`    | Node process                                | Exits with code 1             |
| `@buildplease/webkit`         | Host-managed scope, such as one SSR request | Returns the error to the host |

The browser and Node entry points use the corresponding `CoreApplication`. All three register the framework assemblies before the application assemblies.

```ts
import { WebKitApplication } from '@buildplease/webkit/browser';
import { appAssembly, prepare, close } from './app.js';

const runtime = await WebKitApplication.run({
  hooks: {
    assemblies: () => [...appAssembly()],
    prepare: ({ scope }) => prepare(scope),
    close: ({ scope }) => close(scope),
  },
});

// At shutdown
await runtime.close();
```

The runtime awaits `prepare` before returning the scope. Repeated calls to `close()` share one cleanup operation.

<br>

## Features

- dependency injection and application assemblies
- asynchronous operations and remote resources
- HTTP requests, interception, and error handling

<br>

## License

MIT
