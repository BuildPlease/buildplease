# Cryptography

## Map

| Secret                               | Persisted representation                        |
| ------------------------------------ | ----------------------------------------------- |
| user password                        | Argon2id/password KDF                           |
| short PIN/verification/recovery code | HMAC/keyed construction with application secret |
| high-entropy bearer token            | SHA-256 digest when raw recovery is unnecessary |

## Shape

```text
password      -> Argon2id
6-digit code  -> HMAC(secret, code/context)
256-bit token -> SHA-256 digest
```

## Rules

- Generate secrets with a cryptographically secure RNG.
- Password KDF parameters are deployment-owned.
- Enumerable low-entropy values use keyed protection.
- Use constant-time comparison where applicable.
- Keys/secrets stay outside persisted application data and source control.
- Deliberate operational diagnostics, telemetry and client-facing errors exclude credentials, tokens and codes. Explicitly enabled raw HTTP debug logging is a development diagnostic; keep it disabled in production and restrict access to its output.
- Long-lived key changes use an explicit versioned rotation strategy.
