# Tokens

How the design tokens are written, combined and turned into CSS. The decisions behind them are in [planning/STYLING.md](../planning/STYLING.md).

## Where things are

| Path                                    | What                                                                                                                                                     |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/tokens/tokens/`               | The source: W3C DTCG JSON                                                                                                                                |
| `packages/tokens/tokens/resolver.json`  | Which files make up the base and each modifier                                                                                                           |
| `packages/tokens/src/`                  | The generator: loader and rules (`model.ts`), CSS (`css.ts`), resolving and colors (`resolve.ts`, `color.ts`), checks (`contrast.ts`, `field-manual.ts`) |
| `packages/tokens/reports/`              | Generated reports: contrast and Field Manual parity                                                                                                      |
| `packages/clickboard-ui/src/generated/` | Generated output that ships: `tokens.css`, `themes/*.css`, `vars.ts`, `tokens.json`                                                                      |
| `packages/clickboard-ui/src/base.css`   | Hand-written base styles (the focus indicator)                                                                                                           |
| `apps/specimen/`                        | A page showing every token, for review                                                                                                                   |

Never edit generated files. Change the JSON and run `pnpm tokens`. `pnpm lint` fails if a generated file is out of date.

## Commands

| Command                     | What it does                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `pnpm tokens`               | Validate the tokens, write the generated files and reports                                        |
| `pnpm tokens --check`       | The same checks, writing nothing (part of `pnpm lint`)                                            |
| `pnpm test`                 | Includes the generator's tests: rules, contrast, parity, gamut                                    |
| `pnpm specimen`             | The specimen page at http://localhost:4178                                                        |
| `pnpm specimen:screenshots` | Browser checks in Chromium, plus screenshots of every combination in `apps/specimen/screenshots/` |

## The source format

Standard DTCG: groups, `$type` (inherited from the group), `$value`, `$description`, and references like `{color.gray.12}`.

- **Colors** are `{ "colorSpace": "oklch", "components": [L, C, H] }`, with L from 0 to 1.
- **Dimensions** are `{ "value": 1, "unit": "rem" }`. Units are `rem` for spacing, sizes and type, and `px` for borders. We also allow `em`, for letter spacing (DTCG only has `px` and `rem`).
- **Relative colors** use our extension under `$extensions["ui.clickboard"]`:
  - `"alpha": 0.06` writes `color-mix(in oklab, <value> 6%, transparent)`
  - `"mix": { "with": "{color.gray.1}", "amount": 0.85 }` writes `color-mix(in oklab, <value> 85%, <with>)`

  Both stay references in the CSS, so they follow the theme and color mode at runtime.
- **Names** are lowercase letters, digits and `-`. A token's CSS variable is its path joined with `-` and prefixed with `--cb-`: `color.bg.canvas` → `--cb-color-bg-canvas`.

## Tiers

- **Primitive.** Color scales, `color.<scale>.<step>`. Six scales (`gray`, `accent`, `danger`, `success`, `warning`, `info`), each with steps 1–12 plus `contrast` (text on steps 9 and 10). In OKLCH, Radix style. Each step has a fixed job:

  | Steps | Job                                                       |
  | ----- | --------------------------------------------------------- |
  | 1–2   | App and subtle backgrounds                                |
  | 3–5   | Component backgrounds: normal, hover, pressed or selected |
  | 6–8   | Borders: subtle, normal, strong                           |
  | 9–10  | Solid fills: normal, hover                                |
  | 11–12 | Text: low and high contrast                               |

- **Semantic.** `color.bg.*`, `color.fg.*`, `color.border.*`, `color.focus.*`, `color.shadow`. Each one **must be a reference** to a scale step (optionally with `alpha` or `mix`). Never a value.
- **Component.** None yet. They're added when a component needs one, starting in Phase 0.6.
- **Other tokens** (space, size, radius, border width, focus, font, motion, shadow, opacity, z, `danger.*`, `icon.*`) hold values or references. A theme's own tokens go under its name (`etherfield.*`).

## Layers and modifiers

The base set is combined with **modifiers**, in the shape of the DTCG Resolver draft. Each modifier may only change one layer. The generator rejects a set that crosses its layer, so CSS can combine any choices without a file for each combination.

| Layer    | Tokens                             | Changed by                |
| -------- | ---------------------------------- | ------------------------- |
| scale    | `color.<scale>.<step>`             | color mode (dark), themes |
| semantic | other `color.*`                    | contrast (more), themes   |
| density  | `space.*`, `size.*`, `font.size.*` | density (compact)         |
| motion   | `motion.*`                         | motion (reduced)          |
| theme    | everything else                    | themes                    |

Themes may change scale, semantic and theme tokens, but not density or motion tokens. A theme can also bring its own "more contrast" file (the `contrast-more` list of its context in `resolver.json`), which may change only semantic tokens and applies after `modes/contrast-more.json`. A theme's own tokens go under its name (`etherfield.*`).

**What the generator checks**, failing on any problem:

- every scale has all 13 steps, in light and dark
- every reference points at an existing token of the same type, with no cycles
- semantic colors are references
- each override set stays in its layer, and only overrides known tokens with the same type
- a theme that sets a scale step's light value also sets its dark value
- every color is inside sRGB (browsers would clip it, and that changes contrast)
- every pair in `contrast.ts` passes WCAG 2: 4.5:1 for text, 3:1 for control edges and focus. It checks both themes, light and dark, and normal and more contrast.
- etherfield matches Field Manual in light mode (ΔE < 0.002)

## The CSS

Every stylesheet starts with the same layer order:

```css
@layer cb.reset, cb.tokens, cb.themes, cb.modes, cb.theme-modes, cb.base, cb.components, cb.theme-styles;
```

- `cb.tokens`: base values on `:root`. Each scale step is one `light-dark(<light>, <dark>)`, and `color-scheme` picks the side.
- `cb.themes`: each theme's values under `[data-cb-theme="<name>"]`.
- `cb.modes`: contrast, density and motion. They come after themes, so "more contrast" wins over a theme's own semantic colors.
- `cb.theme-modes`: a theme's own "more contrast" changes, which win over the base mode's. Etherfield uses it to keep error text ink or paper.
- `cb.base` and `cb.components`: styles. `cb.theme-styles`: a theme's structural CSS beyond tokens (none yet).

`scripts/build-css.mjs` fails if a compiled file's layer order differs. Lightning CSS's minifier splits the statement, but keeps the order.

### Attributes

| Attribute            | Values                                                     | Where                   |
| -------------------- | ---------------------------------------------------------- | ----------------------- |
| `data-cb-theme`      | `default`, `etherfield`                                    | `<html>` or any element |
| `data-cb-color-mode` | `light`, `dark` (unset: follow the system)                 | `<html>` or any element |
| `data-cb-density`    | `comfortable`, `compact`                                   | `<html>` or any element |
| `data-cb-contrast`   | `normal`, `more` (unset: follow `prefers-contrast`)        | `<html>` only           |
| `data-cb-motion`     | `full`, `reduced` (unset: follow `prefers-reduced-motion`) | `<html>` only           |

### Why alias tokens are declared on every scope

A custom property that holds `var(--x)` is resolved where it's declared, and children inherit the result. If `--cb-color-fg-muted: var(--cb-color-gray-11)` were only on `:root`, a nested `[data-cb-theme="etherfield"]` that changes `gray-11` wouldn't change `fg-muted`. So every alias token is declared again on `:root, [data-cb-theme], [data-cb-color-mode], [data-cb-density]`. Theme and mode overrides that are aliases also have a descendant form (`[data-cb-theme="etherfield"] :is(…)`).

`light-dark()` doesn't have this problem. Unregistered custom properties are substituted as text, so `light-dark()` is evaluated where it's used, with that element's `color-scheme`.

**Limits:**

- Nesting works one level for themes: a themed panel inside a page with another theme. Themes nested inside each other more deeply aren't supported.
- Contrast and motion are page-level preferences, so they only work on `<html>`.

## Switches

Some theme choices aren't values but styles. A **switch** is a token of type `keyword` (our extension; DTCG has no such type) whose value picks a style. Only the switches listed in `SWITCHES` in `packages/tokens/src/model.ts` may use it, and only with their listed values. The generator outputs the switch itself and the variables each value derives (`DERIVED` in `packages/tokens/src/css.ts`). Components use the derived variables and never branch on the switch. A derived variable may use other tokens, like `danger.stripe-width` in the hazard stripes, so its details stay themable.

| Switch         | Values                      | Derives                                                                                                                        |
| -------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `danger.style` | `solid` (default), `hazard` | `--cb-danger-stripe`, `--cb-danger-mark-border`, `--cb-danger-mark-width`, `--cb-danger-highlight`, `--cb-danger-highlight-fg` |

## Adding or changing a token

1. Edit the JSON in `packages/tokens/tokens/`. Put it in the tier and layer it belongs to. A semantic color must point at a scale step.
2. Run `pnpm tokens`. Fix anything it reports.
3. If it's a new color pair components will use, add it to `PAIRS` in `packages/tokens/src/contrast.ts`.
4. Check it in the specimen (`pnpm specimen`).
5. Renaming or removing a token is a breaking change. CSS variable names are public API.

## Pitfalls

- **Never set `font-size` on `:root` from a token.** It changes what `rem` means, and compact density then shrinks every rem-based size twice. Put text sizes on `body`.
- **Scales come from a draft script.** `packages/tokens/scripts/draft-scales.ts` wrote the first scale values. After review, the JSON is the source; delete the script then (see [planning/review-steps.md](../planning/review-steps.md)).
