# Releasing

**Nothing is published yet.**

## Changesets

Every change apps can notice gets a changeset (`pnpm changeset`). Class names, data attributes and CSS variables are public API, so renaming one is a breaking change.

## The `effect` range

Effect UI ships inside `effect` (`effect/ui`, `effect/ui/kit`) and is experimental: its API may change in minor releases. So `effect` is a peer dependency with a tilde range (`~4.2.1`), which gives apps patch updates only.

To move to a new minor:

1. Read the UI entries in `effect`'s changelog (`packages/effect/CHANGELOG.md` in the [effect clone](references.md)).
2. Change the range everywhere (`packages/clickboard-ui`, `apps/delivery`, the root `package.json`) and run `pnpm install`.
3. Run `pnpm lint`, `pnpm check`, `pnpm test`, `pnpm specimen:screenshots` and `pnpm delivery`.
4. Add a changeset: a new required `effect` minor is a breaking change for apps.

## Package rules

`scripts/check-packages.mjs` (part of `pnpm lint`) checks:

- only `clickboard-ui` is public; every other package is private
- every package is ESM and MIT
- `clickboard-ui` has no runtime dependencies, has its peer dependencies, keeps CSS as side effects, and blocks `./internal/*` in its exports
- the `effect` peer range is a tilde range
