<div align="center">
  <h1>@buildplease/core</h1>
  <p>Core provides the shared application foundation and configuration primitives.</p>
  <hr>
</div>

<br>

## Installation

```bash
pnpm add @buildplease/core
```

<br>

## Configuration

Core provides typed configuration contracts and resolvers:

```ts
import { defineConfiguration, field, resolveConfiguration } from '@buildplease/core/node';

const ServerConfiguration = defineConfiguration('server', {
  host: field.nonBlankString(),
  port: field.number(),
});

const server = await resolveConfiguration(ServerConfiguration, {
  host: '127.0.0.1',
  port: 3000,
});
```

Environment sources preserve empty strings and whitespace. `field.string()` checks only the string type;
`field.nonBlankString()` trims and rejects blank strings. Source defaults and `.required()` apply only to nullish values.

<br>

## ObjectId

`id.value` is the trimmed identifier. Both `equals()` and `compare()` trim string arguments.

For an empty or whitespace-only string, `equals()` returns `false` and `compare()` throws.

<br>

## Application runtime

Use the explicit runtime surface:

```ts
import { CoreApplication } from '@buildplease/core/browser';
// or: @buildplease/core/node
```

<br>

## License

MIT
