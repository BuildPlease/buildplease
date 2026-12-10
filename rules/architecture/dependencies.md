# Dependencies

## Map

| Ownership                          | Declaration                              |
| ---------------------------------- | ---------------------------------------- |
| package manager                    | exact root `packageManager` version      |
| one installed manifest owner       | exact version in that manifest           |
| multiple installed manifest owners | exact version in pnpm default catalog    |
| consumer runtime contract          | caret range from the supported minimum   |
| workspace package                  | `workspace:*` / owned workspace protocol |

| pnpm setting             | Value   |
| ------------------------ | ------- |
| `autoInstallPeers`       | `true`  |
| `strictPeerDependencies` | `true`  |
| `verifyDepsBeforeRun`    | `false` |
| `shamefullyHoist`        | `false` |

## Shape

```json
{
  "dependencies": {
    "jiti": "catalog:"
  },
  "peerDependencies": {
    "zod": "^4.6.7"
  }
}
```

```text
package source -> declared dependency -> public package export
```

## Rules

- Root `packageManager` pins the repository pnpm version.
- Keep peer minimums at the versions consumers can use. Pin the workspace's test and build versions in `devDependencies`.
- Each package declares the external dependencies it imports.
- Keep implementation-only dependencies private.
- Public contracts may expose third-party types and primitives when they are an intentional part of a supported capability or integration.
- Do not introduce redundant wrappers solely to hide third-party types.
- Core Logger exposes Pino `instance` and `child()` for public framework integrations such as Fastify.
- Repository-only CLI/toolchain dependencies stay at root when packages only use them through repository scripts.
- Compatibility hoists/overrides are narrow, verified and removable.
- `pnpm-lock.yaml` is pnpm-owned generated output.
