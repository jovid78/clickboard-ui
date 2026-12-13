import type { ThemeName } from "clickboard-ui"
import { Button } from "clickboard-ui/button"
import { Dialog, DialogTrigger } from "clickboard-ui/dialog"
import { Icon } from "clickboard-ui/icon"
import { check, close } from "clickboard-ui/icon-set"
import type { Size, Tone, Variant } from "clickboard-ui/props"
import { Select, type SelectProps } from "clickboard-ui/select"
import { ThemeScope } from "clickboard-ui/theme-scope"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SelectValue } from "effect/ui/kit"
import { type Mode, ModeToggle } from "./ModeToggle.ts"

const Message = UiSchema.TaggedEnum({
  Pressed: { label: Schema.String },
  ToggledMode: {},
  // Which panel's dialog is open, or null.
  AskedDialog: { panel: Schema.NullOr(Schema.String) },
  // Which select is open (panel and name), or null; and a select's new value.
  AskedSelect: { select: Schema.NullOr(Schema.String) },
  PickedSelect: { select: Schema.String, value: SelectValue }
})

type Message = typeof Message.Type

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

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "kiwi", label: "Kiwi" },
  { value: "lemon", label: "Lemon" },
  { value: "mango", label: "Mango" },
  { value: "nectarine", label: "Nectarine" },
  { value: "orange", label: "Orange" },
  { value: "papaya", label: "Papaya" },
  { value: "quince", label: "Quince" },
  { value: "raspberry", label: "Raspberry" }
]

const sorts = [
  { value: "edited", label: "Last edited" },
  { value: "created", label: "Created" },
  { value: "title", label: "Title" }
]

/** One select, keyed by panel and name, its state in the App's model. */
const SelectOf = (
  h: Html.H<Message>,
  panel: string,
  name: string,
  state: {
    readonly open: string | null
    readonly picks: Readonly<Record<string, SelectValue>>
  },
  props: Omit<SelectProps, "open" | "value">
) => {
  const select = `${panel}-${name}`
  return Select(h, {
    key: select,
    props: {
      ...props,
      open: state.open === select,
      value: state.picks[select] ?? null
    },
    onEmit: {
      RequestedOpen: () => Message.AskedSelect({ select }),
      RequestedClose: () => Message.AskedSelect({ select: null }),
      Picked: ({ value }) => Message.PickedSelect({ select, value }),
      Settled: () => undefined
    }
  })
}

const Selects = (
  h: Html.H<Message>,
  panel: string,
  state: {
    readonly open: string | null
    readonly picks: Readonly<Record<string, SelectValue>>
  }
) => [
  h.div.class("ks-row", "ks-fields").children(
    h.span.class("ks-label").children("select"),
    SelectOf(h, panel, "fruit", state, {
      label: "Fruit",
      placeholder: "Pick a fruit",
      items: fruits
    }),
    SelectOf(h, panel, "multiple", state, {
      label: "Fruits (several)",
      placeholder: "Pick some",
      items: fruits,
      multiple: true
    }),
    SelectOf(h, panel, "disabled", state, {
      label: "Disabled",
      items: sorts,
      disabled: true
    })
  ),
  h.div.class("ks-row", "ks-fields").children(
    h.span.class("ks-label").children("sizes"),
    ...sizes.map((size) =>
      SelectOf(h, panel, `size-${size}`, state, {
        label: `Size ${size}`,
        items: sorts,
        size
      })
    )
  ),
  h.div.class("ks-row").children(
    h.span.class("ks-label").children("hideLabel"),
    SelectOf(h, panel, "sort", state, {
      label: "Sort notes by",
      hideLabel: true,
      items: sorts,
      size: "sm"
    }),
    Button(h, { props: { size: "sm", variant: "outline" } }).children("Filter")
  )
]

export const App = Html.component({
  name: "App",
  model: Schema.Struct({
    last: Schema.String,
    dialog: Schema.NullOr(Schema.String),
    mode: Schema.Literals(["light", "dark"]),
    select: Schema.NullOr(Schema.String),
    picks: Schema.Record(Schema.String, SelectValue)
  }),
  message: Message
}).make({
  init: () => ({
    last: "nothing yet",
    dialog: null,
    mode: "light" as Mode,
    select: null,
    picks: Object.fromEntries(
      themes.flatMap((t) => [
        [`${t}-disabled`, "edited"],
        [`${t}-sort`, "edited"],
        ...sizes.map((s) => [`${t}-size-${s}`, "title"])
      ])
    )
  }),
  update: {
    Pressed: ($, { label }) => $.evolve({ last: () => label }),
    ToggledMode: ($) =>
      $.evolve({ mode: (m) => (m === "light" ? "dark" : "light") }),
    AskedDialog: ($, { panel }) => $.evolve({ dialog: () => panel }),
    AskedSelect: ($, { select }) => $.evolve({ select: () => select }),
    PickedSelect: ($, { select, value }) =>
      $.evolve({
        picks: (picks) => ({ ...picks, [select]: value }),
        last: () =>
          `${select}: ${Array.isArray(value) ? value.join(", ") : value}`
      })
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
            Dialogs(h, theme, model.dialog),
            ...Selects(h, theme, { open: model.select, picks: model.picks })
          )
        )
      )
    )
})
