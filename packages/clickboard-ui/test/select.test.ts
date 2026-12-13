import type { ExtraComponentFields } from "@clickboard-ui/test-utils/contract"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, expect, expectTypeOf, it } from "vitest"
import { Select, type SelectProps } from "../src/select.ts"

const Message = UiSchema.TaggedEnum({
  Asked: { open: Schema.Boolean, why: Schema.String },
  Picked: { value: Schema.String }
})

type Extra = Partial<Omit<SelectProps, "open" | "label" | "items">>

const items = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System", disabled: true }
]

/**
 * A host with a select. The status shows the last request, and the host
 * stores what the select asks for, so it opens, closes and changes.
 */
const host = (open: boolean, value: string | null, extra: Extra = {}) =>
  Html.component({
    name: "Host",
    model: Schema.Struct({
      open: Schema.Boolean,
      value: Schema.NullOr(Schema.String),
      last: Schema.String
    }),
    message: Message
  }).make({
    init: () => ({ open, value, last: "none" }),
    update: {
      Asked: ($, { open, why }) =>
        $.evolve({ open: () => open, last: () => why }),
      Picked: ($, { value }) => $.evolve({ value: () => value })
    },
    view: (h, model) =>
      h.div(
        h.output.attr("role", "status").children(model.last),
        Select(h, {
          key: "theme",
          props: {
            label: "Theme",
            open: model.open,
            value: model.value,
            items,
            ...extra
          },
          onEmit: {
            RequestedOpen: ({ reason }) =>
              Message.Asked({ open: true, why: reason }),
            RequestedClose: ({ reason }) =>
              Message.Asked({ open: false, why: reason }),
            Picked: ({ value }) => Message.Picked({ value: String(value) }),
            Settled: () => undefined
          }
        })
      )
  })

const render = (open: boolean, value: string | null, extra?: Extra) =>
  Effect.runPromise(HtmlServer.renderToHtml(host(open, value, extra), {}))
    .then((r) => r.html)

const play = (
  open: boolean,
  value: string | null,
  f: (p: HtmlPlay.HtmlPlay<any, any, any>) => Effect.Effect<unknown, unknown>
) =>
  Effect.runPromise(
    Effect.scoped(Effect.flatMap(HtmlPlay.make(host(open, value), {}), f))
      .pipe(Effect.provide(TestHost.layer()))
  )

const status = HtmlLocator.role("status")
const trigger = HtmlLocator.role("combobox", { name: "Theme" })

describe("Select", () => {
  it("follows the call shape", () => {
    expectTypeOf<ExtraComponentFields<Parameters<typeof Select>[1]>>()
      .toBeNever()
  })

  it("draws a labelled trigger that shows the selected label", async () => {
    const html = await render(false, "dark")
    expect(html).toContain("class=\"cb-select\"")
    expect(html).toContain("data-size=\"md\"")
    expect(html).toMatch(/<div [^>]*class="cb-select-label"[^>]*>Theme</)
    expect(html).toMatch(
      /<button [^>]*class="cb-select-trigger cb-focusable"[^>]*role="combobox"|<button [^>]*role="combobox"[^>]*class="cb-select-trigger cb-focusable"/
    )
    expect(html).toMatch(/class="cb-select-value"[^>]*>Dark</)
    const label =
      /<div [^>]*id="([^"]+)"[^>]*class="cb-select-label"|<div [^>]*class="cb-select-label"[^>]*id="([^"]+)"/
        .exec(html)
    const labelId = label?.[1] ?? label?.[2]
    expect(labelId).toBeDefined()
    expect(html).toContain(`aria-labelledby="${labelId}"`)
    // The popup is always drawn: a closed popover, hidden by the browser.
    expect(html).toMatch(
      /class="cb-select-positioner"[^>]*data-closed[^>]*popover="manual"/
    )
  })

  it("shows the placeholder while nothing is selected", async () => {
    const html = await render(false, null, { placeholder: "Pick one" })
    expect(html).toMatch(
      /class="cb-select-value"[^>]*data-placeholder[^>]*>Pick one</
    )
  })

  it("hides the label on screen only, with hideLabel", async () => {
    const html = await render(false, "dark", { hideLabel: true, size: "sm" })
    expect(html).toContain("data-label-hidden")
    expect(html).toContain("data-size=\"sm\"")
    expect(html).toMatch(/class="cb-select-label"[^>]*>Theme</)
  })

  it("draws the items, checks the selected one, and adds the app's classes", async () => {
    const html = await render(true, "dark", {
      classes: { root: "r", trigger: "t", item: "i" }
    })
    expect(html).toContain("class=\"cb-select r\"")
    expect(html).toContain("cb-select-trigger cb-focusable t")
    expect(html.match(/role="option"/g)?.length).toBe(3)
    expect(html.match(/class="cb-select-item-indicator"/g)?.length).toBe(1)
    expect(html).toContain("class=\"cb-select-item i\"")
  })

  it("asks to open from its trigger", () =>
    play(false, "light", (p) =>
      Effect.gen(function*() {
        yield* p.click(trigger)
        yield* p.expect(status).toHaveText("trigger-press")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(HtmlLocator.role("option", { name: "Dark" })).toExist()
      })))

  it("passes a pick on, asks to close, and the trigger shows the pick", () =>
    play(true, "light", (p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("option", { name: "Dark" }))
        yield* p.expect(status).toHaveText("item-press")
        yield* p.expect(trigger).toHaveText("Dark")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
      })))
})
