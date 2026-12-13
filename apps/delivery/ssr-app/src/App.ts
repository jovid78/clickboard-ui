import "clickboard-ui/tokens.css"
import "clickboard-ui/base.css"
import { Button } from "clickboard-ui/button"
import { Icon } from "clickboard-ui/icon"
import { close } from "clickboard-ui/icon-set"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AppRoute } from "./routes.ts"

const Message = UiSchema.TaggedEnum({ Pressed: {} })

// Rendered on the server: the page must arrive styled, before any JavaScript.
export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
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
