// Several values: with `multiple`, `value` is an array, and picking an item
// toggles it and leaves the popup open.
import { Select } from "clickboard-ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedDaysMenu: { open: Schema.Boolean },
  PickedDays: { days: Schema.Array(Schema.String) }
})

const days = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" }
]

export const Example = Html.component({
  name: "DaysPicker",
  model: Schema.Struct({
    open: Schema.Boolean,
    days: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ open: false, days: ["mon", "wed"] }),
  update: {
    RequestedDaysMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedDays: ($, { days }) => $.evolve({ days: () => days })
  },
  view: (h, model) =>
    Select(h, {
      key: "days",
      props: {
        label: "Office days",
        multiple: true,
        placeholder: "No days",
        open: model.open,
        value: model.days,
        items: days
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedDaysMenu({ open: true }),
        RequestedClose: () => Message.RequestedDaysMenu({ open: false }),
        Picked: ({ value }) =>
          Message.PickedDays({
            days: Array.isArray(value) ? value : value === null ? [] : [value]
          }),
        Settled: () => undefined
      }
    })
})
