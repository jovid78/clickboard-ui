// Dialog and DialogTrigger: the kit's Dialog, drawn and styled
// (contributing/api-guide.md). Dialog is a component with slots: it draws the
// backdrop, popup, header, title, description and close button, and the
// caller fills `body` and `footer`. DialogTrigger is a view function, a Button
// that opens a dialog drawn anywhere else. The parent owns `open`.
import "./dialog.css"
import { close } from "clickboard-ui/icon-set"
import { Schema } from "effect"
import { View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Dialog as KitDialog,
  DialogEvents,
  DialogInteraction,
  DialogModal,
  DialogTrigger as KitDialogTrigger,
  type DialogTriggerElement,
  type DialogTriggerPress
} from "effect/ui/kit"
import { Button } from "./button.ts"
import { Icon } from "./icon.ts"
import { Classes, Size, Tone, Variant } from "./props.ts"

const parts = [
  "backdrop",
  "viewport",
  "popup",
  "header",
  "title",
  "description",
  "body",
  "footer",
  "close"
] as const

export const DialogProps = Schema.Struct({
  /** Whether the dialog shows. The parent owns it and stores what the events ask for. */
  open: Schema.Boolean,
  /** The popup's `id`. Give a `DialogTrigger` drawn elsewhere the same value as its `popupId`. */
  id: Schema.optionalKey(Schema.String),
  /** The heading that labels the dialog. */
  title: Schema.String,
  /** A sentence under the title that describes the dialog. */
  description: Schema.optionalKey(Schema.String),
  /** The close button's accessible name. Default `Close`. */
  closeLabel: Schema.optionalKey(Schema.String),
  /** Leave out the close button, for a choice the user must make. Escape still asks to close; put the way out in `footer`. */
  hideClose: Schema.optionalKey(Schema.Boolean),
  /** `true` (default): the page behind is inert. `"trap-focus"` or `false` as in the kit. */
  modal: Schema.optionalKey(DialogModal),
  /** A press outside doesn't ask to close. */
  disablePointerDismissal: Schema.optionalKey(Schema.Boolean),
  /** How the user opened it, from a `DialogTrigger` press, so a touch open doesn't raise the keyboard. */
  openMethod: Schema.optionalKey(Schema.NullOr(DialogInteraction)),
  classes: Schema.optionalKey(Classes(parts))
})
export type DialogProps = typeof DialogProps.Type

/**
 * A dialog. Its events are the kit's: `RequestedOpen`, `RequestedClose` (with
 * the reason) and `Settled`. Fill `body` and `footer` with slots.
 *
 * ```ts
 * Dialog(h, {
 *   key: "rename",
 *   props: { id: "rename", open: model.renaming, title: "Rename note" },
 *   onEmit: {
 *     RequestedOpen: () => Msg.RequestedRename({ open: true }),
 *     RequestedClose: () => Msg.RequestedRename({ open: false }),
 *     Settled: () => undefined
 *   },
 *   slots: { body: [...], footer: [...] }
 * })
 * ```
 */
export const Dialog = Html.component({
  name: "Dialog",
  props: DialogProps,
  model: Schema.Null,
  message: DialogEvents,
  events: DialogEvents,
  slots: ["body", "footer"]
}).make({
  init: () => null,
  // Pass the kit's events on to the parent, unchanged.
  update: ($, event) => $.emit(event),
  view: (h) => {
    const props = h.props
    const classes = props.classes ?? {}
    return KitDialog(h, {
      props: {
        open: props.open,
        id: props.id,
        modal: props.modal,
        disablePointerDismissal: props.disablePointerDismissal,
        openMethod: props.openMethod
      },
      onEmit: (event) => event,
      // The portal is undefined while the dialog is closed: draw nothing then.
      view: (dialog) =>
        dialog.portal(h.div.class("cb-dialog", classes.root))?.children(
          dialog.backdrop(h.div.class("cb-dialog-backdrop", classes.backdrop)),
          dialog.viewport(h.div.class("cb-dialog-viewport", classes.viewport))
            .children(
              dialog.popup(h.div.class("cb-dialog-popup", classes.popup))
                .children(
                  h.div.class("cb-dialog-header", classes.header).children(
                    dialog.title(h.h2.class("cb-dialog-title", classes.title))
                      .children(props.title),
                    props.hideClose === true ? null : dialog.close(
                      Button(h, { props: { variant: "ghost", size: "sm" } })
                        .class("cb-dialog-close", classes.close)
                        .attr("aria-label", props.closeLabel ?? "Close")
                    ).children(Icon(h, { props: { icon: close } }))
                  ),
                  props.description === undefined ? null : dialog.description(
                    h.p.class("cb-dialog-description", classes.description)
                  ).children(props.description),
                  h.div.class("cb-dialog-body", classes.body).children(
                    h.slots.body
                  ),
                  h.div.class("cb-dialog-footer", classes.footer).children(
                    h.slots.footer
                  )
                )
            )
        ) ?? View.text("")
    })
  }
})

export const DialogTriggerProps = Schema.Struct({
  /** Whether the dialog is open, for `aria-expanded`. */
  open: Schema.Boolean,
  /** The dialog's `id`. */
  popupId: Schema.String,
  /** As Button's. Default `solid`. */
  variant: Schema.optionalKey(Variant),
  /** As Button's. Default `neutral`. */
  tone: Schema.optionalKey(Tone),
  /** As Button's. Default `md`. */
  size: Schema.optionalKey(Size),
  /** Sends no press, and is dimmed. */
  disabled: Schema.optionalKey(Schema.Boolean),
  classes: Schema.optionalKey(Classes([]))
})
export type DialogTriggerProps = typeof DialogTriggerProps.Type

/**
 * A button that opens a dialog drawn anywhere else: a Button with the kit's
 * trigger wiring (`aria-haspopup`, `aria-expanded`, `aria-controls`), and
 * focus comes back to it when the dialog closes. Chain the label.
 *
 * `onPress` is a message, or a function of the press: store `press.method`
 * and pass it as the dialog's `openMethod`.
 */
export const DialogTrigger = <Msg>(
  h: { readonly button: DialogTriggerElement<Msg> },
  options: {
    readonly props: DialogTriggerProps
    /** The message a press sends, or a function of the press that makes it. */
    readonly onPress?:
      | NoInfer<Msg>
      | ((press: DialogTriggerPress) => NoInfer<Msg>)
      | undefined
  }
): DialogTriggerElement<Msg> => {
  const { open, popupId, classes, ...button } = options.props
  return KitDialogTrigger(h, {
    element: Button(h, { props: button }).class(
      "cb-dialog-trigger",
      classes?.root
    ),
    props: { open, popupId },
    onPress: options.onPress
  })
}
