# @buildplease/webkit

WebKit is the BuildPlease runtime and infrastructure kit for web applications.

## Installation

```bash
pnpm add @buildplease/core @buildplease/webkit
```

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

WebKit generates `.webkit/public.mjs` and its `.d.mts` declaration. Public values are resolved at build time and ship to the browser. A blank variable counts as missing, and a missing value without a default fails the build.

Register the import in the application's `package.json`:

```json
{
  "imports": {
    "#webkit/public": "./.webkit/public.mjs"
  }
}
```

## Runtime

The same startup runs in the browser and on the server:

```ts
import { WebKitApplication } from '@buildplease/webkit';
import { appAssembly } from './app';

const runtime = await WebKitApplication.run({
  assemblies: [...appAssembly()],
});
```

## Features

- dependency injection and application assemblies
- asynchronous operations and remote resources
- HTTP requests, interception, and error handling

## License

MIT
