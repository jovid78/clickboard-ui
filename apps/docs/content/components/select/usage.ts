// A theme picker. The parent owns `open` and the value: it stores what the
// select's events ask for, and passes both back as props.
import { Select } from "clickboard-ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedThemeMenu: { open: Schema.Boolean },
  PickedTheme: { theme: Schema.String }
})

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match the system" }
]

export const Example = Html.component({
  name: "ThemePicker",
  model: Schema.Struct({ open: Schema.Boolean, theme: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, theme: "system" }),
  update: {
    RequestedThemeMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedTheme: ($, { theme }) => $.evolve({ theme: () => theme })
  },
  view: (h, model) =>
    Select(h, {
      key: "theme",
      props: {
        label: "Theme",
        open: model.open,
        value: model.theme,
        items: themes
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedThemeMenu({ open: true }),
        RequestedClose: () => Message.RequestedThemeMenu({ open: false }),
        // One value here; `multiple` makes it an array.
        Picked: ({ value }) => Message.PickedTheme({ theme: String(value) }),
        Settled: () => undefined
      }
    })
})
