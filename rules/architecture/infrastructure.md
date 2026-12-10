# Infrastructure

## Map

| Concern                          | Owner                     |
| -------------------------------- | ------------------------- |
| deployment topology              | infrastructure            |
| runtime services/network/storage | infrastructure            |
| secrets delivery                 | infrastructure            |
| application defaults/behavior    | application configuration |
| migrations/repair                | explicit mutation task    |
| health checks                    | read-only health boundary |

## Shape

```text
CI -> repository script -> build/release tooling

explicit deployment input
  -> rendered runtime configuration
  -> application
```

## Rules

- Infrastructure operations are deterministic and idempotent.
- Destructive operations resolve an explicit target first.
- Secrets, non-secret configuration and topology stay separate.
- Startup failures terminate the process with exit code 1.
- Request-scoped failures remain isolated to the affected request.
- Fatal process-level failures, such as uncaught exceptions and unhandled rejections, initiate shutdown and terminate the process with exit code 1.
- `SIGTERM` and `SIGINT` initiate graceful shutdown. Successful shutdown exits with code 0; failed cleanup exits with code 1.
