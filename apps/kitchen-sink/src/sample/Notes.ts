import { Button } from "clickboard-ui/button"
import { Dialog, DialogTrigger } from "clickboard-ui/dialog"
import { Icon } from "clickboard-ui/icon"
import { close } from "clickboard-ui/icon-set"
import { ThemeScope } from "clickboard-ui/theme-scope"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type Mode, ModeToggle } from "../ModeToggle.ts"

const Note = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  text: Schema.String
})

const Message = UiSchema.TaggedEnum({
  Selected: { id: Schema.String },
  // The dialog that's open: rename, delete, or none.
  Asked: { dialog: Schema.NullOr(Schema.Literals(["rename", "delete"])) },
  Deleted: {},
  ToggledMode: {}
})

const notes = [
  {
    id: "1",
    title: "Groceries",
    text: "Oat milk, lemons, rye bread, coffee beans."
  },
  {
    id: "2",
    title: "Trip to Lisbon",
    text: "Book the tram tour. Pastéis de Belém before 10."
  },
  {
    id: "3",
    title: "Reading list",
    text: "The Dispossessed. A Pattern Language. Middlemarch."
  }
]

export const Notes = Html.component({
  name: "Notes",
  model: Schema.Struct({
    notes: Schema.Array(Note),
    selected: Schema.String,
    dialog: Schema.NullOr(Schema.Literals(["rename", "delete"])),
    mode: Schema.Literals(["light", "dark"])
  }),
  message: Message
}).make({
  init: () => ({ notes, selected: "1", dialog: null, mode: "light" as Mode }),
  update: {
    Selected: ($, { id }) => $.evolve({ selected: () => id }),
    Asked: ($, { dialog }) => $.evolve({ dialog: () => dialog }),
    Deleted: ($) => {
      const rest = $.model.notes.filter((n) => n.id !== $.model.selected)
      return {
        ...$.model,
        notes: rest,
        selected: rest[0]?.id ?? "",
        dialog: null
      }
    },
    ToggledMode: ($) =>
      $.evolve({ mode: (m) => (m === "light" ? "dark" : "light") })
  },
  view: (h, model) => {
    const note = model.notes.find((n) => n.id === model.selected)
    const dismiss = Message.Asked({ dialog: null })
    const onEmit = (dialog: "rename" | "delete") => ({
      RequestedOpen: () => Message.Asked({ dialog }),
      RequestedClose: () => dismiss,
      Settled: () => undefined
    })
    // One color mode at a time, with the toggle in the sidebar.
    return ThemeScope(h, {
      props: { colorMode: model.mode, classes: { root: "sample" } }
    }).children(
      h.nav.class("sample-list").attr("aria-label", "Notes").children(
        h.h1.class("sample-brand").children("Notes"),
        ...model.notes.map((n) =>
          Button(h, {
            props: { variant: n.id === model.selected ? "soft" : "ghost" },
            onPress: Message.Selected({ id: n.id })
          })
            .attr("aria-current", n.id === model.selected ? "true" : undefined)
            .class("sample-item")
            .children(n.title)
        ),
        h.div.class("sample-mode").children(
          ModeToggle(h, {
            props: { mode: model.mode },
            onToggle: Message.ToggledMode()
          })
        )
      ),
      h.main.class("sample-main").children(
        note === undefined
          ? h.p.class("sample-empty").children("No notes left.")
          : h.article.children(
            h.header.class("sample-toolbar").children(
              h.h2.class("sample-title").children(note.title),
              DialogTrigger(h, {
                props: {
                  open: model.dialog === "rename",
                  popupId: "rename",
                  variant: "outline"
                },
                onPress: Message.Asked({ dialog: "rename" })
              }).children("Rename…"),
              DialogTrigger(h, {
                props: {
                  open: model.dialog === "delete",
                  popupId: "delete",
                  variant: "ghost",
                  tone: "danger"
                },
                onPress: Message.Asked({ dialog: "delete" })
              }).children(Icon(h, { props: { icon: close } }), "Delete")
            ),
            h.p.class("sample-text").children(note.text)
          ),
        Dialog(h, {
          key: "rename",
          props: {
            id: "rename",
            open: model.dialog === "rename",
            title: "Rename note",
            description:
              "The new name shows in the list and in links to the note."
          },
          onEmit: onEmit("rename"),
          slots: {
            body: [
              h.p.class("sample-text").children(
                `Current name: ${note?.title ?? ""}`
              )
            ],
            footer: [
              Button(h, { props: { variant: "ghost" }, onPress: dismiss })
                .children("Cancel"),
              Button(h, { props: { tone: "accent" }, onPress: dismiss })
                .children("Rename")
            ]
          }
        }),
        Dialog(h, {
          key: "delete",
          props: {
            id: "delete",
            open: model.dialog === "delete",
            title: `Delete “${note?.title ?? ""}”?`,
            description: "This can't be undone.",
            hideClose: true
          },
          onEmit: onEmit("delete"),
          slots: {
            footer: [
              Button(h, { props: { variant: "ghost" }, onPress: dismiss })
                .children("Keep it"),
              Button(h, {
                props: { tone: "danger" },
                onPress: Message.Deleted()
              }).children("Delete")
            ]
          }
        })
      )
    )
  }
})
