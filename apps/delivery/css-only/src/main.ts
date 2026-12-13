import { Button } from "clickboard-ui/no-css/button"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ Ignored: {} })

// The no-css module: the app loads the stylesheet itself, so the bundle
// must contain no CSS.
const App = Html.component({
  name: "App",
  model: Schema.Struct({ ready: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ ready: true }),
  update: { Ignored: ($) => $.evolve({ ready: true }) },
  view: (h) =>
    h.main.children(
      Button(h, { props: { tone: "accent" } }).children("Save")
    )
})

Layer.launch(BrowserHost.mount(App, {}, document.getElementById("app")!))
  .pipe(Effect.runFork)
