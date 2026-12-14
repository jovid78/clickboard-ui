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
