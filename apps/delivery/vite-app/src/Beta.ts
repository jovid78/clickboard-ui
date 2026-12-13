import { Select } from "clickboard-ui/select"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { SelectValue } from "effect/ui/kit"

const Message = UiSchema.TaggedEnum({
  Asked: { open: Schema.Boolean },
  Picked: { value: SelectValue }
})

// A lazily loaded route with a Select: its CSS must arrive with it, in its
// own file, and leave the main page's layer order alone.
const Beta = Html.component({
  name: "Beta",
  model: Schema.Struct({ open: Schema.Boolean, value: SelectValue }),
  message: Message
}).make({
  init: () => ({ open: false, value: "light" }),
  update: {
    Asked: ($, { open }) => $.evolve({ open: () => open }),
    Picked: ($, { value }) => $.evolve({ value: () => value })
  },
  view: (h, model) =>
    h.section.children(
      Select(h, {
        key: "theme",
        props: {
          label: "Theme",
          open: model.open,
          value: model.value,
          items: [
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" }
          ]
        },
        onEmit: {
          RequestedOpen: () => Message.Asked({ open: true }),
          RequestedClose: () => Message.Asked({ open: false }),
          Picked: ({ value }) => Message.Picked({ value }),
          Settled: () => undefined
        }
      })
    )
})

export const mountBeta = (root: HTMLElement) =>
  Layer.launch(BrowserHost.mount(Beta, {}, root)).pipe(Effect.runFork)
