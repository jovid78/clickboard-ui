# Styling

How to change how components look: tokens first, then themes, then classes, and which tokens there are.

Every value clickboard-ui draws with is a token: a CSS variable named `--cb-…`. Components read only tokens, so changing a token changes every component that uses it, and the change follows light and dark, high contrast and density. Reach for these in order, and stop at the first one that does the job:

1. **Tokens.** Set a `--cb-` variable in your CSS.
2. **A theme.** A named set of token values, switched with `data-cb-theme`.
3. **`classes`.** Extra classes on one instance's parts.
4. **Part classes.** CSS for the `cb-` classes every instance has, for what tokens can't express.

## Tokens

Set a token on `:root` to change it everywhere, or on any element to change it inside that element:

```css
:root {
  --cb-radius-md: 4px;
  --cb-font-family-body: "Inter", system-ui, sans-serif;
}

.checkout {
  --cb-color-bg-accent: var(--cb-color-success-9);
  --cb-color-bg-accent-hover: var(--cb-color-success-10);
}
```

Write this CSS outside any `@layer`, or in a layer after clickboard-ui's, so it wins.

**Color has two tiers.** The scales (`--cb-color-accent-9`) are the palette; the semantic colors (`--cb-color-bg-accent`) say what a color is for, and point at a scale step. Components read only the semantic colors.

- On `:root`, change either tier. Changing a scale step there changes every semantic color that points at it.
- Inside an element, change the semantic colors. The semantic colors are worked out on `:root` (and on elements with `data-cb-theme`, `data-cb-color-mode` or `data-cb-density`), so a scale step set on `.checkout` doesn't reach them.

**Colors follow the color mode** when they use `light-dark()`, or point at tokens that do. A plain `#0a7` is the same in both modes. Every scale step is a `light-dark()` pair, so `var(--cb-color-success-9)` works in both.

## Themes and modes

Set them once, on `<html>`:

| Attribute            | Values                                                 | What it does                  |
| -------------------- | ------------------------------------------------------ | ----------------------------- |
| `data-cb-theme`      | `default`, or a theme you import, such as `etherfield` | Swaps the token values        |
| `data-cb-color-mode` | `light`, `dark`; unset follows the system              | Light or dark                 |
| `data-cb-density`    | `comfortable`, `compact`                               | Space, control and text sizes |
| `data-cb-contrast`   | `normal`, `more`; unset follows the system             | Stronger borders and text     |
| `data-cb-motion`     | `full`, `reduced`; unset follows the system            | Shorter or no animation       |

Import each theme you offer: `import "clickboard-ui/themes/etherfield.css"`.

**Your own theme** is a block of token values under its own name. Set the scales as `light-dark()` pairs, and any other tokens it changes; the rest fall back to the default theme:

```css
[data-cb-theme="acme"] {
  --cb-color-accent-9: light-dark(oklch(52% 0.2 150), oklch(68% 0.18 150));
  --cb-color-accent-10: light-dark(oklch(47% 0.2 150), oklch(73% 0.18 150));
  /* … the accent scale's other steps */
  --cb-radius-md: 2px;
  --cb-font-family-heading: "Acme Sans", system-ui, sans-serif;
}
```

**A different theme for part of a page** is rare: a preview pane, or an embedded widget. For that, `ThemeScope` from `clickboard-ui/theme-scope` sets the attributes on a `div`. Contrast and motion apply to the whole page, so they stay on `<html>`.

## Classes on one instance

Every component takes `props.classes`, keyed by the part names in its anatomy table. The classes are added to ours:

```ts
Select(h, {
  key: "sort",
  props: {
    label: "Sort by",
    items,
    value,
    open,
    classes: { trigger: "sort-trigger" }
  },
  onEmit
})
```

Use it for layout around one instance: width, margins, grid placement. To change how a component looks everywhere, use tokens or part classes instead.

## Part classes

Every part has a class, `cb-<component>-<part>` (the root is `cb-<component>`), listed in each component's anatomy table. They're public API: they change only in a major version. Write CSS for them, scoped with any ancestor selector:

```css
.toolbar .cb-select-trigger {
  border-color: transparent;
}

[data-cb-theme="acme"] .cb-dialog-popup {
  border-radius: 0;
}
```

**State** is in data attributes, listed in each component's Styling section: `[data-highlighted]`, `[data-selected]`, `[data-popup-open]`, `[data-disabled]`, and the component's own, such as `[data-variant]` and `[data-size]`.

```css
.cb-select-item[data-highlighted] {
  font-weight: var(--cb-font-weight-medium);
}
```

**Rules:**

1. Use `var(--cb-…)` values, so the rule still follows the color mode, contrast and density.
2. Select only `cb-` classes and documented data attributes. The rest of the markup (which elements, in what order, other attributes) isn't public API, and may change.
3. No `!important`: CSS outside a layer already wins over clickboard-ui's layers.

## How clickboard-ui's CSS is layered

Every clickboard-ui stylesheet declares the same layer order:

```css
@layer cb.reset, cb.tokens, cb.themes, cb.modes, cb.theme-modes, cb.base, cb.components, cb.theme-styles;
```

Unlayered CSS beats every layer, whatever its selector's specificity. If your app puts its own CSS in layers, declare yours after these.

## Token reference

The tokens apps change, with their default theme's value. A theme or mode may change any of them.

**Color scales:** `gray`, `accent`, `danger`, `success`, `warning`, `info`. Each has steps 1 to 12 and `contrast` (`--cb-color-gray-1` … `--cb-color-gray-12`, `--cb-color-gray-contrast`). A theme defines them; the semantic colors below point at them.

### Color

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-color-bg-canvas` | `var(--cb-color-gray-1)` | The page |
| `--cb-color-bg-subtle` | `var(--cb-color-gray-2)` | A slightly set-off area: sidebars, table headers |
| `--cb-color-bg-surface` | `var(--cb-color-gray-1)` | Raised surfaces: cards, popups, dialogs |
| `--cb-color-bg-backdrop` | `color-mix(in oklab, var(--cb-color-gray-1) 75%, transparent)` | Covers the page behind a modal dialog, fading it toward the canvas color in either mode |
| `--cb-color-bg-field` | `var(--cb-color-gray-1)` | Inside form controls |
| `--cb-color-bg-tint` | `color-mix(in oklab, var(--cb-color-gray-12) 6%, transparent)` | A translucent wash for hover and selected rows, over any background |
| `--cb-color-bg-tint-hover` | `color-mix(in oklab, var(--cb-color-gray-12) 10%, transparent)` | bg.tint, hovered |
| `--cb-color-bg-inverse` | `var(--cb-color-gray-12)` | Inverted surfaces: tooltips, the dark button |
| `--cb-color-bg-inverse-hover` | `color-mix(in oklab, var(--cb-color-gray-12) 85%, var(--cb-color-gray-1))` | bg.inverse, hovered |
| `--cb-color-bg-accent` | `var(--cb-color-accent-9)` | Solid accent: primary buttons, checked controls |
| `--cb-color-bg-accent-hover` | `var(--cb-color-accent-10)` | bg.accent, hovered or pressed |
| `--cb-color-bg-accent-subtle` | `var(--cb-color-accent-3)` | A light accent background: selected items, badges |
| `--cb-color-bg-accent-subtle-hover` | `var(--cb-color-accent-4)` | bg.accent-subtle, hovered |
| `--cb-color-bg-danger` | `var(--cb-color-danger-9)` | Solid danger: destructive buttons |
| `--cb-color-bg-danger-hover` | `var(--cb-color-danger-10)` | bg.danger, hovered |
| `--cb-color-bg-danger-subtle` | `var(--cb-color-danger-3)` | A light danger background: error alerts |
| `--cb-color-bg-danger-subtle-hover` | `var(--cb-color-danger-4)` | bg.danger-subtle, hovered |
| `--cb-color-bg-success` | `var(--cb-color-success-9)` | Solid success fill |
| `--cb-color-bg-success-subtle` | `var(--cb-color-success-3)` | A light success background: success alerts |
| `--cb-color-bg-warning` | `var(--cb-color-warning-9)` | Solid warning fill |
| `--cb-color-bg-warning-subtle` | `var(--cb-color-warning-3)` | A light warning background: warning alerts |
| `--cb-color-bg-info` | `var(--cb-color-info-9)` | Solid info fill |
| `--cb-color-bg-info-subtle` | `var(--cb-color-info-3)` | A light info background: info alerts |
| `--cb-color-fg-default` | `var(--cb-color-gray-12)` | Body text |
| `--cb-color-fg-muted` | `var(--cb-color-gray-11)` | Secondary text: descriptions, placeholders, captions |
| `--cb-color-fg-inverse` | `var(--cb-color-gray-1)` | Text on bg.inverse |
| `--cb-color-fg-accent` | `var(--cb-color-accent-11)` | Accent text and links |
| `--cb-color-fg-on-accent` | `var(--cb-color-accent-contrast)` | Text on bg.accent |
| `--cb-color-fg-danger` | `var(--cb-color-danger-11)` | Error text |
| `--cb-color-fg-on-danger` | `var(--cb-color-danger-contrast)` | Text on bg.danger |
| `--cb-color-fg-on-danger-subtle` | `var(--cb-color-danger-11)` | Text on bg.danger-subtle: error alerts and field messages |
| `--cb-color-fg-success` | `var(--cb-color-success-11)` | Success text |
| `--cb-color-fg-on-success` | `var(--cb-color-success-contrast)` | Text on bg.success |
| `--cb-color-fg-warning` | `var(--cb-color-warning-11)` | Warning text |
| `--cb-color-fg-on-warning` | `var(--cb-color-warning-contrast)` | Text on bg.warning |
| `--cb-color-fg-info` | `var(--cb-color-info-11)` | Info text |
| `--cb-color-fg-on-info` | `var(--cb-color-info-contrast)` | Text on bg.info |
| `--cb-color-border-subtle` | `var(--cb-color-gray-6)` | Decorative separators |
| `--cb-color-border-default` | `var(--cb-color-gray-7)` | Card and popup edges |
| `--cb-color-border-control` | `var(--cb-color-gray-9)` | The edge of a form control. At least 3:1 against its background (WCAG 1.4.11) |
| `--cb-color-border-accent` | `var(--cb-color-accent-8)` | Accent borders: outline accent buttons |
| `--cb-color-border-danger` | `var(--cb-color-danger-9)` | The edge of an invalid control |
| `--cb-color-focus-color` | `var(--cb-color-accent-9)` | The focus ring or underline |
| `--cb-color-focus-glow` | `color-mix(in oklab, var(--cb-color-accent-9) 35%, transparent)` | A soft wash around a focused control |
| `--cb-color-focus-shadow` | `color-mix(in oklab, var(--cb-color-accent-9) 55%, transparent)` | The color of shadow.focus-glow |
| `--cb-color-shadow` | `color-mix(in oklab, var(--cb-color-gray-12) 16%, transparent)` | The color of shadow.popup |

### Space

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-space-0` | `0px` |  |
| `--cb-space-1` | `0.25rem` |  |
| `--cb-space-2` | `0.5rem` |  |
| `--cb-space-3` | `0.75rem` |  |
| `--cb-space-4` | `1rem` |  |
| `--cb-space-6` | `1.5rem` |  |
| `--cb-space-8` | `2rem` |  |
| `--cb-space-12` | `3rem` |  |
| `--cb-space-16` | `4rem` |  |
| `--cb-space-0-5` | `0.125rem` |  |
| `--cb-space-control-x` | `0.75rem` | Inline padding inside a control |
| `--cb-space-control-gap` | `0.5rem` | Gap between a control's icon and label |

### Size

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-size-control-sm` | `1.75rem` |  |
| `--cb-size-control-md` | `2.25rem` | The default height of buttons, inputs and selects |
| `--cb-size-control-lg` | `2.75rem` |  |
| `--cb-size-icon-sm` | `0.875rem` |  |
| `--cb-size-icon-md` | `1rem` | Matches body text |
| `--cb-size-icon-lg` | `1.25rem` |  |
| `--cb-size-icon-xl` | `1.5rem` |  |
| `--cb-size-choice` | `1rem` | A checkbox's or radio's box |
| `--cb-size-prose` | `48rem` | The widest a block of text should run |
| `--cb-size-dialog` | `32rem` | A dialog's width, when the screen has room |

### Type

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-font-family-body` | `system-ui, -apple-system, "Segoe UI", "Roboto", "Helvetica Neue", "Arial", sans-serif` |  |
| `--cb-font-family-heading` | `var(--cb-font-family-body)` |  |
| `--cb-font-family-caption` | `var(--cb-font-family-body)` |  |
| `--cb-font-family-mono` | `ui-monospace, "SFMono-Regular", "Menlo", "Consolas", monospace` |  |
| `--cb-font-size-xs` | `0.75rem` |  |
| `--cb-font-size-sm` | `0.875rem` |  |
| `--cb-font-size-md` | `1rem` | Body text |
| `--cb-font-size-lg` | `1.25rem` |  |
| `--cb-font-size-xl` | `1.75rem` |  |
| `--cb-font-size-2xl` | `2.5rem` |  |
| `--cb-font-size-h1` | `2.125rem` |  |
| `--cb-font-size-h1-narrow` | `1.625rem` | h1 on narrow screens |
| `--cb-font-size-h2` | `1.375rem` |  |
| `--cb-font-size-h3` | `1.0625rem` |  |
| `--cb-font-size-h4` | `0.9375rem` |  |
| `--cb-font-weight-regular` | `400` |  |
| `--cb-font-weight-medium` | `500` |  |
| `--cb-font-weight-semibold` | `600` |  |
| `--cb-font-weight-bold` | `700` |  |
| `--cb-font-weight-heading` | `var(--cb-font-weight-semibold)` | Headings |
| `--cb-font-line-height-tight` | `1.1` |  |
| `--cb-font-line-height-snug` | `1.25` |  |
| `--cb-font-line-height-normal` | `1.5` |  |
| `--cb-font-letter-spacing-normal` | `0em` |  |
| `--cb-font-letter-spacing-slight` | `0.01em` |  |
| `--cb-font-letter-spacing-wide` | `0.06em` |  |

### Radius

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-radius-none` | `0px` |  |
| `--cb-radius-sm` | `4px` |  |
| `--cb-radius-md` | `6px` | Controls |
| `--cb-radius-lg` | `10px` | Cards, popups, dialogs |
| `--cb-radius-pill` | `9999px` |  |

### Border

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-border-width-thin` | `1px` |  |
| `--cb-border-width-thick` | `2px` |  |

### Shadow

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-shadow-popup` | `0px 8px 24px -6px var(--cb-color-shadow)` | Popups, menus, dialogs |
| `--cb-shadow-focus-glow` | `0px 0px 0px 0px var(--cb-color-focus-shadow)` | A glow under the focus indicator. None by default |

### Opacity

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-opacity-disabled` | `0.5` |  |

### Focus ring

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-focus-ring-width` | `2px` | Width of the focus ring. 0 turns the ring off |
| `--cb-focus-ring-offset` | `2px` | Gap between the element and its ring |
| `--cb-focus-underline-width` | `0px` | Height of the focus underline. 0 turns the underline off |
| `--cb-focus-underline-offset` | `-5px` | Where the underline's bottom edge sits, from the element's padding box |
| `--cb-focus-underline-offset-outer` | `-4px` | The same, for a control inside a wrapper without a border |

### Motion

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-motion-duration-instant` | `0ms` |  |
| `--cb-motion-duration-fast` | `80ms` |  |
| `--cb-motion-duration-normal` | `180ms` |  |
| `--cb-motion-duration-slow` | `300ms` |  |
| `--cb-motion-duration-popup` | `250ms` | A popup and its backdrop arriving or leaving |
| `--cb-motion-duration-stagger` | `150ms` | The beat between two parts that move in turn, such as a backdrop and its dialog |
| `--cb-motion-easing-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Things arriving |
| `--cb-motion-easing-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Things moving |

### Stacking

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-z-popup-backdrop` | `49` | Catches outside clicks, just below its popup |
| `--cb-z-popup` | `50` |  |
| `--cb-z-toast` | `60` |  |

### Icons

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-icon-stroke-width` | `1.5` | The stroke width of outline icons, in the icon's 24-unit grid (Iconoir's own) |

### Danger marks

| Token | Default | What it's for |
| --- | --- | --- |
| `--cb-danger-style` | `solid` | How danger marks are drawn: "solid" (the danger color) or "hazard" (industrial stripes of the danger color and its contrast color, and a dotted edge on the "!" mark). Derives --cb-danger-stripe, --cb-danger-mark-border, --cb-danger-mark-width, --cb-danger-highlight and --cb-danger-highlight-fg. |
| `--cb-danger-stripe-width` | `5px` | The width of one hazard stripe, measured across the stripe. Any dimension, or an alias such as {space.1} (which then also changes with density). |
