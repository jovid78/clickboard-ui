# Dialog

A window over the page that asks for the user's attention, such as a form or a confirmation.

## Import

```ts
import { Dialog, DialogTrigger } from "clickboard-ui/dialog"
```

`Dialog` is a component: `Dialog(h, { key, props, onEmit, slots: { body: [...], footer: [...] } })`. `DialogTrigger` is a view function: `DialogTrigger(h, { props, onPress })`.

## Usage

A dialog opens from `open` in the parent's model and draws no trigger of its own. `DialogTrigger` is a button that opens it: give it the dialog's `id` as `popupId`, and focus comes back to it when the dialog closes. Fill the `body` and `footer` slots with your own markup.

```ts
// A trigger and the dialog it opens. The parent owns `open`: the trigger's
// press and the dialog's events ask for a change, and the parent stores it.
import { Button } from "clickboard-ui/button"
import { Dialog, DialogTrigger } from "clickboard-ui/dialog"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedShare: { open: Schema.Boolean }
})

export const Example = Html.component({
  name: "ShareDialog",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedShare: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) => {
    const close = Message.RequestedShare({ open: false })
    return h.div.children(
      DialogTrigger(h, {
        props: { open: model.open, popupId: "share" },
        onPress: Message.RequestedShare({ open: true })
      }).children("Share…"),
      Dialog(h, {
        key: "share",
        props: {
          id: "share",
          open: model.open,
          title: "Share this note",
          description: "Anyone with the link can read it."
        },
        onEmit: {
          RequestedOpen: () => Message.RequestedShare({ open: true }),
          RequestedClose: () => close,
          Settled: () => undefined
        },
        slots: {
          body: [h.p.children("The link stays valid until you stop sharing.")],
          footer: [
            Button(h, { props: { variant: "ghost" }, onPress: close })
              .children("Cancel"),
            Button(h, { props: { tone: "accent" }, onPress: close })
              .children("Copy link")
          ]
        }
      })
    )
  }
})
```

## Anatomy

| Part | Element | Class | What it's for |
| ------------- | ---------- | --- | ------------------------------------------------------------------------------------ |
| `root` | `<div>` | `cb-dialog` | Holds the backdrop and the viewport. Drawn only while the dialog is open or closing. |
| `backdrop` | `<div>` | `cb-dialog-backdrop` | Dims the page behind. A press on it asks to close. |
| `viewport` | `<div>` | `cb-dialog-viewport` | Centers the popup and scrolls a tall one. |
| `popup` | `<div>` | `cb-dialog-popup` | The dialog itself, with `role="dialog"`. |
| `header` | `<div>` | `cb-dialog-header` | Holds the title and the close button. |
| `title` | `<h2>` | `cb-dialog-title` | Names the dialog. |
| `description` | `<p>` | `cb-dialog-description` | Describes the dialog. Drawn only with `description`. |
| `body` | `<div>` | `cb-dialog-body` | The `body` slot. |
| `footer` | `<div>` | `cb-dialog-footer` | The `footer` slot, usually the actions. |
| `close` | `<button>` | `cb-dialog-close` | The close button. Left out with `hideClose`. |

## Props

### Dialog

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | required | Whether the dialog shows. The parent owns it and stores what the events ask for. |
| `id` | `string` |  | The popup's `id`. Give a `DialogTrigger` drawn elsewhere the same value as its `popupId`. |
| `title` | `string` | required | The heading that labels the dialog. |
| `description` | `string` |  | A sentence under the title that describes the dialog. |
| `closeLabel` | `string` | `Close` | The close button's accessible name. Default `Close`. |
| `hideClose` | `boolean` |  | Leave out the close button, for a choice the user must make. Escape still asks to close; put the way out in `footer`. |
| `modal` | `boolean \| "trap-focus"` | `true` | `true` (default): the page behind is inert. `"trap-focus"` or `false` as in the kit. |
| `disablePointerDismissal` | `boolean` |  | A press outside doesn't ask to close. |
| `openMethod` | `"mouse" \| "touch" \| "pen" \| "keyboard" \| null` |  | How the user opened it, from a `DialogTrigger` press, so a touch open doesn't raise the keyboard. |
| `classes` | `{ [part]?: string }` |  | Extra classes for each part, added to ours: `root`, `backdrop`, `viewport`, `popup`, `header`, `title`, `description`, `body`, `footer`, `close`. |

### DialogTrigger

`DialogTrigger` takes Button's `variant`, `tone` and `size` too.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | required | Whether the dialog is open, for `aria-expanded`. |
| `popupId` | `string` | required | The dialog's `id`. |
| `variant` | `"solid" \| "soft" \| "outline" \| "ghost"` | `solid` | As Button's. Default `solid`. |
| `tone` | `"neutral" \| "accent" \| "danger"` | `neutral` | As Button's. Default `neutral`. |
| `size` | `"sm" \| "md" \| "lg"` | `md` | As Button's. Default `md`. |
| `disabled` | `boolean` |  | Sends no press, and is dimmed. |
| `classes` | `{ [part]?: string }` |  | Extra classes for each part, added to ours: `root`. |

## Events

### Dialog

| Event | Payload | Description |
| --- | --- | --- |
| `RequestedOpen` | `{ triggerId: string \| null }` | The user asked to open it. Set `open: true` to open it. |
| `RequestedClose` | `{ reason }` | The user asked to close it. Set `open: false` to close it. |
| `Settled` | `{ open: boolean }` | Its open or close transition ended. `open` says which. |

`reason` says what the user did:

| Reason | Meaning |
| --- | --- |
| `trigger-press` | A press on its open trigger. |
| `outside-press` | A press outside the popup. |
| `escape-key` | Escape. |
| `close-press` | A press on the close button. |
| `focus-out` | Focus left a dialog with `modal: false`. |
| `close-watcher` | A close request from the browser, such as Android's back gesture. |

### DialogTrigger

| Option | Type | Description |
| --- | --- | --- |
| `onPress` | `Msg \| ((press: DialogTriggerPress) => Msg)` | The message a press sends, or a function of the press that makes it. |

## Examples

### A choice the user must make

`hideClose` leaves out the close button, so the footer is the way out. Escape still asks to close.

```ts
// A choice the user must make: no close button (`hideClose`), and the way
// out is in the footer. Escape still asks to close, so keyboard users are
// never stuck.
import { Button } from "clickboard-ui/button"
import { Dialog, DialogTrigger } from "clickboard-ui/dialog"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedDelete: { open: Schema.Boolean },
  Deleted: {}
})

export const Example = Html.component({
  name: "DeleteDialog",
  model: Schema.Struct({ open: Schema.Boolean, deleted: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false, deleted: false }),
  update: {
    RequestedDelete: ($, { open }) => $.evolve({ open: () => open }),
    Deleted: ($) => $.evolve({ open: () => false, deleted: () => true })
  },
  view: (h, model) => {
    const keep = Message.RequestedDelete({ open: false })
    return h.div.children(
      model.deleted
        ? h.p.children("Deleted.")
        : DialogTrigger(h, {
          props: {
            open: model.open,
            popupId: "delete",
            variant: "outline",
            tone: "danger"
          },
          onPress: Message.RequestedDelete({ open: true })
        }).children("Delete…"),
      Dialog(h, {
        key: "delete",
        props: {
          id: "delete",
          open: model.open,
          title: "Delete “Groceries”?",
          description: "This can't be undone.",
          hideClose: true
        },
        onEmit: {
          RequestedOpen: () => Message.RequestedDelete({ open: true }),
          RequestedClose: () => keep,
          Settled: () => undefined
        },
        slots: {
          footer: [
            Button(h, { props: { variant: "ghost" }, onPress: keep })
              .children("Keep it"),
            Button(h, { props: { tone: "danger" }, onPress: Message.Deleted() })
              .children("Delete")
          ]
        }
      })
    )
  }
})
```

### Opened from code

A dialog needs no trigger. Set `open: true` from any message, such as a failed save. On close, focus returns to whatever had it before the dialog opened.

### Several dialogs

ui-kit stacks them. A dialog opened from inside another is nested, and only the top one hears Escape and outside presses.

## Styling

Change tokens first, then `classes` for one instance, then CSS for the part classes in Anatomy for every instance. See the [styling guide](../guides/styling.md) and its token reference.

### Data attributes

| Attribute | On | Values | Meaning |
| --- | --- | --- | --- |
| `data-starting-style` | `backdrop` |  | Present for the first frame after opening, to animate from. |
| `data-ending-style` | `backdrop` |  | Present while closing, to animate to. |
| `data-starting-style` | `popup` |  | Present for the first frame after opening, to animate from. |
| `data-ending-style` | `popup` |  | Present while closing, to animate to. |

### Tokens

It has no tokens of its own. It reads these semantic tokens, which a theme or any element can change:

`--cb-border-width-thin`, `--cb-color-bg-backdrop`, `--cb-color-bg-surface`, `--cb-color-border-subtle`, `--cb-color-fg-default`, `--cb-color-fg-muted`, `--cb-color-focus-color`, `--cb-focus-ring-offset`, `--cb-focus-ring-width`, `--cb-font-family-body`, `--cb-font-family-heading`, `--cb-font-line-height-normal`, `--cb-font-line-height-snug`, `--cb-font-size-lg`, `--cb-font-size-md`, `--cb-font-weight-heading`, `--cb-motion-duration-instant`, `--cb-motion-duration-popup`, `--cb-motion-duration-stagger`, `--cb-motion-easing-in-out`, `--cb-motion-easing-out`, `--cb-radius-lg`, `--cb-shadow-popup`, `--cb-size-dialog`, `--cb-space-0`, `--cb-space-1`, `--cb-space-2`, `--cb-space-4`, `--cb-space-6`, `--cb-z-popup`, `--cb-z-popup-backdrop`

`DialogTrigger` renders `cb-button cb-dialog-trigger` and is styled as a Button.

## Accessibility

- The popup has `role="dialog"` and `aria-modal="true"`, named by the title and described by the description.
- When it opens, focus moves into it. While it's modal (the default), Tab stays inside and the page behind is inert. Escape asks to close, even with `hideClose`. When it closes, focus returns to the trigger, or to what had focus before.
- Opened by touch, focus goes to the popup itself, so the on-screen keyboard doesn't open. Pass the trigger's `press.method` as `openMethod` for this.
- The close button is named by `closeLabel`, default "Close".

The full spec, with what's tested and the VoiceOver results: [Dialog accessibility](https://github.com/jovid78/clickboard-ui/blob/main/specs/accessibility/Dialog.md).
