# Releasing

Use independent manual versions.
Change the package version in `package.json`, merge it, then run **Release** from GitHub Actions.

```text
release.yml
│
├── Step 1 ──: install / build / typecheck / test
│
├── Step 2 ──: scripts/release.ts
│      ├── loads public workspace packages in dependency order
│      ├── packs every package and stops before publishing when one fails
│      ├── publishes each package with pnpm
│      ├── counts versions already published as published
│      ├── skips packages whose workspace dependency failed or was skipped
│      ├── continues when an individual publish fails
│      └── writes pnpm-publish-summary.json
│
├── Step 3 ──: scripts/post-release.ts
│      ├── reads publishedPackages from the publish summary
│      ├── finds each package directory in the workspace
│      ├── validates the complete release plan
│      ├── generates per-package Conventional Commit notes
│      ├── pushes package tags atomically
│      └── creates GitHub Releases
│
└── Step 4 ──: propagate publish failure
       └── fails the workflow if any package failed or was skipped
```

## Package release

One package version is one release identity:

```text
@buildplease/core@1.3.0
        │
        ├── npm package
        ├── core@1.3.0 Git tag
        └── core@1.3.0 GitHub Release
```

## Partial publish failure

Every package is packed before anything is published, so a package that fails to pack stops the release.
Packages are then published one by one in dependency order.
If one package fails, the remaining publishes are still attempted, except for packages that depend on a failed or skipped package: they are skipped and recorded with the reason (`@buildplease/core failed`).
Published packages are recorded in `pnpm-publish-summary.json` and finalized with their Git tags and GitHub Releases.

Packages absent from `publishedPackages` are ignored by post-release.
After finalization, the workflow is explicitly failed when any package failed or was skipped.

## Release notes

Release notes are generated per package from Conventional Commits that changed that package since its previous package tag.
Package relevance is based on changed paths, not commit scope. Root and shared repository changes are not propagated to package release notes.

Breaking changes are detected from both `type!:` / `type(scope)!:` headers and `BREAKING CHANGE:` notes.
User-facing notes include breaking changes, features, fixes, performance changes, and refactors. Documentation, CI, test, build, and chore commits are omitted unless explicitly marked as breaking changes.
