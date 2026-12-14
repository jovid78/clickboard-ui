// Every variant in every tone. `variant` says how much a button stands out,
// `tone` what it's about.
import { Button } from "clickboard-ui/button"
import { Tone, Variant } from "clickboard-ui/props"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  Pressed: { variant: Variant, tone: Tone }
})

const variants = Variant.literals
const tones = Tone.literals

export const Example = Html.component({
  name: "ButtonVariants",
  model: Schema.Struct({ last: Schema.String }),
  message: Message
}).make({
  init: () => ({ last: "Nothing pressed yet." }),
  update: {
    Pressed: ($, { variant, tone }) =>
      $.evolve({ last: () => `Pressed ${variant} ${tone}.` })
  },
  view: (h, model) =>
    h.div.children(
      ...tones.map((tone) =>
        h.div.children(
          ...variants.map((variant) =>
            Button(h, {
              props: { variant, tone },
              onPress: Message.Pressed({ variant, tone })
            }).children(`${variant} ${tone}`)
          )
        )
      ),
      h.p.attr("aria-live", "polite").children(model.last)
    )
})
