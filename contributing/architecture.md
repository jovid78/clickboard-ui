# Architecture

## Packages

- `clickboard-ui`: the only published package. Components, their CSS, `tokens.css`, shipped themes, token types and icons.
- `@clickboard-ui/tokens`: DTCG source and the generator for `tokens.css`, TypeScript types and the JSON manifest. Build time only.
- `@clickboard-ui/test-utils`: shared fixtures, checkers and contrast tools.

## Dependencies

`effect` is the only peer dependency; Effect UI and ui-kit are part of it (`effect/ui`, `effect/ui/kit`). `clickboard-ui` has no runtime dependencies of its own.

## Layers

Tokens ([tokens.md](tokens.md)) → base styles (`src/base.css`) → components (one `.css` file each, from 0.6) → composites. See [planning/STYLING.md](../planning/STYLING.md).

## How styles reach apps

Each component module imports its own stylesheet. `scripts/build-css.mjs` compiles every `src/**/*.css` file to `dist/` with Lightning CSS, file by file, for the browsers in the package's `browserslist` ([BROWSERS.md](../packages/clickboard-ui/BROWSERS.md)). Then `scripts/build-delivery.mjs` writes `styles.css` and the `no-css/` modules for apps that load CSS themselves. `pnpm delivery` checks every way of loading it ([planning/phase-0.3.md](../planning/phase-0.3.md)).
