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
