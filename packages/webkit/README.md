<div align="center">
  <h1>@buildplease/webkit</h1>
  <p>WebKit is the BuildPlease runtime and infrastructure kit for web applications.</p>
  <hr>
</div>

<br>

## 1. Installation

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.12.0-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

WebKit requires Node.js `>=20.12.0` when installed in a Node.js environment.

```bash
pnpm add @buildplease/core @buildplease/webkit
```

<br>

## 2. Features

- dependency injection and application assemblies
- asynchronous operations and remote resources
- HTTP requests, interception, and error handling

<br>

## 3. How to use

### 3.1 Configuration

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

### 3.2 Build

Run before the application's framework build:

```bash
webkit build
webkit build --env-file .env.production
```

`--dir` and `--env-file` resolve against the working directory. Variables already set in the process take precedence over the env file.

WebKit generates `.webkit/public.mjs` and its `.d.mts` declaration at build time. Public values ship to the browser.

Empty strings and whitespace are preserved. Defaults apply only to missing values, and a missing value without a default fails the build.

Register the import in the application's `package.json`:

```json
{
  "imports": {
    "#webkit/public": "./.webkit/public.mjs"
  }
}
```

### 3.3 Runtime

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

### 3.4 HTTP

An `HttpClient` subclass creates the client that every request runs on. Define a request once with `defineHttpRequest()` and run it with `httpClient.execute()`.

| `HttpClient` option   | Use                                                                    |
| --------------------- | ---------------------------------------------------------------------- |
| `requestOptions`      | Client defaults, merged before request and caller options              |
| `requestInterceptors` | Applied in registration order after all request options are merged     |
| `errorInterceptor`    | Handles errors produced by secured remote resources                    |
| `asyncQueue`          | Queue that runs the requests. Share one to interrupt clients together. |

A failed request rejects with `HttpError`, `NetworkError`, `TimeoutError`, `CanceledError`, `ConversionError` or `UnknownError`.

<br>

## 4. Demo

One `src/main.ts` with the `apiUrl` from the configuration above: an HTTP client bound by an assembly and a request run through it.

```ts
import {
  type Assembly,
  type AssemblyContainer,
  HttpClient,
  type HttpRequestOptions,
  defineHttpRequest,
} from '@buildplease/webkit';
import { WebKitApplication } from '@buildplease/webkit/browser';
import configuration from '#webkit/public';

type Fetch = (path: string) => Promise<Response>;

class FetchHttpClient extends HttpClient<Fetch> {
  protected override createClient(options: HttpRequestOptions): Fetch {
    return (path) =>
      fetch(`${configuration.apiUrl}${path}`, { credentials: options.credentials, headers: options.headers });
  }
}

const HttpClientSymbol = Symbol.for('Example.HttpClient');

class ExampleAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind(HttpClientSymbol).toConstantValue(new FetchHttpClient());
  }
}

const runtime = await WebKitApplication.run({
  hooks: { assemblies: () => [new ExampleAssembly()] },
});

const httpClient = runtime.scope.getInstance<FetchHttpClient>(HttpClientSymbol);
const hello = defineHttpRequest<Fetch, { message: string }>(async (fetch) => (await fetch('/hello/Ada')).json());

console.log(await httpClient.execute(hello));
```

With `APP_API_URL` in `.env.production` pointing to the running [ApiKit demo](../apikit#3-demo):

```bash
webkit build --env-file .env.production
node src/main.ts
```

```text
{ message: 'Hello, Ada' }
```

> [!NOTE]
> Node.js runs `src/main.ts` directly by stripping its types. In a browser, the API needs CORS for the page's origin.

<br>

## 5. License

MIT
