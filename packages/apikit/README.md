<div align="center">
  <h1>@buildplease/apikit</h1>
  <p>ApiKit is the BuildPlease runtime and infrastructure kit for backend applications.</p>
  <hr>
</div>

<br>

## 1. Installation

```bash
pnpm add @buildplease/core @buildplease/apikit
```

<br>

## 2. How to use

### 2.1 Configuration

Define the environments and the configuration in `environment.config.ts`:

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

| Source                   | Value                                                     |
| ------------------------ | --------------------------------------------------------- |
| `from.env(name)`         | Variable from the selected environment                    |
| `from.static(value)`     | Fixed value                                               |
| `from.byEnvironment({})` | One value per environment name                            |
| `from.compute(fn)`       | Value computed from the build and the environment         |
| `.default(value)`        | Value used when the source is missing                     |
| `.required()`            | Fails the configuration when the source is missing        |
| `.map(fn)`               | Transforms the value, for example to parse or validate it |

> [!NOTE]
> `server.identifier` is required. ApiKit only stores it, and the application reads it from the configuration controller.

### 2.2 Build

Generate the application metadata in `.apikit/` before compiling your TypeScript entrypoint.

```bash
apikit build
```

### 2.3 Run

[![Fastify](https://img.shields.io/badge/Fastify-000000?logo=fastify&logoColor=white)](https://fastify.dev/)

The production environment above loads `.env.production` from the application directory. Create that file and compile `src/main.ts` to `dist/main.js` before running the application.

```bash
apikit run --env production -- node dist/main.js
```

`ApiKitApplication.run()` starts the application from its entrypoint:

| Option       | Runs                                                                               |
| ------------ | ---------------------------------------------------------------------------------- |
| `assemblies` | Returns the application assemblies, registered after the framework assemblies      |
| `plugins`    | Registers Fastify routes and plugins with `server`, `scope` and the plugin options |
| `prepare`    | After every plugin is registered and before the server listens                     |
| `close`      | When the server closes                                                             |

### 2.4 Dependency injection

| Step               | Code                                                                 |
| ------------------ | -------------------------------------------------------------------- |
| Bind a service     | `container.bind(symbol).to(Service)` in an `Assembly`                |
| Register it        | `assemblies: () => [new AppAssembly()]` in `ApiKitApplication.run()` |
| Resolve it         | `scope.getInstance<Service>(symbol)`                                 |
| Framework services | `Symbols.DI`, such as `Symbols.DI.Email.DeliveryController`          |

The [demo](#3-demo) binds, registers and resolves a service in one file.

### 2.5 Email

Resolve `EmailDeliveryController` through `Symbols.DI.Email.DeliveryController`. Its `send()` method accepts a rendered `EmailMessage` or an `EmailTemplate<TData>`. Templates render with the default EJS formatter. A failed render is logged and rejected before SMTP opens.

| Setting               | Purpose                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------- |
| `email.templatesPath` | Template directory, such as `Resources.Email.Templates`. Defaults to `./src/templates`. |
| `email.globals`       | Shared values under `globals`, including a default UTC `generatedDate`.                 |
| `templatePath`        | File relative to the template directory. The `.ejs` extension is optional.              |
| `fallbackPath`        | Alternative file in the same directory tree if the primary file is missing.             |

<br>

## 3. Demo

One `src/main.ts` with the configuration above: a service bound by an assembly and a route that uses it.

```ts
import { type Assembly, type AssemblyContainer, ApiKitApplication } from '@buildplease/apikit';

const GreeterSymbol = Symbol.for('Example.Greeter');

class Greeter {
  public greet(name: string): string {
    return `Hello, ${name}`;
  }
}

class ExampleAssembly implements Assembly {
  public assemble(container: AssemblyContainer): void {
    container.bind(GreeterSymbol).toConstantValue(new Greeter());
  }
}

await ApiKitApplication.run({
  assemblies: () => [new ExampleAssembly()],
  plugins: ({ server, scope }) => {
    const greeter = scope.getInstance<Greeter>(GreeterSymbol);

    server.get<{ Params: { name: string } }>('/hello/:name', async (request) => ({
      message: greeter.greet(request.params.name),
    }));
  },
});
```

```bash
apikit build
apikit run --env production -- node src/main.ts
curl http://127.0.0.1:30000/hello/Ada
```

```text
{"message":"Hello, Ada"}
```

> [!NOTE]
> Node.js runs `src/main.ts` directly by stripping its types. Production runs the compiled `dist/main.js`.

<br>

## 4. License

MIT
