import type {
  ExtraComponentFields,
  ExtraViewFields
} from "@clickboard-ui/test-utils/contract"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, expect, expectTypeOf, it } from "vitest"
import { Button } from "../src/button.ts"
import { Dialog, type DialogProps, DialogTrigger } from "../src/dialog.ts"

const Message = UiSchema.TaggedEnum({
  Asked: { open: Schema.Boolean, why: Schema.String },
  Saved: {}
})

type Extra = Partial<Omit<DialogProps, "open" | "title">>

/**
 * A host with a trigger and a dialog. The status shows the last request, and
 * the host stores it, so the dialog opens and closes.
 */
const host = (open: boolean, extra: Extra = {}) =>
  Html.component({
    name: "Host",
    model: Schema.Struct({ open: Schema.Boolean, last: Schema.String }),
    message: Message
  }).make({
    init: () => ({ open, last: "none" }),
    update: {
      Asked: (_, { open, why }) => ({ open, last: why }),
      Saved: ($) => $.evolve({ last: () => "saved" })
    },
    view: (h, model) =>
      h.div(
        DialogTrigger(h, {
          props: { open: model.open, popupId: "rename", variant: "outline" },
          onPress: Message.Asked({ open: true, why: "trigger" })
        }).children("Rename"),
        h.output.attr("role", "status").children(model.last),
        Dialog(h, {
          key: "rename",
          props: {
            id: "rename",
            open: model.open,
            title: "Rename note",
            ...extra
          },
          onEmit: {
            RequestedOpen: () => Message.Asked({ open: true, why: "open" }),
            RequestedClose: ({ reason }) =>
              Message.Asked({ open: false, why: reason }),
            Settled: () => undefined
          },
          slots: {
            body: [h.p("Pick a new name.")],
            footer: [
              Button(h, { props: { tone: "accent" }, onPress: Message.Saved() })
                .children("Save")
            ]
          }
        })
      )
  })

const render = (open: boolean, extra?: Extra) =>
  Effect.runPromise(HtmlServer.renderToHtml(host(open, extra), {})).then((r) =>
    r.html
  )

/** Runs the host with its children, as a browser would, minus the DOM. */
const play = (
  open: boolean,
  f: (p: HtmlPlay.HtmlPlay<any, any, any>) => Effect.Effect<unknown, unknown>
) =>
  Effect.runPromise(
    Effect.scoped(
      Effect.flatMap(HtmlPlay.make(host(open), {}), f)
    ).pipe(Effect.provide(TestHost.layer()))
  )

const status = HtmlLocator.role("status")
const trigger = HtmlLocator.role("button", { name: "Rename" })
const closeButton = HtmlLocator.role("button", { name: "Close" })

describe("Dialog", () => {
  it("follows the call shapes", () => {
    expectTypeOf<ExtraComponentFields<Parameters<typeof Dialog>[1]>>()
      .toBeNever()
    expectTypeOf<ExtraViewFields<Parameters<typeof DialogTrigger>[1]>>()
      .toBeNever()
  })

  it("draws nothing while closed, and a trigger styled as a Button", async () => {
    const html = await render(false)
    expect(html).not.toContain("cb-dialog-popup")
    expect(html).toMatch(
      /<button [^>]*class="cb-button cb-focusable cb-dialog-trigger"/
    )
    expect(html).toContain("aria-haspopup=\"dialog\"")
    expect(html).toContain("aria-expanded=\"false\"")
    expect(html).toContain("data-variant=\"outline\"")
  })

  it("draws its parts with their classes, labelled by its title and description", async () => {
    const html = await render(true, {
      description: "Names show in the sidebar."
    })
    for (
      const part of [
        "backdrop",
        "viewport",
        "popup",
        "header",
        "title",
        "description",
        "body",
        "footer"
      ]
    ) {
      expect(html).toContain(`cb-dialog-${part}`)
    }
    expect(html).toMatch(/class="cb-button cb-focusable cb-dialog-close"/)
    const title = /<h2 [^>]*id="([^"]+)"/.exec(html)?.[1]
    const description =
      /<p [^>]*class="cb-dialog-description"[^>]*id="([^"]+)"|<p [^>]*id="([^"]+)"[^>]*class="cb-dialog-description"/
        .exec(html)
    expect(title).toBeDefined()
    expect(html).toContain(`aria-labelledby="${title}"`)
    expect(description).not.toBeNull()
    expect(html).toContain(
      `aria-describedby="${description?.[1] ?? description?.[2]}"`
    )
    expect(html).toContain("aria-modal=\"true\"")
    expect(html).toContain("Pick a new name.")
  })

  it("adds the app's classes to each part, and names the close button", async () => {
    const html = await render(true, {
      closeLabel: "Schließen",
      classes: { root: "r", popup: "p", footer: "f" }
    })
    expect(html).toContain("class=\"cb-dialog r\"")
    expect(html).toContain("class=\"cb-dialog-popup p\"")
    expect(html).toContain("class=\"cb-dialog-footer f\"")
    expect(html).toContain("aria-label=\"Schließen\"")
  })

  it("leaves out the close button with hideClose", async () => {
    const html = await render(true, { hideClose: true })
    expect(html).not.toContain("cb-dialog-close")
    expect(html).toContain("cb-dialog-title")
  })

  it("asks to open from its trigger, and reports it open", () =>
    play(false, (p) =>
      Effect.gen(function*() {
        yield* p.click(trigger)
        yield* p.expect(status).toHaveText("trigger")
        yield* p.expect(HtmlLocator.role("dialog", { name: "Rename note" }))
          .toExist()
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
      })))

  it("passes the kit's close requests on, with the reason", () =>
    play(true, (p) =>
      Effect.gen(function*() {
        yield* p.click(closeButton)
        yield* p.expect(status).toHaveText("close-press")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
      })))

  it("keeps the caller's slot content working", () =>
    play(true, (p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Save" }))
        yield* p.expect(status).toHaveText("saved")
      })))
})
