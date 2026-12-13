import type { ThemeName } from "clickboard-ui"
import { Button } from "clickboard-ui/button"
import { Dialog, DialogTrigger } from "clickboard-ui/dialog"
import { Icon } from "clickboard-ui/icon"
import { check, close } from "clickboard-ui/icon-set"
import type { Size, Tone, Variant } from "clickboard-ui/props"
import { ThemeScope } from "clickboard-ui/theme-scope"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type Mode, ModeToggle } from "./ModeToggle.ts"

const Message = UiSchema.TaggedEnum({
  Pressed: { label: Schema.String },
  ToggledMode: {},
  // Which panel's dialog is open, or null.
  AskedDialog: { panel: Schema.NullOr(Schema.String) }
})

const variants: ReadonlyArray<Variant> = ["solid", "soft", "outline", "ghost"]
const tones: ReadonlyArray<Tone> = ["neutral", "accent", "danger"]
const sizes: ReadonlyArray<Size> = ["sm", "md", "lg"]
const themes: ReadonlyArray<ThemeName> = ["default", "etherfield"]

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

/** A trigger and its dialog, drawn inside the panel, so it takes the panel's theme. */
const Dialogs = (
  h: Html.H<typeof Message.Type>,
  panel: string,
  openPanel: string | null
) => {
  const id = `rename-${panel}`
  const open = openPanel === panel
  const close = Message.AskedDialog({ panel: null })
  return h.div.class("ks-row").children(
    h.span.class("ks-label").children("dialog"),
    DialogTrigger(h, {
      props: { open, popupId: id, variant: "outline" },
      onPress: Message.AskedDialog({ panel })
    }).children("Rename note…"),
    Dialog(h, {
      key: id,
      props: {
        id,
        open,
        title: "Rename note",
        description:
          "The new name shows in the sidebar and in links to the note."
      },
      onEmit: {
        RequestedOpen: () => Message.AskedDialog({ panel }),
        RequestedClose: () => close,
        Settled: () => undefined
      },
      slots: {
        body: [
          h.p.class("ks-dialog-text").children(
            "A real form comes with the text field in Phase 1."
          )
        ],
        footer: [
          Button(h, { props: { variant: "ghost" }, onPress: close })
            .children("Cancel"),
          Button(h, { props: { tone: "accent" }, onPress: close })
            .children("Rename")
        ]
      }
    })
  )
}

export const App = Html.component({
  name: "App",
  model: Schema.Struct({
    last: Schema.String,
    dialog: Schema.NullOr(Schema.String),
    mode: Schema.Literals(["light", "dark"])
  }),
  message: Message
}).make({
  init: () => ({ last: "nothing yet", dialog: null, mode: "light" as Mode }),
  update: {
    Pressed: ($, { label }) => $.evolve({ last: () => label }),
    ToggledMode: ($) =>
      $.evolve({ mode: (m) => (m === "light" ? "dark" : "light") }),
    AskedDialog: ($, { panel }) => $.evolve({ dialog: () => panel })
  },
  // One color mode at a time, for the whole page, with the toggle on top.
  view: (h, model) =>
    ThemeScope(h, {
      props: { colorMode: model.mode, classes: { root: "ks-page" } }
    }).children(
      h.header.class("ks-bar").children(
        h.p.attr("role", "status").children(`Last pressed: ${model.last}`),
        ModeToggle(h, {
          props: { mode: model.mode },
          onToggle: Message.ToggledMode()
        })
      ),
      h.main.class("ks-panels").children(
        ...themes.map((theme) =>
          ThemeScope(h, {
            props: {
              theme,
              colorMode: model.mode,
              classes: { root: "ks-panel" }
            }
          }).children(
            h.h2(theme),
            ...Buttons(h, (label) => Message.Pressed({ label })),
            Dialogs(h, theme, model.dialog)
          )
        )
      )
    )
})
