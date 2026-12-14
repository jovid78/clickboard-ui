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
