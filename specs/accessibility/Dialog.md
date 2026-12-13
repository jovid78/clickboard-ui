# Dialog accessibility specification

In React Spectrum's format (`specs/accessibility/` in react-spectrum), with two extra sections: how each point is tested, and the manual VoiceOver pass.

## Overview

`Dialog` draws ui-kit's `Dialog`: a window over the page that asks for the user's attention, such as a form or a confirmation. It has a title, an optional description, a close button (unless `hideClose`), and `body` and `footer` slots. `DialogTrigger` is a `Button` that opens it. The parent owns `open`.

## WAI-ARIA design pattern

[Dialog (modal) pattern (APG)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). With `modal: false` it's a non-modal dialog.

### Keyboard interaction

- On the trigger, `Enter` and `Space` open the dialog (native button).
- When it opens, focus moves into it: to the first element `Tab` reaches (usually the close button), or else to the popup. Opened by touch, focus goes to the popup, so the on-screen keyboard doesn't open.
- `Tab` and `Shift+Tab` cycle inside the dialog while it's modal (`modal: true`, the default, or `"trap-focus"`).
- `Escape` asks the topmost open dialog to close (`RequestedClose` with reason `escape-key`). It works with `hideClose` too, so a dialog without a close button still has a keyboard way out; the footer should hold a visible one.
- When it closes, focus returns to the trigger that opened it, or else to what had focus before.

### Roles, states and properties

- The popup has `role="dialog"`, and `aria-modal="true"` unless `modal: false`.
- `aria-labelledby` points at the title, an `<h2>`; the title is required, so a dialog always has a name.
- `aria-describedby` points at the description when there is one.
- The close button is a ghost `Button` with `aria-label` from `closeLabel` (default "Close"); its icon is `aria-hidden`.
- While modal, the page behind is `inert`: no presses, no focus, hidden from screen readers and find-in-page, and it doesn't scroll. With `"trap-focus"`, the page is hidden with `aria-hidden` but still scrolls.
- While closing, the popup is `inert`, so `Tab` and screen readers skip it during the exit transition.
- `DialogTrigger` has `aria-haspopup="dialog"`, `aria-expanded` (from its `open` prop) and `aria-controls` while open.

## Our markup and styling

- **Backdrop:** `--cb-color-bg-backdrop` dims the page; a press on it asks to close (reason `outside-press`) unless `disablePointerDismissal`.
- **Focus:** the popup shows the theme's focus ring when it holds focus itself (`:focus-visible`); controls inside use `cb-focusable`.
- **Forced colors:** the popup gets a `CanvasText` border, since its shadow disappears.
- **Motion:** the backdrop and popup fade (`--cb-motion-duration-popup`, staggered by `--cb-motion-duration-stagger`); reduced motion sets both to 0, so it opens and closes at once.
- **Scrolling:** a tall dialog scrolls inside the viewport, with `overscroll-behavior: contain` so the page behind doesn't scroll.

## How it's tested

| Point                                                                                          | Test                                         | Status    |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------- | --------- |
| Nothing drawn while closed; trigger's `aria-haspopup` and `aria-expanded`                      | `packages/clickboard-ui/test/dialog.test.ts` | ✓         |
| `role="dialog"`, `aria-modal`, `aria-labelledby` the title, `aria-describedby` the description | `dialog.test.ts`                             | ✓         |
| `closeLabel` names the close button; `hideClose` removes it                                    | `dialog.test.ts`                             | ✓         |
| The trigger opens it; the close button asks to close with its reason                           | `dialog.test.ts` (HtmlPlay)                  | ✓         |
| Focus moves in, is trapped, and returns to the trigger; Escape closes; the page is inert       | browser suite                                | Phase 0.7 |
| axe, ARIA snapshot, spoken phrases                                                             | browser suite                                | Phase 0.7 |
| Focus visible, contrast, forced colors                                                         | focus and contrast checks, screenshots       | Phase 0.7 |

## VoiceOver (manual)

Not yet run. Use Safari with VoiceOver (`Cmd+F5`) on the kitchen sink ("Rename note…") and the sample app (http://localhost:4180/sample.html, "Rename…" and "✕ Delete").

| Check                                | Expected                                                                     | Result |
| ------------------------------------ | ---------------------------------------------------------------------------- | ------ |
| Focus "Rename note…"                 | "Rename note…, collapsed, button" or similar, with a pop-up hint             |        |
| Press it                             | Announces "Rename note, dialog", then the description; focus is on "Close"   |        |
| `VO+Right` past the last control     | Stays inside the dialog; the page behind isn't reached                       |        |
| `Escape`                             | The dialog closes; focus is back on "Rename note…"                           |        |
| Sample "Delete" dialog (`hideClose`) | No close button; "Keep it" and "Delete" in the footer; `Escape` still closes |        |
| Rotor (`VO+U`) while open            | Lists only the dialog's headings and controls                                |        |
