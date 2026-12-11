import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { StandInAlpha } from "clickboard-ui"
import { Schema } from "effect"

const Message = UiSchema.TaggedEnum({ Ignored: {} })

// Imports one stand-in from the package root: the other must not be bundled.
export const App = Html.component({
  name: "App",
  model: Schema.Struct({ ready: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ ready: true }),
  update: { Ignored: ($) => $.evolve({ ready: true }) },
  view: (h) => h.main.children(StandInAlpha(h, "Alpha"))
})
