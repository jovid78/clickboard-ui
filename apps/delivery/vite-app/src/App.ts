import { Button } from "clickboard-ui/button"
import { Icon } from "clickboard-ui/icon"
import { close } from "clickboard-ui/icon-set"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ Pressed: {} })

// Imports Button only: Dialog's and Select's code and CSS must stay out of\n// the main bundle. Its close icon comes from the app's icon set.
export const App = Html.component({
  name: "App",
  model: Schema.Struct({ presses: Schema.Number }),
  message: Message
}).make({
  init: () => ({ presses: 0 }),
  update: { Pressed: ($) => $.evolve({ presses: (n) => n + 1 }) },
  view: (h) =>
    h.main.children(
      Button(h, { props: { tone: "accent" }, onPress: Message.Pressed() })
        .children(Icon(h, { props: { icon: close } }), "Close")
    )
})
