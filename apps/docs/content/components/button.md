---
title: Button
description: Run an action with a press.
module: button
components: Button
---

::Demo{example="usage"}

## Import

::Import

## Usage

A button sends the message in `onPress` when it's pressed with a click, Space or Enter. Its label is its children, chained with `.children(…)`.

::Example{name="usage"}

## Anatomy

| Part   | Element    | What it's for                                                    |
| ------ | ---------- | ---------------------------------------------------------------- |
| `root` | `<button>` | The button. Carries `data-variant`, `data-tone` and `data-size`. |

## Props

::Props{of="Button"}

## Events

::Events{of="Button"}

## Examples

### Variants and tones

`variant` says how much a button stands out, from `solid` to `ghost`. `tone` says what it's about: `danger` marks an action that destroys something, and the theme decides how it looks, solid red or hazard stripes.

::Example{name="variants"}

### An icon-only button

A button with no text needs an `aria-label`.

::Example{name="icon-only"}

### A busy button

While an action runs, `disabled` with `focusableWhenDisabled` keeps the button in the tab order, so focus doesn't jump and screen readers still find it. Change its label too, such as "Saving…".

```ts
Button(h, {
  props: { disabled: model.saving, focusableWhenDisabled: true },
  onPress: Message.PressedSave()
}).children(model.saving ? "Saving…" : "Save")
```

## Styling

::Styling{of="Button"}

For example, `.toolbar { --cb-radius-md: 0 }` squares every button in a toolbar.

## Accessibility

- It's a native `<button>`, so the role, Enter, Space and focus come from the browser. `type` is `button` by default, so it submits a form only with `type: "submit"`.
- Its name is its text. An icon-only button needs an `aria-label`; the icon is hidden from screen readers.
- `danger` isn't shown by color alone in hazard themes, which add stripes. The label should still say what it does, such as "Delete".
- The smallest size is 24px tall in the compact density, the WCAG 2.2 minimum target size.

The full spec, with what's tested and the VoiceOver results: [Button accessibility](https://github.com/jovid78/clickboard-ui/blob/main/specs/accessibility/Button.md).
