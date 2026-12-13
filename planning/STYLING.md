# clickboard-ui: styling and themes

How clickboard-ui ships its styles and themes, and how apps load and change them. [PLAN.md](PLAN.md) has the summary.

## Decision

**Plain CSS.** The package ships compiled CSS files and CSS variables. Apps need no styling tool and no build plugin: any app can use clickboard-ui, whether it uses Panda, Tailwind or nothing.

Alternatives considered:

| Option | Why not |
|---|---|
| Panda CSS design system (`panda lib`) | Panda finds styles by reading the app's source, but it can't see a variant picked in an Effect UI call (`Button(h, { props: { variant } })`). So every variant must be generated, and apps probably load every component's styles anyway. Apps must adopt Panda, and its design-system packaging is new in v2 with several unproven points. |
| StyleX | Handles runtime variants and per-use loading well, but apps need its compiler, it restricts selectors (no `[data-state]` styling), and it's untested with Effect UI. |
| vanilla-extract | Theme contracts are good, but there's no real gain over plain CSS for a library, and it adds a build tool. |

What we give up: typed app-wide restyling in a config file (Panda's `theme.extend.recipes`) and typed `css()` for app authors. Apps restyle through tokens, data attributes and layered CSS instead. There is no optional Panda preset: one styling solution only.

## Authoring

- One stylesheet per component, next to its module: `button.ts` and `button.css`.
- Native CSS: nesting, `@layer`, logical properties, `color-mix()`, `light-dark()`. The build (Lightning CSS) minifies and lowers syntax to the supported browsers.
- Components use tokens only (CSS variables). A lint fails on raw colors, sizes or durations in component CSS, and on any `var(--cb-…)` that isn't a declared token.
- Markup hooks:
  - one class per component and per part: `cb-button`, `cb-dialog-title`
  - variants and sizes as data attributes: `[data-variant="ghost"]`, `[data-size="sm"]`
  - state from ui-kit's data attributes and ARIA: `[data-state="open"]`, `[aria-invalid="true"]`, `[data-disabled]`

  Classes, data attributes and component tokens are the public styling API, so they're covered by semver.

## Tokens

- **Source:** W3C DTCG JSON in three tiers: primitive, semantic, component.
- **Primitive colors are Radix-style 12-step scales** (`gray.1–12`, `accent.1–12`, and one per status color), in OKLCH. Each step has a fixed job: 1–2 backgrounds, 3–5 component backgrounds, 6–8 borders, 9–10 solid fills, 11–12 text.
- **Semantic tokens only point at scale steps** (`fg.muted = {gray.11}`), the same in every mode. The names are drafted in 0.2.
- **Component tokens** are added only when a component needs them, starting with the 0.6 pilots.
- **Units:** `rem` for spacing, sizes and type, `px` for borders.
- **Fonts:** a token for each role (body, heading, mono, …). The default theme uses the system font stack.
- **Motion, focus and radii** tokens are part of 0.2. Motion durations drop to zero under reduced motion.
- **Generated** by our own script in `packages/tokens` (not Style Dictionary):
  - `tokens.css`: every token as a CSS variable (`--cb-color-fg-muted`, `--cb-button-radius`), with condition values (below)
  - one CSS file per extra theme (`themes/etherfield.css`)
  - TypeScript: token-name types, and a `vars` object whose values are `var(…)` strings (`vars.color.fg.muted`), so apps get typed references in inline styles
  - a JSON manifest for docs, agents and the contrast checker

  It resolves references, checks types, fails when a theme defines a scale without all its steps or a light value without its dark one, and enforces the modifier layers below. Any other token a theme leaves out falls back to the default theme's value. In 0.2 it runs only in our build; apps get it as a CLI later, with the theme builder.
- The `--cb-` prefix keeps variables and classes clear of app CSS.

## Modes and themes in DTCG

DTCG's format has no modes, so we follow the shape of its draft Resolver module: a base set, plus **modifiers** whose choices (contexts) point at override sets.

```
base/          primitives, semantic, component
modifiers:
  theme:      default → (base) | etherfield → themes/etherfield/
  color-mode: light → (base)   | dark → modes/dark.json
  contrast:   normal → (base)  | more → modes/contrast-more.json
  density:    comfortable → (base) | compact → modes/compact.json
  motion:     full → (base)  | reduced → modes/reduced-motion.json
```

**Each modifier changes one layer only**, so CSS combines them and no file is needed per combination. The generator rejects a set that crosses its layer.

| Modifier | Changes | CSS |
|---|---|---|
| color-mode | the primitive color scales only | one `light-dark()` per scale step: `--cb-color-gray-11: light-dark(…, …)` |
| contrast | which step semantic tokens point at (`fg.muted → {gray.12}`, stronger borders) | `@media (prefers-contrast: more)` and `[data-cb-contrast="more"]` |
| density | size, spacing and font-size tokens (control heights and font sizes too) | `[data-cb-density="compact"]` |
| motion | motion tokens only (durations and easings) | `@media (prefers-reduced-motion: reduce)` and `[data-cb-motion="reduced"]` |
| theme | its own scales (light and dark), fonts, and semantic mappings where it differs | `[data-cb-theme="etherfield"]` |

If a theme ever needs something this can't express (for example its own contrast mapping), we add a set for that one combination then.

## Conditions

| Condition | How |
|---|---|
| Light / dark | `light-dark()` on the scale steps, with `color-scheme` set by `[data-cb-color-mode="light|dark"]` or the system default |
| Theme | `[data-cb-theme="<name>"]` on `<html>` or any element, to theme just that part of the page |
| High contrast | `@media (prefers-contrast: more)` and `[data-cb-contrast="more"]`, on `<html>` only |
| Forced colors | `@media (forced-colors: active)`, using system colors |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` and `[data-cb-motion="reduced"]` (on `<html>` only) set the durations to 0 |
| Right to left | Logical properties; `[dir="rtl"]` only where they aren't enough |
| Density | Two levels, `comfortable` (default) and `compact`, set by `[data-cb-density]`. Compact changes spacing, control heights and font sizes. |

## Cascade layers

Every stylesheet we ship declares the whole order first:

```css
@layer cb.reset, cb.tokens, cb.themes, cb.modes, cb.theme-modes, cb.base, cb.components, cb.theme-styles;
```

- `cb.tokens` holds the base values, `cb.themes` each theme's values, and `cb.modes` contrast, density and motion. Modes come after themes, so "more contrast" beats a theme's own colors. `cb.theme-modes` then holds a theme's own "more contrast" changes, for when the base mode's choices don't suit it.
- `cb.theme-styles` is for a theme's structural CSS beyond tokens, after the components it changes.
- Every file declares the order and writes into its layer, so the order holds whatever order the files load in. The CSS build fails if a compiled file's order differs.
- Any app CSS outside a layer beats all of clickboard-ui, with no specificity fights. Apps that use layers place theirs after `cb`.

## Loading only what's used

- **Default:** each component module imports its own stylesheet (`import "./button.css"`). The app's bundler includes CSS only for imported modules and splits it per route with the JS. `package.json` sets `"sideEffects": ["**/*.css"]`, so unused modules are dropped and the CSS imports of used ones are kept.
- **Without CSS imports from JS:** apps import `clickboard-ui/styles.css` (tokens, base and every component; themes stay separate) or per-component files (`clickboard-ui/css/<path>.css`) plus `tokens.css` and `base.css`. They import the modules from `clickboard-ui/no-css/<path>`, copies without the CSS imports. `scripts/build-delivery.mjs` builds both.
- **Server rendering:** Node can't import `.css` on its own. With Effect UI's Vite plugin (`effect/ui/html/HtmlServerVite`), apps add `ssr: { noExternal: ["effect", "clickboard-ui"] }` so the server build bundles clickboard-ui, and `effect` with it so they share one copy. Without it, the build fails on the first `.css` import.
- **Size budget:** gzipped limits per file in `apps/delivery/budget.json`: tokens 4 KB, each theme 4 KB, base 1 KB, each component 1.5 KB, `styles.css` with every component 50 KB. The delivery checks fail when a file goes over.

The app setup for each case is in the [package README](../packages/clickboard-ui/README.md#loading-the-css).

## Themes

**Starting themes:**
- **default:** the base values in `tokens.css`, with the system font stack. Defined by the clickboard-ui maintainers; every app gets it with no setup.
- **etherfield:** the project owner's theme. clickboard-ui replaces etherfield-ui, so this theme must match etherfield-ui's "Field Manual" styling (`etherfield-ui/packages/ui/src/panda/`) exactly in light mode. The check is a visual comparison with etherfield-ui's playground.
  - **Colors:** 12-step scales built from Field Manual's base colors: gray from paper to ink, accent from its red. Red stays the accent, for brand, links and focus. Danger is safety yellow with ink, drawn as hazard marks through the `danger.style` switch (chosen in 0.2).
  - **Dark mode:** Field Manual has none. We draft one for the project owner to adjust.
  - **Fonts:** Michroma (logo), Chakra Petch (headings), Atkinson Hyperlegible (body), Bitter (captions), Space Mono (code). The theme only names them, with fallbacks. Apps load the fonts themselves; the docs list the `@fontsource` packages. clickboard-ui bundles no fonts.
  - **Look beyond values:** the cyan/magenta misregistration on headings goes in the theme's own CSS. Focus style is a token choice (below).

**Style choices are tokens.** When a theme picks a style rather than a value, like how danger is drawn, it's a token switch that derives the CSS variables components use, so components never branch on the theme. See [Switches](../contributing/tokens.md#switches).

**Focus style is a token choice.** Every theme picks how focus shows, a ring or an underline, through tokens, not separate CSS. The default theme uses a ring; etherfield uses Field Manual's underline with its glow. The exact tokens are designed in 0.2 (for example ring and underline widths, where the unused one is zero).

**Themes we ship:** a CSS file each (`clickboard-ui/themes/<name>.css`), in `@layer cb.themes`, setting variables under `[data-cb-theme="<name>"]`. High contrast is a mode (`data-cb-contrast`), not a theme. Apps import the ones they offer. The theme helper (Phase 0.5) sets the attribute and color mode before first paint during server rendering; the ThemeProvider (Phase 4) builds on it.

**Apps' own changes:**

| Need | How |
|---|---|
| One brand | Override token variables in their own CSS: `:root { --cb-color-accent-9: … }` |
| Themes that switch at runtime | Their own `[data-cb-theme="…"]` blocks, written by hand or generated from DTCG JSON by our token generator (exported as a CLI). The generator checks that each scale a theme defines is complete in light and dark; other tokens it leaves out fall back to the default theme. |
| Restyling a component | Component tokens first (`--cb-button-radius`), then plain CSS on our classes and data attributes. App CSS wins over our layers. |
| One instance | `class` and `style` on the component, or a class for one part (per-part class props; see the API contract, Phase 0.4) |

## Rules

- Every themable value is a token. Component CSS uses semantic or component tokens, never raw values. A theme only changes token values.
- Structural differences between themes (not just values) go in the theme's own file under its `[data-cb-theme]` selector.
- Relative colors (`color-mix()` on token variables) work at runtime. A theme that changes only the brand color rebalances everything built on it. Because these values exist only at runtime, the contrast checker runs on computed styles in a browser.
- No styling through descendant tag selectors. Style our own classes, parts and data attributes only, so markup changes don't silently restyle.

## Proved in Phase 0.3

`pnpm delivery` (in CI) packs the package as published and installs it in three apps in `apps/delivery/`, then checks the build output and, in Chromium, Firefox and WebKit, the rendered pages. Since Phase 0.6 they use the real components: Button on the main page, Select on a lazy route. See [phase-0.3.md](phase-0.3.md).

- CSS imports work in Vite, with Effect UI's server rendering, and with Lightning CSS bundling the CSS. Apps are assumed to use a bundler; plain HTML isn't supported. Components are imported from their own paths (`clickboard-ui/button`), never from the package root, which holds only the token helpers. Importing Button leaves Dialog's and Select's JavaScript and CSS out, and a lazy route's CSS gets its own file. Vite is what Effect UI, Foldkit and Fluid Functionalism use; webpack and esbuild aren't tested.
- Layer order holds when a lazy route's stylesheet loads later.
- `light-dark()`, `color-mix()` and theme switching work in all three engines. Which color features may be used is in [BROWSERS.md](../packages/clickboard-ui/BROWSERS.md).
- The generated `vars` and `TokenName` type-check in an app.
- `styles.css` is 4.9 KB gzipped with Button, Dialog and Select; the budget is above.

## Built in Phase 0.2

The token system is built: [phase-0.2.md](phase-0.2.md) lists what was delivered, and [contributing/tokens.md](../contributing/tokens.md) explains how it works. Two things it settled beyond the sections above:
- Theme, color mode and density can be set on any element. Themes nest one level (a themed panel inside a page with another theme). Contrast and motion work on `<html>` only.
- Every alias token is declared again on each scope element, so nested themes and modes resolve correctly.
