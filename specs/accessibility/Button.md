# Button accessibility specification

In React Spectrum's format (`specs/accessibility/` in react-spectrum), with two extra sections: how each point is tested, and the manual VoiceOver pass.

## Overview

`Button` draws ui-kit's `Button`: a native `<button>` that runs an action. Its label is its children. It comes in four variants (solid, soft, outline, ghost), three tones (neutral, accent, danger) and three sizes.

## WAI-ARIA design pattern

[Button pattern (APG)](https://www.w3.org/WAI/ARIA/apg/patterns/button/). The element is a native `<button>`, so the role, keyboard and focus come from the browser, not from ARIA.

### Keyboard interaction

- `Enter` and `Space`: press the button (native behavior).
- `Tab`: the button is in the tab order unless it's disabled without `focusableWhenDisabled`.

### Roles, states and properties

- Native `<button type="button">`. `type` is `button` by default, so a button submits a form only when it says `type: "submit"`.
- Accessible name: the text children. An icon-only button needs an `aria-label` (`Button(h, …).attr("aria-label", "Close")`); the icon itself is `aria-hidden="true"`.
- Disabled:
  - By default, the native `disabled` attribute: out of the tab order, no press.
  - With `focusableWhenDisabled`: `aria-disabled="true"` instead, so it stays in the tab order and screen readers can find it (for a busy state such as "Saving…"). Clicks are cancelled once mounted.
  - Both set `data-disabled`, which the CSS dims with `--cb-opacity-disabled`.
- `data-variant`, `data-tone` and `data-size` are styling only; they carry no meaning for assistive technology.

## Our markup and styling

- **Danger isn't color alone.** The danger tone uses the danger colors, and in a theme with `danger.style: hazard` (Etherfield) it also draws a striped bar at the leading edge, or, for a ghost button with no edge, a tight highlight behind the label. The label should still say what it does ("Delete"), because the color and stripes aren't announced.
- **Focus** uses the theme's focus style (`cb-focusable`): a ring, an underline, or both, from tokens. In forced colors it's a 2px `Highlight` outline.
- **Forced colors:** buttons get a `ButtonText` border, so the variants without one (solid, soft, ghost) stay visible; disabled ones use `GrayText`.
- **Target size:** the smallest control height is 24px (`--cb-size-control-sm` in the compact density), the WCAG 2.2 minimum; md is 36px and lg is 44px.
- **Motion:** color transitions use `--cb-motion-duration-fast`, which reduced motion sets to 0.

## How it's tested

| Point                                                     | Test                                          | Status    |
| --------------------------------------------------------- | --------------------------------------------- | --------- |
| Native `<button type="button">`, data attributes, classes | `packages/clickboard-ui/test/button.test.ts`  | ✓         |
| Disabled and `focusableWhenDisabled` attributes           | `button.test.ts`                              | ✓         |
| Enter, Space and click press it; disabled sends nothing   | ui-kit's own tests; ours in the browser suite | Phase 0.7 |
| axe, ARIA snapshot                                        | browser suite                                 | Phase 0.7 |
| Spoken phrases (virtual screen reader)                    | browser suite                                 | Phase 0.7 |
| Focus visible in every theme, target size                 | focus checks                                  | Phase 0.7 |
| Contrast of every variant × tone, every theme and mode    | contrast checker                              | Phase 0.7 |

## VoiceOver (manual)

Not yet run. Use Safari with VoiceOver (`Cmd+F5`) on the kitchen sink (`pnpm kitchen-sink`, http://localhost:4180), in both themes and both modes.

| Check                               | Expected                                                           | Result |
| ----------------------------------- | ------------------------------------------------------------------ | ------ |
| `VO+Right` to "Neutral"             | "Neutral, button"                                                  |        |
| The icon-only close button          | "Close, button" (the icon isn't read)                              |        |
| `VO+Space` on a button              | Presses it; the status line updates                                |        |
| "Disabled"                          | Skipped by `Tab`; read as "Disabled, dimmed, button"               |        |
| "Saving…" (`focusableWhenDisabled`) | Reached by `Tab`; "Saving…, dimmed, button"; pressing does nothing |        |
| Ghost danger "Delete" in Etherfield | "Delete, button" (the highlight isn't read)                        |        |
