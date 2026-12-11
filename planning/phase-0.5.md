# Phase 0.5: Icon and ThemeScope

What Phase 0.5 built: the two small pieces the pilots need. Back to [PLAN.md](PLAN.md#phases).

## In one paragraph

`Icon` draws an icon from icon data, and components get their icons by meaning from one module, `clickboard-ui/icon-set`. Apps choose their own icons at build time by aliasing that module in their bundler, so a replaced default is never bundled. `ThemeScope` gives part of the page its own theme, color mode or density. Both follow the API contract, and `pnpm delivery` proves the icon alias in a real build and in three browsers.

## Decisions

| # | Decision | Rather than |
|---|---|---|
| 1 | The icon set is chosen at build time, with a bundler alias on `clickboard-ui/icon-set`. Icons don't change while an app runs, and replaced defaults aren't bundled. | An Effect `Layer` (view functions like Button can't read services), or `Icons.configure()` at startup (bundles the replaced defaults, and the server and client entries must both call it) |
| 2 | Three icons copied from Iconoir 7.12.2 (`xmark`, `nav-arrow-down`, `check`), with its MIT notice, and no dependency yet. All of Iconoir and the converter come in Phase 1. | Adding the `iconoir` package now |
| 3 | `Icon(h, { props: { icon, label, size, classes } })`, decorative unless it has a `label` | ICONS.md's earlier `Icon(h, data, options?)` |
| 4 | Icon sizes use the existing `size.icon.*` tokens; one new token, `icon.stroke-width` (1.5) | Thin, regular and bold stroke tokens up front |
| 5 | No `focusable="false"` on icons: only old Internet Explorer needed it, and Effect UI's types reject it | |
| 6 | `ThemeScope` sets theme, color mode and density only. Contrast and motion apply to the whole page, so they stay on `<html>`. | All five attributes |
| 7 | `theme` takes only shipped themes. The generator now writes `themes` and `ThemeName` to `vars.ts`. | Any string |

## Deliverables

| # | Deliverable | Where | Status |
|---|---|---|---|
| 1 | `Icon`, `IconData`, `IconSet` | `packages/clickboard-ui/src/icon.ts`, `icon.css` | Done |
| 2 | The default icon set | `packages/clickboard-ui/src/icons/defaults.ts`, exported as `clickboard-ui/icon-set` and `clickboard-ui/icons/defaults` | Done |
| 3 | `ThemeScope` | `packages/clickboard-ui/src/theme-scope.ts` | Done |
| 4 | Tests | `packages/clickboard-ui/test/icon.test.ts`, `theme-scope.test.ts` | Done |
| 5 | Delivery checks: the alias replaces a default and leaves it out; without it, the defaults; the icon is SVG and sized by tokens in 3 browsers | `apps/delivery` (`vite-app/vite.config.ts`, `vite-app/src/icons.ts`) | All checks pass |
| 6 | App docs | [package README](../packages/clickboard-ui/README.md#icons), [ICONS.md](ICONS.md) | Done |
