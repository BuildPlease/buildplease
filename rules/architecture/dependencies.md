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
- Utility libraries stay behind the capability that owns them: public contracts expose no utility-library types or functions. Platform frameworks (Fastify, Nuxt, Vue, zod, inversify) may appear in contracts.
- Core Logger exposes Pino `instance` and `child()` for public framework integrations such as Fastify.
- Repository-only CLI/toolchain dependencies stay at root when packages only use them through repository scripts.
- Compatibility hoists/overrides are narrow, verified and removable.
- `pnpm-lock.yaml` is pnpm-owned generated output.
