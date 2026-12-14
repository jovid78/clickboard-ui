---
title: Styling
description: How to change how components look: tokens first, then themes, then classes, and which tokens there are.
---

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

::Tokens
