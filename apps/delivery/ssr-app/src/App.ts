import "clickboard-ui/tokens.css"
import "clickboard-ui/base.css"
import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { StandInAlpha } from "clickboard-ui"
import { Schema } from "effect"
import { AppRoute } from "./routes.ts"

const Message = UiSchema.TaggedEnum({ Ignored: {} })

// Rendered on the server: the page must arrive styled, before any JavaScript.
export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ ready: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ ready: true }),
  update: { Ignored: ($) => $.evolve({ ready: true }) },
  view: (h) => h.main.children(StandInAlpha(h, "Alpha"))
})
