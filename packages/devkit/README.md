<div align="center">
  <h1>@buildplease/devkit</h1>
  <p>DevKit provides shared development tooling for TypeScript repositories.</p>
  <hr>
</div>

<br>

## Installation

```bash
pnpm add -D @buildplease/devkit
```

<br>

## Configuration

Define `devkit.config.ts` when repository defaults need to change:

```ts
import { defineDevKitConfig } from '@buildplease/devkit';

export default defineDevKitConfig({
  format: {
    mode: 'override',
    include: ['apps', 'packages'],
  },
});
```

<br>

## Commands

```bash
pnpm exec devkit run clean
pnpm exec devkit run clean-deep [--cache] [--lock]
pnpm exec devkit run dep-check
pnpm exec devkit run dep-update
pnpm exec devkit run format
pnpm exec devkit run format-fix
pnpm exec devkit run lint
pnpm exec devkit run lint-fix
```

> [!CAUTION]
> `clean.targets` and `clean.directories` must be relative paths inside the repository and owning project, respectively. All selected paths are validated before deletion; existing paths resolving outside their owner are rejected.
> `clean-deep` is a separate destructive command; run it only from the intended repository root.

<br>

## License

MIT
