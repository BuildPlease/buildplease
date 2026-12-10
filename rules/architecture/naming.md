# Naming

## Types

Every role suffix belongs to one layer of `layers.md`:

| Layer        | Suffix                    | Responsibility                    |
| ------------ | ------------------------- | --------------------------------- |
| Presentation | `Formatter`               | value representation for people   |
| Presentation | `ViewModel`               | state and actions of one view     |
| Transport    | `DTO` / `Schema`          | transport contract / validation   |
| Transport    | `Handler`                 | transport adapter                 |
| Transport    | `Endpoint`                | one remote operation contract     |
| Transport    | `Interceptor`             | request/response pipeline step    |
| Application  | `Controller`              | technical/application capability  |
| Application  | `UseCase`                 | one application operation         |
| Application  | `Generator`               | value/data generation             |
| Domain       | `Model`                   | reusable identity-less data       |
| Adapter      | `Repository`              | persistence boundary              |
| Adapter      | `Converter`               | runtime-validated conversion      |
| Adapter      | `Client`                  | connection to an external service |
| Adapter      | `Row`                     | selected persistence record       |
| Adapter      | `InsertRow` / `UpdateRow` | writable persistence record       |
| Composition  | `Assembly`                | DI registration of one feature    |
| Composition  | `Factory`                 | value/implementation creation     |
| Composition  | `Provider`                | capability selection/supply       |

| Any layer           | Meaning                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| `Input` / `Options` | caller parameters                                                            |
| `<Contract>Impl`    | the one implementation of an injected contract                               |
| concept only        | value type or value set (`ByteUnit`, `Weekday`)                              |
| `<Package>` prefix  | a package's base composition/resource (`CoreAssembly`, `ApiKitL10nResource`) |

Validation is an application capability: `<Concept>ValidationController`.

Type names use concept first, role second:

```text
DateTimeFormatter
RandomValueGenerator
TemporaryFileRepository
ConfigurationController
```

DI paths group reusable role families for lookup; see `dependency-injection.md`.

## Methods

| Method                                  | Meaning                             |
| --------------------------------------- | ----------------------------------- |
| `init()`                                | synchronous constructor-owned setup |
| `configure()`                           | apply configuration                 |
| `start()` / `stop()` / `quit()`         | resource lifecycle                  |
| `load*()`                               | read external source                |
| `resolve*()`                            | derive validated runtime value      |
| `find*()` / `list*()`                   | optional/collection lookup          |
| `get*()`                                | required value/direct access        |
| `make*()`                               | value built from inputs, no effects |
| `create*()` / `update*()` / `delete*()` | mutation                            |

## Rules

- One concept uses one term across layers.
- Names describe responsibility, not implementation detail.
- Acronyms keep their established contract form (`DTO`, `OpenAPI`, `I18n`, `L10n`).
- Method names describe ownership and lifecycle semantics.
