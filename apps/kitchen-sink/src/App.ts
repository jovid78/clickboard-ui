import type { ThemeName } from "clickboard-ui"
import { Button } from "clickboard-ui/button"
import { Icon } from "clickboard-ui/icon"
import { check, close } from "clickboard-ui/icon-set"
import type { Size, Tone, Variant } from "clickboard-ui/props"
import { ThemeScope } from "clickboard-ui/theme-scope"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ Pressed: { label: Schema.String } })

const variants: ReadonlyArray<Variant> = ["solid", "soft", "outline", "ghost"]
const tones: ReadonlyArray<Tone> = ["neutral", "accent", "danger"]
const sizes: ReadonlyArray<Size> = ["sm", "md", "lg"]
const panels: ReadonlyArray<readonly [ThemeName, "light" | "dark"]> = [
  ["default", "light"],
  ["default", "dark"],
  ["etherfield", "light"],
  ["etherfield", "dark"]
]

const toneLabel = {
  neutral: "Neutral",
  accent: "Accent",
  danger: "Delete"
} as const

const Buttons = <M>(h: Html.H<M>, pressed: (label: string) => M) => [
  ...variants.map((variant) =>
    h.div.class("ks-row").children(
      h.span.class("ks-label").children(variant),
      ...tones.map((tone) =>
        Button(h, {
          props: { variant, tone },
          onPress: pressed(`${variant} ${tone}`)
        })
          .children(toneLabel[tone])
      )
    )
  ),
  // Ghost danger next to ghost neutral and outline danger: with no edge for
  // the hazard bar, etherfield marks it with a tight highlight instead.
  h.div.class("ks-row", "ks-review").children(
    h.span.class("ks-label").children("review"),
    Button(h, {
      props: { variant: "ghost" },
      onPress: pressed("ghost neutral")
    })
      .children("Ghost neutral"),
    Button(h, {
      props: { variant: "ghost", tone: "danger" },
      onPress: pressed("ghost danger")
    })
      .children("Ghost danger"),
    Button(h, {
      props: { variant: "outline", tone: "danger" },
      onPress: pressed("outline danger")
    })
      .children("Outline danger")
  ),
  h.div.class("ks-row").children(
    h.span.class("ks-label").children("sizes"),
    ...sizes.map((size) =>
      Button(h, { props: { size, tone: "accent" }, onPress: pressed(size) })
        .children(`Size ${size}`)
    )
  ),
  h.div.class("ks-row").children(
    h.span.class("ks-label").children("icons"),
    Button(h, { props: { tone: "accent" }, onPress: pressed("save") })
      .children(Icon(h, { props: { icon: check } }), "Save"),
    Button(h, { props: { variant: "ghost" }, onPress: pressed("close") })
      .attr("aria-label", "Close")
      .children(Icon(h, { props: { icon: close } }))
  ),
  h.div.class("ks-row").children(
    h.span.class("ks-label").children("disabled"),
    Button(h, { props: { disabled: true } }).children("Disabled"),
    Button(h, {
      props: {
        disabled: true,
        focusableWhenDisabled: true,
        tone: "accent",
        variant: "soft"
      }
    })
      .children("Saving…")
  )
]

export const App = Html.component({
  name: "App",
  model: Schema.Struct({ last: Schema.String }),
  message: Message
}).make({
  init: () => ({ last: "nothing yet" }),
  update: { Pressed: ($, { label }) => $.evolve({ last: () => label }) },
  view: (h, model) =>
    h.main(
      h.p.attr("role", "status").class("ks-row").children(
        `Last pressed: ${model.last}`
      ),
      h.div.class("ks-panels").children(
        ...panels.map(([theme, colorMode]) =>
          ThemeScope(h, {
            props: { theme, colorMode, classes: { root: "ks-panel" } }
          }).children(
            h.h2(`${theme} · ${colorMode}`),
            ...Buttons(h, (label) => Message.Pressed({ label }))
          )
        )
      )
    )
})
