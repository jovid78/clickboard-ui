# Button

Run an action with a press.

## Import

```ts
import { Button } from "clickboard-ui/button"
```

`Button` is a view function: `Button(h, { props, onPress })`.

## Usage

A button sends the message in `onPress` when it's pressed with a click, Space or Enter. Its label is its children, chained with `.children(…)`.

```ts
// A button sends a message when pressed: a click, Space or Enter. Its label
// is its children.
import { Button } from "clickboard-ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ PressedSave: {} })

export const Example = Html.component({
  name: "SaveButton",
  model: Schema.Struct({ saves: Schema.Number }),
  message: Message
}).make({
  init: () => ({ saves: 0 }),
  update: {
    PressedSave: ($) => $.evolve({ saves: (saves) => saves + 1 })
  },
  view: (h, model) =>
    h.div.children(
      Button(h, { props: { tone: "accent" }, onPress: Message.PressedSave() })
        .children("Save"),
      // An <output> is a status: screen readers announce its changes.
      h.output.children(`Saved ${model.saves} times.`)
    )
})
```

## Anatomy

| Part | Element | Class | What it's for |
| ------ | ---------- | --- | ---------------------------------------------------------------- |
| `root` | `<button>` | `cb-button` | The button. Carries `data-variant`, `data-tone` and `data-size`. |

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"solid" \| "soft" \| "outline" \| "ghost"` | `solid` | How much it stands out. Default `solid`. |
| `tone` | `"neutral" \| "accent" \| "danger"` | `neutral` | What it's about. Default `neutral`. `danger` follows the theme's `danger.style`. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | Default `md`. |
| `disabled` | `boolean` |  | Sends no press, and is dimmed. |
| `focusableWhenDisabled` | `boolean` |  | Keeps a disabled button in the tab order (`aria-disabled`), for a busy state. |
| `type` | `"button" \| "submit" \| "reset"` | `button` | The native button type. Default `button`, so it submits a form only when it says so. |
| `classes` | `{ [part]?: string }` |  | Extra classes for each part, added to ours: `root`. |

## Events

| Option | Type | Description |
| --- | --- | --- |
| `onPress` | `Msg` | The message a press sends: a click, Space or Enter. |

## Examples

### Variants and tones

`variant` says how much a button stands out, from `solid` to `ghost`. `tone` says what it's about: `danger` marks an action that destroys something, and the theme decides how it looks, solid red or hazard stripes.

```ts
// Every variant in every tone. `variant` says how much a button stands out,
// `tone` what it's about.
import { Button } from "clickboard-ui/button"
import { Tone, Variant } from "clickboard-ui/props"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  Pressed: { variant: Variant, tone: Tone }
})

const variants = Variant.literals
const tones = Tone.literals

export const Example = Html.component({
  name: "ButtonVariants",
  model: Schema.Struct({ last: Schema.String }),
  message: Message
}).make({
  init: () => ({ last: "Nothing pressed yet." }),
  update: {
    Pressed: ($, { variant, tone }) =>
      $.evolve({ last: () => `Pressed ${variant} ${tone}.` })
  },
  view: (h, model) =>
    h.div.children(
      ...tones.map((tone) =>
        h.div.children(
          ...variants.map((variant) =>
            Button(h, {
              props: { variant, tone },
              onPress: Message.Pressed({ variant, tone })
            }).children(`${variant} ${tone}`)
          )
        )
      ),
      h.p.attr("aria-live", "polite").children(model.last)
    )
})
```

### An icon-only button

A button with no text needs an `aria-label`.

```ts
// A button with only an icon needs an `aria-label`, its name for screen
// readers and voice control. The icon itself is hidden from them.
import { Button } from "clickboard-ui/button"
import { Icon } from "clickboard-ui/icon"
import { close } from "clickboard-ui/icon-set"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ PressedClose: {} })

export const Example = Html.component({
  name: "CloseButton",
  model: Schema.Struct({ closed: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ closed: false }),
  update: {
    PressedClose: ($) => $.evolve({ closed: () => true })
  },
  view: (h, model) =>
    model.closed
      ? h.p.children("Closed.")
      : Button(h, {
        props: { variant: "ghost", size: "sm" },
        onPress: Message.PressedClose()
      })
        .attr("aria-label", "Close")
        .children(Icon(h, { props: { icon: close } }))
})
```

### A busy button

While an action runs, `disabled` with `focusableWhenDisabled` keeps the button in the tab order, so focus doesn't jump and screen readers still find it. Change its label too, such as "Saving…".

```ts
Button(h, {
  props: { disabled: model.saving, focusableWhenDisabled: true },
  onPress: Message.PressedSave()
}).children(model.saving ? "Saving…" : "Save")
```

## Styling

Change tokens first, then `classes` for one instance, then CSS for the part classes in Anatomy for every instance. See the [styling guide](../guides/styling.md) and its token reference.

### Data attributes

| Attribute | On | Values | Meaning |
| --- | --- | --- | --- |
| `data-disabled` | `root` |  | Present while disabled. |
| `data-tone` | `root` | `neutral`, `accent`, `danger` | The `tone` prop. |
| `data-variant` | `root` | `solid`, `soft`, `outline`, `ghost` | The `variant` prop. |
| `data-size` | `root` | `sm`, `md`, `lg` | The `size` prop. |

### Tokens

It has no tokens of its own. It reads these semantic tokens, which a theme or any element can change:

`--cb-border-width-thin`, `--cb-color-bg-accent`, `--cb-color-bg-accent-hover`, `--cb-color-bg-accent-subtle`, `--cb-color-bg-accent-subtle-hover`, `--cb-color-bg-danger`, `--cb-color-bg-danger-hover`, `--cb-color-bg-danger-subtle`, `--cb-color-bg-danger-subtle-hover`, `--cb-color-bg-inverse`, `--cb-color-bg-inverse-hover`, `--cb-color-bg-tint`, `--cb-color-bg-tint-hover`, `--cb-color-border-accent`, `--cb-color-border-control`, `--cb-color-border-danger`, `--cb-color-fg-accent`, `--cb-color-fg-danger`, `--cb-color-fg-default`, `--cb-color-fg-inverse`, `--cb-color-fg-on-accent`, `--cb-color-fg-on-danger`, `--cb-color-fg-on-danger-subtle`, `--cb-danger-highlight`, `--cb-danger-highlight-fg`, `--cb-danger-mark-width`, `--cb-danger-stripe`, `--cb-font-family-body`, `--cb-font-line-height-tight`, `--cb-font-size-lg`, `--cb-font-size-md`, `--cb-font-size-sm`, `--cb-font-weight-medium`, `--cb-motion-duration-fast`, `--cb-motion-easing-out`, `--cb-opacity-disabled`, `--cb-radius-md`, `--cb-size-control-lg`, `--cb-size-control-md`, `--cb-size-control-sm`, `--cb-space-0`, `--cb-space-2`, `--cb-space-4`, `--cb-space-control-gap`, `--cb-space-control-x`

For example, `.toolbar { --cb-radius-md: 0 }` squares every button in a toolbar.

## Accessibility

- It's a native `<button>`, so the role, Enter, Space and focus come from the browser. `type` is `button` by default, so it submits a form only with `type: "submit"`.
- Its name is its text. An icon-only button needs an `aria-label`; the icon is hidden from screen readers.
- `danger` isn't shown by color alone in hazard themes, which add stripes. The label should still say what it does, such as "Delete".
- The smallest size is 24px tall in the compact density, the WCAG 2.2 minimum target size.

The full spec, with what's tested and the VoiceOver results: [Button accessibility](https://github.com/jovid78/clickboard-ui/blob/main/specs/accessibility/Button.md).
