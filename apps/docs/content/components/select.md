---
title: Select
description: Choose one option, or several, from a popup list.
module: select
components: Select
---

::Demo{example="usage"}

## Import

::Import

## Usage

Give a select a `label` and its `items`. The parent owns `open` and `value`: it stores what the events ask for and passes both back. A pick reports the whole new value, so the parent never works out a change itself.

::Example{name="usage"}

## Anatomy

| Part                | Element    | What it's for                                                      |
| ------------------- | ---------- | ------------------------------------------------------------------ |
| `root`              | `<div>`    | Holds the label and the trigger. Carries `data-size`.              |
| `label`             | `<div>`    | Names the trigger. A click on it focuses the trigger.              |
| `trigger`           | `<button>` | Shows the selected label, or the placeholder, and opens the popup. |
| `value`             | `<span>`   | The selected label inside the trigger.                             |
| `icon`              | `<span>`   | The chevron inside the trigger.                                    |
| `positioner`        | `<div>`    | Places the popup. It's a manual popover in the top layer.          |
| `popup`             | `<div>`    | The list of options.                                               |
| `item`              | `<div>`    | One option.                                                        |
| `item-text`         | `<div>`    | The option's label.                                                |
| `item-indicator`    | `<span>`   | The check mark on a selected option. Drawn only when selected.     |
| `scroll-up-arrow`   | `<div>`    | Shown when the list scrolls up; hovering scrolls it.               |
| `scroll-down-arrow` | `<div>`    | Shown when the list scrolls down; hovering scrolls it.             |

## Props

::Props{of="Select"}

## Events

::Events{of="Select"}

## Examples

### Several values

With `multiple`, `value` is an array. A pick toggles one item and leaves the popup open.

::Example{name="multiple"}

### A hidden label

Every select has a `label`, so it's never nameless. Where a visible label would crowd the layout, such as in a toolbar, `hideLabel` hides it on screen only.

::Example{name="hidden-label"}

### Placement

By default the popup covers the trigger, with the selected option over the trigger's text, as a native select does. Set `alignItemWithTrigger: false` to open it beside the trigger instead; `side`, `align` and the other positioning props then apply. Opened by touch, it always opens below the trigger.

## Styling

::Styling{of="Select"}

For example, `.toolbar { --cb-color-bg-field: transparent }` drops the field background of every select in a toolbar.

## Accessibility

- The trigger is a select-only combobox, as in the WAI-ARIA pattern: `role="combobox"` with `aria-expanded`, labelled by `label`. The popup is a `listbox` of `option`s, with `aria-multiselectable` when `multiple`.
- Keyboard: Enter, Space and the arrow keys open it; the arrow keys, Home, End and typing move through the options; Enter or Space picks; Escape closes and returns focus to the trigger.
- The selected option is marked by a check mark and a heavier weight, not by color alone.
- While open, a modal select (the default) keeps the page from scrolling and hides the rest of the page from screen readers. A hidden "Dismiss" button lets screen reader users close it.

The full spec, with what's tested and the VoiceOver results: [Select accessibility](https://github.com/jovid78/clickboard-ui/blob/main/specs/accessibility/Select.md).
