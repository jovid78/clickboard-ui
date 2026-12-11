# Phase 0.2: token architecture

What Phase 0.2 delivered, where each part is, and what's still a draft. [review-steps.md](review-steps.md) says how to review it. Etherfield and danger are reviewed; the rest of the review happens on the minimal kitchen sink in Phase 0.9. Back to [PLAN.md](PLAN.md#phases).

## In one paragraph

The design tokens are written in W3C DTCG JSON and checked and compiled by our own generator. The generator writes the CSS variables clickboard-ui ships, the theme files, typed references and a manifest. There are two themes, **default** and **etherfield**, each in light and dark. They work with more contrast, compact density and reduced motion. Etherfield matches etherfield-ui's Field Manual in light mode; its dark mode is a draft. A specimen page shows every token, and a browser script checks them and takes screenshots.

## Deliverables

| # | Deliverable | Where | Status |
|---|---|---|---|
| 1 | Token source (DTCG JSON) | `packages/tokens/tokens/` | Done. Scale values and semantic names are drafts for review. |
| 2 | Generator, with its rules | `packages/tokens/src/` | Done |
| 3 | Shipped CSS: `tokens.css`, `themes/etherfield.css` | `packages/clickboard-ui/src/generated/` | Done |
| 4 | Typed references (`vars`, `TokenName`) | `packages/clickboard-ui/src/generated/vars.ts`, exported from `clickboard-ui` | Done |
| 5 | Token manifest (`tokens.json`) | `packages/clickboard-ui/src/generated/` | Done |
| 6 | Focus indicator (ring or underline, by token) | `packages/clickboard-ui/src/base.css` | Done. The class names are public since 0.4. |
| 7 | Contrast report | `packages/tokens/reports/contrast.md` | All 248 checks pass |
| 8 | Field Manual parity report | `packages/tokens/reports/field-manual.md` | All 20 colors match |
| 9 | Tests | `packages/tokens/test/` | 32 tests pass |
| 10 | Specimen page | `apps/specimen/` (`pnpm specimen`) | Done |
| 11 | Browser checks and screenshots | `apps/specimen/scripts/screenshots.ts` (`pnpm specimen:screenshots`) | 16 checks pass, 24 screenshots |
| 12 | Docs | [contributing/tokens.md](../contributing/tokens.md), this file, [review-steps.md](review-steps.md) | Done |

### 1. Token source
`packages/tokens/tokens/`, combined by `resolver.json`:

```
base/        color-scales (light), color-semantic, dimension, typography, motion, effects
modes/       dark (scales), contrast-more (semantic), compact (density), reduced-motion
themes/etherfield/
             color-scales (light), dark (scales), color-semantic, typography, shape, own
```

201 tokens: 6 color scales × 13 steps, 44 semantic colors, and spacing, sizes, radii, borders, focus, fonts, motion, shadows, opacity, z-index and the danger switch.

### 2. The generator
`pnpm tokens` validates the tokens and writes the outputs. It fails on any of the rules in [contributing/tokens.md](../contributing/tokens.md#layers-and-modifiers):
- layer violations
- missing steps or dark values
- bad references
- colors outside sRGB
- a failing contrast pair
- a Field Manual mismatch

It isn't Style Dictionary. It's about 1,700 lines of our own code, with no dependencies, because we needed `light-dark()` pairs, layer checks, scale-completeness checks and typed `vars`.

### 3. Shipped CSS
- `clickboard-ui/tokens.css`: the default theme and all modes. It declares the cascade layer order.
- `clickboard-ui/themes/etherfield.css`: the etherfield theme, under `[data-cb-theme="etherfield"]`.
- `clickboard-ui/base.css`: the focus indicator.

Apps import the CSS and set attributes on `<html>`, or on any element for theme, color mode and density:

```html
<html data-cb-theme="etherfield" data-cb-color-mode="dark" data-cb-density="compact">
```

### 4–5. Typed references and the manifest
- `import { vars } from "clickboard-ui"` gives `vars.color.bg.canvas === "var(--cb-color-bg-canvas)"`, and a `TokenName` type.
- `clickboard-ui/tokens.json` lists every token with its CSS variable, layer, description, CSS per theme and resolved colors per theme and mode. It's for docs, agents and the contrast checker.

### 6. Focus style as a token choice
- `focus.ring.width` and `focus.underline.width` choose the style; 0 turns one off.
- **Default** is a 2px ring with a 2px offset. **Etherfield** is Field Manual's 2px red underline, 5px below the box, with its glow.
- In forced-colors mode both become a system Highlight outline.
- Elements opt in with `cb-focusable`, or with `cb-focusable-within` for a wrapper around an input. These names are public API since 0.4 ([api-guide.md](../contributing/api-guide.md)).

## The two themes

**Default** (system fonts):
- Neutral cool gray, blue accent, red danger, green success, amber warning, teal info.
- Lightness per step follows Radix's pattern.
- Solid fills (step 9) are set dark enough for white text to pass 4.5:1. Radix's blue 9 doesn't.

**Etherfield** (Field Manual):
- **Gray goes from paper to ink.** Step 1 is `paperLight`, 2 is `paper`, 11 is Field Manual's muted text (ink 60% over paper), and 12 is `ink`.
- **The accent is Field Manual's red**: step 9 is `red`, 10 is `redDeep`.
- **Danger is safety yellow, drawn as hazard marks** (decided in review). See "The danger switch" below.
- **The status colors are new**, so they're drafts: muted green, ochre and teal on paper.
- **Fonts:** Atkinson Hyperlegible (body), Chakra Petch (headings), Bitter (captions), Space Mono (code), and Michroma as `etherfield.font.logo`. The theme names them; apps load them.
- **Shape:** 2px and 8px radii, ink borders, and a hard 3px offset popup shadow.
- **Its own tokens:** the misregistration cyan and magenta and their offsets, for headings in a later phase.
- **Dark mode is a draft.** The page is slate, `oklch(29% 0.016 250)`: dark mode, not black mode, and cool rather than brown (decided in review). Text is paper. The accent is lifted to `oklch(72% 0.17 31)`, the least that keeps red text at 4.5:1 on the page and its tints, with ink text on solid red.
- **Hazard-style danger.** The accent red stays for brand, links and focus. Danger uses safety yellow `oklch(88% 0.17 95)` and ink. The designs, for the components in Phases 0.6 and 0.9:
  - Fields: the underline stays normal. The message is a mini alert as tall as its "!" square: ink text on light yellow `oklch(94% 0.09 95)`, or a dimmer yellow `oklch(78% 0.13 95)` in dark mode, so the area always differs from the full yellow of the square and stripes. A 16px yellow square with the danger mark border leads it.
  - Alerts: the danger area with ink text and a `danger.stripe` band on the left, with little vertical padding.
  - Destructive buttons: yellow with ink text and an ink edge, or ink with yellow text and a thin yellow edge so it holds on a dark page.
  - Still open: how warnings differ (Etherfield's warning is amber, close to the yellow).

## The danger switch

`danger.style` is a theme setting: `"solid"` (the default theme) or `"hazard"` (etherfield). The generator turns it into two CSS variables, and components use only those:

| Variable | `solid` | `hazard` |
|---|---|---|
| `--cb-danger-stripe` | `bg.danger` | stripes of `fg.on-danger` and `bg.danger` at 45°, each `danger.stripe-width` wide |
| `--cb-danger-mark-border` | `none` | a thin dotted `fg.on-danger` edge |

So the default theme draws danger in solid red, and etherfield in yellow and ink hazard stripes. A theme can flip the switch without touching components. `--cb-danger-style` is also output, for apps that want to read it.

The stripe width is its own token, `danger.stripe-width` (`--cb-danger-stripe-width`, 5px). It's a plain dimension, so a theme can set any length or alias a spacing token such as `{space.1}`. It isn't a spacing alias by default because spacing changes with density, and the stripes are a pattern, not room between things.

## Semantic tokens (draft names)

The names to review. "Default" and "Etherfield" show what each one points at; "same" means etherfield uses the default mapping. "More contrast" changes `fg.muted`, `fg.accent` and `fg.danger` to step 12, `border.*` to steps 11 and 12, and makes the tints stronger.

| Token | Default | Etherfield | Use |
|---|---|---|---|
| `bg.canvas` | gray.1 | gray.2 | The page |
| `bg.subtle` | gray.2 | gray.3 | A slightly set-off area: sidebars, table headers |
| `bg.surface` | gray.1 | gray.2 | Raised surfaces: cards, popups, dialogs |
| `bg.field` | gray.1 | same | Inside form controls |
| `bg.tint` | gray.12 at 6% | same | A translucent wash for hover and selected rows, over any background |
| `bg.tint-hover` | gray.12 at 10% | same | bg.tint, hovered |
| `bg.inverse` | gray.12 | same | Inverted surfaces: tooltips, the dark button |
| `bg.inverse-hover` | gray.12 85% over gray.1 | gray.12 85% over gray.2 | bg.inverse, hovered |
| `bg.accent` | accent.9 | same | Solid accent: primary buttons, checked controls |
| `bg.accent-hover` | accent.10 | same | bg.accent, hovered or pressed |
| `bg.accent-subtle` | accent.3 | same | A light accent background: selected items, badges |
| `bg.accent-subtle-hover` | accent.4 | same | bg.accent-subtle, hovered |
| `bg.danger` | danger.9 | same | Solid danger: destructive buttons |
| `bg.danger-hover` | danger.10 | same | bg.danger, hovered |
| `bg.danger-subtle` | danger.3 | same | A light danger background: error alerts |
| `bg.success` | success.9 | same |  |
| `bg.success-subtle` | success.3 | same |  |
| `bg.warning` | warning.9 | same |  |
| `bg.warning-subtle` | warning.3 | same |  |
| `bg.info` | info.9 | same |  |
| `bg.info-subtle` | info.3 | same |  |
| `fg.default` | gray.12 | same | Body text |
| `fg.muted` | gray.11 | same | Secondary text: descriptions, placeholders, captions |
| `fg.inverse` | gray.1 | gray.2 | Text on bg.inverse |
| `fg.accent` | accent.11 | accent.9 | Accent text and links |
| `fg.on-accent` | accent.contrast | same | Text on bg.accent |
| `fg.danger` | danger.11 | gray.12 | Error text. Etherfield's is ink: the yellow marks carry the color |
| `fg.on-danger` | danger.contrast | same | Text on bg.danger |
| `fg.on-danger-subtle` | danger.11 | danger.contrast | Text on bg.danger-subtle: error alerts and field messages |
| `fg.success` | success.11 | same |  |
| `fg.on-success` | success.contrast | same |  |
| `fg.warning` | warning.11 | same |  |
| `fg.on-warning` | warning.contrast | same |  |
| `fg.info` | info.11 | same |  |
| `fg.on-info` | info.contrast | same |  |
| `border.subtle` | gray.6 | gray.12 at 20% | Decorative separators |
| `border.default` | gray.7 | gray.12 | Card and popup edges |
| `border.control` | gray.9 | gray.12 | The edge of a form control. At least 3:1 against its background (WCAG 1.4.11) |
| `border.accent` | accent.8 | same |  |
| `border.danger` | danger.9 | gray.12 | The edge of an invalid control. Etherfield keeps the normal edge |
| `focus.color` | accent.9 | same | The focus ring or underline |
| `focus.glow` | accent.9 at 35% | same | A soft wash around a focused control |
| `focus.shadow` | accent.9 at 55% | same | The color of shadow.focus-glow |
| `shadow` | gray.12 at 16% | gray.12 at 18% | The color of shadow.popup |

## Decisions made during 0.2

These weren't settled before. They're recorded here and in STYLING.md:
- **Layer order** is now `cb.reset, cb.tokens, cb.themes, cb.modes, cb.theme-modes, cb.base, cb.components, cb.theme-styles`. Modes come after themes so "more contrast" beats a theme's colors, and `cb.theme-modes` lets a theme adjust the mode (etherfield keeps its error text ink or paper under more contrast, decided in review). `cb.theme-styles` is for a theme's structural CSS.
- **Contrast and motion only work on `<html>`.** They're user preferences for the whole page. Theme, color mode and density can be set on any element.
- **Nesting works one level for themes**, which covers a themed preview inside a page. See [contributing/tokens.md](../contributing/tokens.md#why-alias-tokens-are-declared-on-every-scope).
- **`border.control`** is a separate token for form control edges. It must reach 3:1 (WCAG 1.4.11). Radix's border steps (6–8) don't, so `border.default` stays decorative.
- **Each scale has a `contrast` step**: the text color on its solid fill. Like Radix's `--accent-contrast`, it lets dark mode flip it, for example ink text on etherfield's dark red.
- **`em` dimensions** are allowed, for letter spacing. DTCG only has `px` and `rem`.
- **The specimen is plain TypeScript, not Effect UI.** It's a review tool for 0.2. The docs site (0.6) will be built with Effect UI and clickboard-ui.

## Not in 0.2

- Component tokens: added with the 0.6 pilots.
- Theme structural CSS for etherfield, like the heading misregistration: with the components that need it.
- Apps generating their own themes with our CLI: later, with the theme builder (Phase 6).
- APCA contrast: WCAG 2 is the gate, as planned.
