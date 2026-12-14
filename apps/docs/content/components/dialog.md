---
title: Dialog
description: A window over the page that asks for the user's attention, such as a form or a confirmation.
module: dialog
components: Dialog, DialogTrigger
---

::Demo{example="usage"}

## Import

::Import

## Usage

A dialog opens from `open` in the parent's model and draws no trigger of its own. `DialogTrigger` is a button that opens it: give it the dialog's `id` as `popupId`, and focus comes back to it when the dialog closes. Fill the `body` and `footer` slots with your own markup.

::Example{name="usage"}

## Anatomy

| Part          | Element    | What it's for                                                                        |
| ------------- | ---------- | ------------------------------------------------------------------------------------ |
| `root`        | `<div>`    | Holds the backdrop and the viewport. Drawn only while the dialog is open or closing. |
| `backdrop`    | `<div>`    | Dims the page behind. A press on it asks to close.                                   |
| `viewport`    | `<div>`    | Centers the popup and scrolls a tall one.                                            |
| `popup`       | `<div>`    | The dialog itself, with `role="dialog"`.                                             |
| `header`      | `<div>`    | Holds the title and the close button.                                                |
| `title`       | `<h2>`     | Names the dialog.                                                                    |
| `description` | `<p>`      | Describes the dialog. Drawn only with `description`.                                 |
| `body`        | `<div>`    | The `body` slot.                                                                     |
| `footer`      | `<div>`    | The `footer` slot, usually the actions.                                              |
| `close`       | `<button>` | The close button. Left out with `hideClose`.                                         |

## Props

### Dialog

::Props{of="Dialog"}

### DialogTrigger

`DialogTrigger` takes Button's `variant`, `tone` and `size` too.

::Props{of="DialogTrigger"}

## Events

### Dialog

::Events{of="Dialog"}

### DialogTrigger

::Events{of="DialogTrigger"}

## Examples

### A choice the user must make

`hideClose` leaves out the close button, so the footer is the way out. Escape still asks to close.

::Example{name="confirm"}

### Opened from code

A dialog needs no trigger. Set `open: true` from any message, such as a failed save. On close, focus returns to whatever had it before the dialog opened.

### Several dialogs

ui-kit stacks them. A dialog opened from inside another is nested, and only the top one hears Escape and outside presses.

## Styling

::Styling{of="Dialog"}

`DialogTrigger` renders `cb-button cb-dialog-trigger` and is styled as a Button.

## Accessibility

- The popup has `role="dialog"` and `aria-modal="true"`, named by the title and described by the description.
- When it opens, focus moves into it. While it's modal (the default), Tab stays inside and the page behind is inert. Escape asks to close, even with `hideClose`. When it closes, focus returns to the trigger, or to what had focus before.
- Opened by touch, focus goes to the popup itself, so the on-screen keyboard doesn't open. Pass the trigger's `press.method` as `openMethod` for this.
- The close button is named by `closeLabel`, default "Close".

The full spec, with what's tested and the VoiceOver results: [Dialog accessibility](https://github.com/jovid78/clickboard-ui/blob/main/specs/accessibility/Dialog.md).
