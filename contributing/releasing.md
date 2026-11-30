# Releasing

**Nothing is published until `@effect/ui-kit` is on npm.**

## Changesets

Every change apps can notice gets a changeset (`pnpm changeset`). Class names, data attributes and CSS variables are public API, so renaming one is a breaking change.

## The ui-kit pin

Effect UI publishes a pkg.pr.new snapshot for every commit. `pnpm-workspace.yaml` overrides `@effect/ui` and `@effect/ui-kit` to one commit's snapshots. `pnpm bump-ui-kit [commit]` checks both snapshots exist, moves the pin and runs check, build and test.

## Package rules

`scripts/check-packages.mjs` (part of `pnpm lint`) checks:

- only `clickboard-ui` is public; every other package is private
- every package is ESM and MIT
- `clickboard-ui` has no runtime dependencies, has its peer dependencies, keeps CSS as side effects, and blocks `./internal/*` in its exports
- both ui-kit pins point at the same commit
