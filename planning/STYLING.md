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
- **Generated** by Style Dictionary or a custom script:
  - `tokens.css`: every token as a CSS variable (`--cb-color-surface`, `--cb-button-radius`), with condition values (below)
  - TypeScript: token-name types, and a `vars` object whose values are `var(…)` strings (`vars.color.surface`), so apps get typed references in inline styles or their own CSS-in-JS
  - a JSON manifest for docs, agents and the theme builder
- The `--cb-` prefix keeps variables and classes clear of app CSS.

## Conditions

| Condition | How |
|---|---|
| Light / dark | `light-dark()` with `color-scheme`, set by `[data-cb-color-mode="light|dark"]` or the system default |
| Theme | `[data-cb-theme="<name>"]` on `<html>` or any element, to theme just that part of the page |
| High contrast | `@media (prefers-contrast: more)` and a `high-contrast` theme |
| Forced colors | `@media (forced-colors: active)`, using system colors |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` sets the motion tokens to zero or short fades |
| Right to left | Logical properties; `[dir="rtl"]` only where they aren't enough |
| Density | `[data-cb-density="compact|comfortable"]` changes the spacing and size tokens |

## Cascade layers

`tokens.css` loads first and declares the order:

```css
@layer cb.reset, cb.tokens, cb.base, cb.components, cb.themes;
```

- Every file writes into its layer, so the order holds whatever order the files load in.
- Any app CSS outside a layer beats all of clickboard-ui, with no specificity fights. Apps that use layers place theirs after `cb`.

## Loading only what's used

- **Default:** each component module imports its own stylesheet (`import "./button.css"`). The app's bundler (Vite, webpack, esbuild, Rollup, Parcel) includes CSS only for imported modules and splits it per route with the JS. `package.json` sets `"sideEffects": ["*.css"]` so tree-shaking keeps those imports.
- **Without CSS imports from JS:** apps import `clickboard-ui/styles.css` (everything) or per-component files (`clickboard-ui/css/button.css`) plus `tokens.css`. The package exports a variant of each module without the CSS import for this case.
- **Server rendering:** Node can't import `.css` on its own. Frameworks built on Vite handle it; the docs cover other setups.
- Measure the full `styles.css` size in Phase 0.3 and set a budget.

## Themes

**Default theme:** the base values in `tokens.css`. Every app gets it with no setup.

**Themes we ship** (high contrast, other brands): a CSS file each, in `@layer cb.themes`, setting variables under `[data-cb-theme="<name>"]`. Apps import the ones they offer. The theme helper (Phase 0.5) sets the attribute and color mode before first paint during server rendering; the ThemeProvider (Phase 4) builds on it.

**Apps' own changes:**

| Need | How |
|---|---|
| One brand | Override token variables in their own CSS: `:root { --cb-color-brand: … }` |
| Themes that switch at runtime | Their own `[data-cb-theme="…"]` blocks, written by hand or generated from DTCG JSON by our token generator (exported as a CLI). The generator fails on a missing token, so a theme can't silently fall back to the default. |
| Restyling a component | Component tokens first (`--cb-button-radius`), then plain CSS on our classes and data attributes. App CSS wins over our layers. |
| One instance | `class` and `style` on the component, or a class for one part (per-part class props; see the API contract, Phase 0.4) |

## Rules

- Every themable value is a token. Component CSS uses semantic or component tokens, never raw values. A theme only changes token values.
- Structural differences between themes (not just values) go in the theme's own file under its `[data-cb-theme]` selector.
- Relative colors (`color-mix()` on token variables) work at runtime. A theme that changes only the brand color rebalances everything built on it. Because these values exist only at runtime, the contrast checker runs on computed styles in a browser.
- No styling through descendant tag selectors. Style our own classes, parts and data attributes only, so markup changes don't silently restyle.

## Still to prove (Phase 0.3)

- CSS imports from our package work in Vite, webpack, esbuild and a server-rendered app, and the per-route split holds.
- Layer order holds when component files load in any order, including lazy-loaded routes.
- The size of `styles.css` with every component.
- `light-dark()` and `color-mix()` behave in every supported browser (the target is Baseline Widely available).
- The generator's TypeScript output is useful in an app.
