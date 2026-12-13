# Select accessibility specification

In React Spectrum's format (`specs/accessibility/` in react-spectrum), with two extra sections: how each point is tested, and the manual VoiceOver pass.

## Overview

`Select` draws ui-kit's `Select`: a button that shows the selected option and opens a list of options, like a native `<select>`. It has a label (required; `hideLabel` hides it on screen only), a trigger, and a popup with one item per option. `multiple` allows more than one. The parent owns `open` and `value`.

## WAI-ARIA design pattern

[Select-only combobox (APG)](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/). This differs from React Spectrum's spec, which uses the older collapsible listbox (a button with `aria-haspopup="listbox"`): ui-kit gives the trigger `role="combobox"`, as current APG and Base UI do.

### Keyboard interaction

On the closed trigger:

- `Enter`, `Space`, `Down Arrow`: open, with focus on the selected item, or the first.
- `Up Arrow`: open, with focus on the selected item, or the last.
- Printable characters: select the next item whose label starts with what's typed, without opening.

In the open popup (focus is on an item):

- `Down Arrow` and `Up Arrow`: move between items, disabled ones included (they can be read but not picked).
- `Home` and `End`: first and last item.
- Printable characters: move to the next item whose label starts with what's typed, skipping disabled ones.
- `Enter` and `Space`: pick the focused item. A single select then asks to close; a `multiple` select stays open.
- `Escape`: close, with focus back on the trigger.
- `Shift+Tab`: close, with focus back on the trigger. `Tab`: close and move on.
- Not supported: `Page Up` and `Page Down` (optional in APG). Noted as a ui-kit gap.

Keys held with `Alt`, `Ctrl` or `Meta` are left to the browser.

### Roles, states and properties

- The trigger is a `<button>` with `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` (the listbox, while open) and `aria-labelledby` the label. Its text is the selected label, or the placeholder.
- `aria-required` and `aria-readonly` follow `required` and `readOnly`; `disabled` uses the native attribute.
- The popup has `role="listbox"`, `aria-labelledby` the same label, and `aria-multiselectable="true"` with `multiple`.
- Each item has `role="option"`, `aria-selected` (`true` or `false`), `aria-disabled` when disabled, and a roving `tabindex` (focus is on the item itself, not `aria-activedescendant`).
- The check mark and chevron are `aria-hidden`.
- While a modal select (the default) is open, the page doesn't scroll and screen readers see only the trigger and the popup. A visually hidden "Dismiss" button (`dismissLabel`) lets screen reader users close it.
- With `name`, `required` or `autoComplete`, a hidden input submits the value with a form and lets the browser autofill it.

## Our markup and styling

- **Label:** a visible `<div>` above the trigger, which a click focuses. With `hideLabel` it's clipped to 1px but stays in the page, so the trigger keeps its name for screen readers and voice control.
- **Selected is not color alone:** the selected item has a check mark and medium weight; the highlighted item gets a tint (`--cb-color-bg-tint`).
- **Disabled items** are dimmed (`--cb-opacity-disabled`) and announced as dimmed.
- **Focus:** the trigger uses `cb-focusable`. In the popup the highlighted item's tint shows where focus is.
- **Forced colors:** the trigger and popup get `ButtonText` borders, and the highlighted item `Highlight` / `HighlightText`.
- **Placement:** by default the popup covers the trigger, with the selected item over the trigger's text, and keeps an 8px gap from the viewport's edges; opened by touch, it opens below the trigger.
- **Target size:** items are as tall as the trigger (24px at the smallest).
- **Motion:** a short fade and scale (`--cb-motion-duration-fast`), 0 under reduced motion.

## How it's tested

| Point                                                                         | Test                                         | Status    |
| ----------------------------------------------------------------------------- | -------------------------------------------- | --------- |
| Trigger is a combobox labelled by the label, showing the selected label       | `packages/clickboard-ui/test/select.test.ts` | ✓         |
| Placeholder; `hideLabel` keeps the label in the page                          | `select.test.ts`                             | ✓         |
| Options with `role="option"`, one check mark for the selected                 | `select.test.ts`                             | ✓         |
| The trigger opens it (`aria-expanded`); a pick is passed on and asks to close | `select.test.ts` (HtmlPlay)                  | ✓         |
| Keyboard: arrows, Home, End, typeahead, Escape, Shift+Tab                     | ui-kit's tests; ours in the browser suite    | Phase 0.7 |
| Focus returns to the trigger; modal hides the page                            | browser suite                                | Phase 0.7 |
| axe, ARIA snapshot, spoken phrases                                            | browser suite                                | Phase 0.7 |
| Focus visible, contrast, forced colors                                        | focus and contrast checks, screenshots       | Phase 0.7 |

## VoiceOver (manual)

Not yet run. Use Safari with VoiceOver (`Cmd+F5`) on the kitchen sink (http://localhost:4180), "select", "sizes" and "hideLabel" rows.

| Check                         | Expected                                                                   | Result |
| ----------------------------- | -------------------------------------------------------------------------- | ------ |
| Focus the "Fruit" trigger     | "Fruit, Pick a fruit, pop-up button" (or "combo box"), collapsed           |        |
| `VO+Space`                    | Opens; announces the list and "Apple, 1 of 15" or similar                  |        |
| `Down Arrow` to "Durian"      | Announced as dimmed; `Enter` doesn't pick it                               |        |
| `Enter` on "Cherry"           | Closes; focus on the trigger, which reads "Cherry"                         |        |
| "Fruits (several)", pick two  | Stays open; both announced as selected                                     |        |
| "Sort notes by" (`hideLabel`) | The trigger is read as "Sort notes by, Last edited…" though no label shows |        |
| "Disabled"                    | Read as dimmed; doesn't open                                               |        |
| `Escape` while open           | Closes; focus on the trigger                                               |        |
