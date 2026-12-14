# Select

Choose one option, or several, from a popup list.

## Import

```ts
import { Select } from "clickboard-ui/select"
```

`Select` is a component: `Select(h, { key, props, onEmit })`.

## Usage

Give a select a `label` and its `items`. The parent owns `open` and `value`: it stores what the events ask for and passes both back. A pick reports the whole new value, so the parent never works out a change itself.

```ts
// A theme picker. The parent owns `open` and the value: it stores what the
// select's events ask for, and passes both back as props.
import { Select } from "clickboard-ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedThemeMenu: { open: Schema.Boolean },
  PickedTheme: { theme: Schema.String }
})

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match the system" }
]

export const Example = Html.component({
  name: "ThemePicker",
  model: Schema.Struct({ open: Schema.Boolean, theme: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, theme: "system" }),
  update: {
    RequestedThemeMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedTheme: ($, { theme }) => $.evolve({ theme: () => theme })
  },
  view: (h, model) =>
    Select(h, {
      key: "theme",
      props: {
        label: "Theme",
        open: model.open,
        value: model.theme,
        items: themes
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedThemeMenu({ open: true }),
        RequestedClose: () => Message.RequestedThemeMenu({ open: false }),
        // One value here; `multiple` makes it an array.
        Picked: ({ value }) => Message.PickedTheme({ theme: String(value) }),
        Settled: () => undefined
      }
    })
})
```

## Anatomy

| Part | Element | Class | What it's for |
| ------------------- | ---------- | --- | ------------------------------------------------------------------ |
| `root` | `<div>` | `cb-select` | Holds the label and the trigger. Carries `data-size`. |
| `label` | `<div>` | `cb-select-label` | Names the trigger. A click on it focuses the trigger. |
| `trigger` | `<button>` | `cb-select-trigger` | Shows the selected label, or the placeholder, and opens the popup. |
| `value` | `<span>` | `cb-select-value` | The selected label inside the trigger. |
| `icon` | `<span>` | `cb-select-icon` | The chevron inside the trigger. |
| `positioner` | `<div>` | `cb-select-positioner` | Places the popup. It's a manual popover in the top layer. |
| `popup` | `<div>` | `cb-select-popup` | The list of options. |
| `item` | `<div>` | `cb-select-item` | One option. |
| `item-text` | `<div>` | `cb-select-item-text` | The option's label. |
| `item-indicator` | `<span>` | `cb-select-item-indicator` | The check mark on a selected option. Drawn only when selected. |
| `scroll-up-arrow` | `<div>` | `cb-select-scroll-up-arrow` | Shown when the list scrolls up; hovering scrolls it. |
| `scroll-down-arrow` | `<div>` | `cb-select-scroll-down-arrow` | Shown when the list scrolls down; hovering scrolls it. |

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | The label that names the trigger. Always required, so a select is never nameless. |
| `hideLabel` | `boolean` |  | Hide the label on screen. Screen readers and voice control still use it. |
| `open` | `boolean` | required | Whether the popup shows. The parent owns it and stores what the events ask for. |
| `items` | `{ value: string; label: string; disabled?: boolean }[]` | required | Every option, `{ value, label, disabled? }`, in the order they're drawn. |
| `value` | `string \| string[] \| null` |  | The selected value, or values with `multiple`. `null` or left out: none. |
| `placeholder` | `string` |  | The trigger's text while nothing is selected. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | As Button's. Default `md`. |
| `multiple` | `boolean` |  | More than one item can be selected; picking one leaves the popup open. |
| `disabled` | `boolean` |  | Doesn't open or take focus, and is dimmed. |
| `readOnly` | `boolean` |  | Opens and can be browsed, but not changed. |
| `required` | `boolean` |  | A form can't be submitted while nothing is selected. |
| `name` | `string` |  | The form field's name: the value is submitted with the form. |
| `form` | `string` |  | The `id` of the form the value belongs to, when the select is drawn outside it. |
| `autoComplete` | `string` |  | The browser's autofill hint, such as `country`. |
| `id` | `string` |  | The trigger's `id`. Generated when left out. |
| `modal` | `boolean` | `true` | `true` (default): while open, the page doesn't scroll and screen readers see only the select. |
| `dismissLabel` | `string` | `Dismiss` | The name of the hidden dismiss button a modal popup gives screen readers. Default `Dismiss`. |
| `alignItemWithTrigger` | `boolean` | `true` | `true` (default): the popup covers the trigger, the selected item over its text. |
| `side` | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` |  | The side of the trigger the popup shows on. The component picks the default. |
| `align` | `"start" \| "center" \| "end"` | `center` | How the popup lines up with the trigger along that side. Default `center`. |
| `sideOffset` | `number` |  | The gap between the trigger and the popup, in pixels. |
| `alignOffset` | `number` |  | Pixels the popup moves along the side: toward the trigger's other end when aligned to the start or the end, right or down when centered. |
| `collisionAvoidance` | `{ side?: "flip" \| "shift" \| "none"; align?: "flip" \| "shift" \| "none"; fallbackAxisSide?: "start" \| "end" \| "none" }` |  | What happens when the popup doesn't fit. It replaces the component's default as a whole. |
| `collisionBoundary` | `"clipping-ancestors" \| { id: string } \| { x: number; y: number; width: number; height: number }` |  | The area the popup keeps inside. Default: the viewport. |
| `collisionPadding` | `number \| { top?: number; right?: number; bottom?: number; left?: number }` | `5` | Pixels kept from the boundary's edges. Default `5`. |
| `sticky` | `boolean` |  | The popup stays in view when the trigger scrolls out of it. |
| `arrowPadding` | `number` | `5` | Pixels kept between an arrow and the popup's corners. Default `5`. |
| `positionMethod` | `"absolute" \| "fixed"` | `absolute` | The CSS position the popup is placed with. Default `absolute`. |
| `disableAnchorTracking` | `boolean` |  | Place the popup only when it opens, the window resizes or its own size changes, not when the page scrolls or the trigger moves. |
| `anchor` | `string \| { x: number; y: number; width: number; height: number }` |  | The id of an element, or a rectangle in the viewport, to place the popup against instead of the trigger. |
| `topLayer` | `boolean` | `true` | `false` draws the popup in place instead of in the top layer, so its ancestors' overflow and stacking apply. Default `true`. |
| `classes` | `{ [part]?: string }` |  | Extra classes for each part, added to ours: `root`, `label`, `trigger`, `value`, `icon`, `positioner`, `popup`, `item`, `item-text`, `item-indicator`, `scroll-up-arrow`, `scroll-down-arrow`. |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `RequestedOpen` | `{ reason }` | The user asked to open it. Set `open: true` to open it. |
| `RequestedClose` | `{ reason }` | The user asked to close it. Set `open: false` to close it. |
| `Picked` | `{ value: string \| string[] \| null; reason }` | The user picked an item. `value` is the whole new value: one value, or every selected value with `multiple`. A press on an item is followed by `RequestedClose`. |
| `Settled` | `{ open: boolean }` | Its open or close transition ended. `open` says which. |

`reason` says what the user did:

| Reason | Meaning |
| --- | --- |
| `trigger-press` | A press, or Enter or Space, on the trigger. |
| `list-navigation` | ArrowDown or ArrowUp on the closed trigger. |
| `item-press` | An item was picked. |
| `outside-press` | A press outside the trigger and the popup, other than on a scrollbar. |
| `escape-key` | Escape in the popup or on the open trigger. |
| `focus-out` | Focus left the trigger and the popup, or Shift+Tab in the popup. |
| `close-press` | The visually hidden dismiss button a `modal` popup gives screen readers. |
| `cancel-open` | The press that opened it was released away from the trigger and the popup. |
| `window-resize` | The window resized while the popup covered the trigger. |
| `none` | Typeahead on the closed trigger, autofill, or focus coming back to the trigger while the popup covers it. |

## Examples

### Several values

With `multiple`, `value` is an array. A pick toggles one item and leaves the popup open.

```ts
// Several values: with `multiple`, `value` is an array, and picking an item
// toggles it and leaves the popup open.
import { Select } from "clickboard-ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedDaysMenu: { open: Schema.Boolean },
  PickedDays: { days: Schema.Array(Schema.String) }
})

const days = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" }
]

export const Example = Html.component({
  name: "DaysPicker",
  model: Schema.Struct({
    open: Schema.Boolean,
    days: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ open: false, days: ["mon", "wed"] }),
  update: {
    RequestedDaysMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedDays: ($, { days }) => $.evolve({ days: () => days })
  },
  view: (h, model) =>
    Select(h, {
      key: "days",
      props: {
        label: "Office days",
        multiple: true,
        placeholder: "No days",
        open: model.open,
        value: model.days,
        items: days
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedDaysMenu({ open: true }),
        RequestedClose: () => Message.RequestedDaysMenu({ open: false }),
        Picked: ({ value }) =>
          Message.PickedDays({
            days: Array.isArray(value) ? value : value === null ? [] : [value]
          }),
        Settled: () => undefined
      }
    })
})
```

### A hidden label

Every select has a `label`, so it's never nameless. Where a visible label would crowd the layout, such as in a toolbar, `hideLabel` hides it on screen only.

```ts
// A select in a toolbar, where a visible label would crowd it. `hideLabel`
// hides the label on screen only: screen readers and voice control still use
// it, so the select keeps its name.
import { Select } from "clickboard-ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedSortMenu: { open: Schema.Boolean },
  PickedSort: { sort: Schema.String }
})

const sorts = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "By title" }
]

export const Example = Html.component({
  name: "SortPicker",
  model: Schema.Struct({ open: Schema.Boolean, sort: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, sort: "newest" }),
  update: {
    RequestedSortMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedSort: ($, { sort }) => $.evolve({ sort: () => sort })
  },
  view: (h, model) =>
    Select(h, {
      key: "sort",
      props: {
        label: "Sort notes",
        hideLabel: true,
        size: "sm",
        open: model.open,
        value: model.sort,
        items: sorts
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedSortMenu({ open: true }),
        RequestedClose: () => Message.RequestedSortMenu({ open: false }),
        Picked: ({ value }) => Message.PickedSort({ sort: String(value) }),
        Settled: () => undefined
      }
    })
})
```

### Placement

By default the popup covers the trigger, with the selected option over the trigger's text, as a native select does. Set `alignItemWithTrigger: false` to open it beside the trigger instead; `side`, `align` and the other positioning props then apply. Opened by touch, it always opens below the trigger.

## Styling

Change tokens first, then `classes` for one instance, then CSS for the part classes in Anatomy for every instance. See the [styling guide](../guides/styling.md) and its token reference.

### Data attributes

| Attribute | On | Values | Meaning |
| --- | --- | --- | --- |
| `data-size` | `root` | `sm`, `md`, `lg` | The `size` prop. |
| `data-label-hidden` | `root` |  | Present with `hideLabel`. |
| `data-disabled` | `trigger` |  | Present while disabled. |
| `data-readonly` | `trigger` |  | Present with `readOnly`. |
| `data-popup-open` | `trigger` |  | Present while the popup is open. |
| `data-placeholder` | `value` |  | Present while nothing is selected and the placeholder shows. |
| `data-starting-style` | `popup` |  | Present for the first frame after opening, to animate from. |
| `data-ending-style` | `popup` |  | Present while closing, to animate to. |
| `data-highlighted` | `item` |  | Present on the item the keyboard or pointer is on. |
| `data-selected` | `item` |  | Present on selected items. |
| `data-disabled` | `item` |  | Present while disabled. |

### Tokens

It has no tokens of its own. It reads these semantic tokens, which a theme or any element can change:

`--cb-border-width-thin`, `--cb-color-bg-field`, `--cb-color-bg-surface`, `--cb-color-bg-tint`, `--cb-color-border-control`, `--cb-color-border-default`, `--cb-color-border-subtle`, `--cb-color-fg-accent`, `--cb-color-fg-default`, `--cb-color-fg-muted`, `--cb-font-family-body`, `--cb-font-line-height-tight`, `--cb-font-size-lg`, `--cb-font-size-md`, `--cb-font-size-sm`, `--cb-font-weight-medium`, `--cb-motion-duration-fast`, `--cb-motion-easing-out`, `--cb-opacity-disabled`, `--cb-radius-md`, `--cb-radius-sm`, `--cb-shadow-popup`, `--cb-size-control-lg`, `--cb-size-control-md`, `--cb-size-control-sm`, `--cb-space-0`, `--cb-space-0-5`, `--cb-space-1`, `--cb-space-2`, `--cb-space-4`, `--cb-space-control-gap`, `--cb-space-control-x`, `--cb-z-popup`

For example, `.toolbar { --cb-color-bg-field: transparent }` drops the field background of every select in a toolbar.

## Accessibility

- The trigger is a select-only combobox, as in the WAI-ARIA pattern: `role="combobox"` with `aria-expanded`, labelled by `label`. The popup is a `listbox` of `option`s, with `aria-multiselectable` when `multiple`.
- Keyboard: Enter, Space and the arrow keys open it; the arrow keys, Home, End and typing move through the options; Enter or Space picks; Escape closes and returns focus to the trigger.
- The selected option is marked by a check mark and a heavier weight, not by color alone.
- While open, a modal select (the default) keeps the page from scrolling and hides the rest of the page from screen readers. A hidden "Dismiss" button lets screen reader users close it.

The full spec, with what's tested and the VoiceOver results: [Select accessibility](https://github.com/jovid78/clickboard-ui/blob/main/specs/accessibility/Select.md).
