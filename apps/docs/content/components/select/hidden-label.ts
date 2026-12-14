// A select in a toolbar, where a visible label would crowd it. `hideLabel`
// hides the label on screen only: screen readers and voice control still use
// it, so the select keeps its name.
import { Select } from "clickboard-ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedSortMenu: { open: Schema.Boolean },
  PickedSort: { sort: Schema.String }
})

const sorts = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "By title" }
]

export const Example = Html.component({
  name: "SortPicker",
  model: Schema.Struct({ open: Schema.Boolean, sort: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, sort: "newest" }),
  update: {
    RequestedSortMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedSort: ($, { sort }) => $.evolve({ sort: () => sort })
  },
  view: (h, model) =>
    Select(h, {
      key: "sort",
      props: {
        label: "Sort notes",
        hideLabel: true,
        size: "sm",
        open: model.open,
        value: model.sort,
        items: sorts
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedSortMenu({ open: true }),
        RequestedClose: () => Message.RequestedSortMenu({ open: false }),
        Picked: ({ value }) => Message.PickedSort({ sort: String(value) }),
        Settled: () => undefined
      }
    })
})
