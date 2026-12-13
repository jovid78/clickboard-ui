# Phase 0.3: CSS delivery

What Phase 0.3 delivered: how apps load clickboard-ui's CSS, the checks that prove it, and the rules that keep component CSS on tokens. Back to [PLAN.md](PLAN.md#phases).

## In one paragraph

The package now ships its CSS four ways: imported by each component module (the default), all in `styles.css`, one file per component under `css/`, and modules without CSS imports under `no-css/`. `pnpm delivery` packs the package as it would be published, installs it in three small apps (Vite, Effect UI server rendering, Lightning CSS bundling the CSS), and checks the build output and the pages in Chromium, Firefox and WebKit. A lint keeps component CSS on tokens. There are no components yet, so two stand-ins take their place until Phase 0.6.

## Deliverables

| # | Deliverable | Where | Status |
|---|---|---|---|
| 1 | Browser target and the color exception | [packages/clickboard-ui/BROWSERS.md](../packages/clickboard-ui/BROWSERS.md), `browserslist`, `scripts/build-css.mjs` | Done |
| 2 | CSS lint: tokens only, no undeclared `--cb-` variables | `scripts/check-css.mjs` (in `pnpm lint`) | Done |
| 3 | `styles.css` and the `no-css/` modules | `scripts/build-delivery.mjs` (in the package build), exports in `package.json` | Done |
| 4 | Stand-in components | `packages/clickboard-ui/src/stand-in/` | Temporary: delete in Phase 0.6 |
| 5 | Delivery apps and checks | `apps/delivery/` (`pnpm delivery`), CI job `delivery` | All checks pass |
| 6 | Size budget | `apps/delivery/budget.json` | Everything under budget |
| 7 | App setup docs | [package README](../packages/clickboard-ui/README.md#loading-the-css) | Done |

## What the checks prove

| Check | How |
|---|---|
| Tree-shaking | The Vite app imports one stand-in from the package root. The other's JavaScript and CSS must be missing from the main bundle. (Since 0.6: it imports Button from `clickboard-ui/button`; Dialog and Select must be missing. The root no longer exports components.) |
| Per-route CSS | A lazy route imports the other stand-in. Its CSS must be in its own file. (Since 0.6: Select.) |
| Layer order | The lazy route's stylesheet has a `cb.reset` rule that would beat the first stand-in's `cb.components` rule if loading later could reorder layers. The first stand-in must keep its color. (Since 0.6: Button must stay styled after the lazy route loads, and every built stylesheet must open by declaring the layers in order.) |
| Server rendering | Effect UI's plugin prerenders the page. It must contain the markup, link the CSS, and be styled with JavaScript turned off. |
| CSS without JS imports | `styles.css` and per-component files, bundled by Lightning CSS through the package's exports. The `no-css/` modules must add no CSS to the JS bundle. |
| Tokens in browsers | `light-dark()`, themes and `color-mix()` tokens resolve in Chromium, Firefox and WebKit. |
| Types | The apps type-check against the packed package, using `vars` and `TokenName`. |
| Sizes | Every published stylesheet is under its gzipped budget. |

## Sizes today (gzipped)

| File | Size | Budget |
|---|---|---|
| `tokens.css` | 2.5 KB | 4 KB |
| `themes/etherfield.css` | 2.4 KB | 4 KB |
| `base.css` | 0.4 KB | 1 KB |
| each stand-in | 0.2 KB | 1.5 KB |
| `styles.css` | 2.9 KB | 50 KB |

## Decided in this phase

- **Browsers:** Baseline Widely available, except color features, which may be used once Baseline Newly available. See BROWSERS.md.
- **Test apps:** Vite only as the bundler, since Effect UI, Foldkit and Fluid Functionalism all use it. Server rendering uses Effect UI's own plugin. webpack and esbuild aren't tested.
- **Server rendering:** works through Effect UI's plugin, with `ssr: { noExternal: ["effect", "clickboard-ui"] }` in the app's Vite config (needed since `effect` 4.2, which no longer bundles component libraries on its own).
- **Nothing is published separately;** the package tree-shakes.
- **Apps use a bundler.** Plain HTML linking files in `dist/` isn't supported, so `dist/`'s layout isn't public API; only the package's exports are.

## Open

- **The budget numbers** are a first guess. Revisit them when the pilots land.
