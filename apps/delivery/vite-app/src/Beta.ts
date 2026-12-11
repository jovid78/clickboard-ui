import { UiSchema } from "@effect/ui"
import { BrowserHost, Html } from "@effect/ui/html"
import { StandInBeta } from "clickboard-ui/stand-in/beta"
import { Effect, Layer, Schema } from "effect"

const Message = UiSchema.TaggedEnum({ Ignored: {} })

// A lazily loaded route: its CSS must arrive with it, in its own file.
const Beta = Html.component({
  name: "Beta",
  model: Schema.Struct({ ready: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ ready: true }),
  update: { Ignored: ($) => $.evolve({ ready: true }) },
  view: (h) => h.section.children(StandInBeta(h, "Beta"))
})

export const mountBeta = (root: HTMLElement) =>
  Layer.launch(BrowserHost.mount(Beta, {}, root)).pipe(Effect.runFork)
