// A button sends a message when pressed: a click, Space or Enter. Its label
// is its children.
import { Button } from "clickboard-ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ PressedSave: {} })

export const Example = Html.component({
  name: "SaveButton",
  model: Schema.Struct({ saves: Schema.Number }),
  message: Message
}).make({
  init: () => ({ saves: 0 }),
  update: {
    PressedSave: ($) => $.evolve({ saves: (saves) => saves + 1 })
  },
  view: (h, model) =>
    h.div.children(
      Button(h, { props: { tone: "accent" }, onPress: Message.PressedSave() })
        .children("Save"),
      // An <output> is a status: screen readers announce its changes.
      h.output.children(`Saved ${model.saves} times.`)
    )
})
