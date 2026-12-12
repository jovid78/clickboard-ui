import type { ExtraViewFields } from "@clickboard-ui/test-utils/contract"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { describe, expect, expectTypeOf, it } from "vitest"
import { Button, type ButtonProps } from "../src/button.ts"

const Message = UiSchema.TaggedEnum({ Pressed: {} })

/** A host that counts presses, with a button made from `props`. */
const host = (props: ButtonProps) =>
  Html.component({ name: "Host", model: Schema.Number, message: Message }).make(
    {
      init: () => 0,
      update: { Pressed: ($) => $.model + 1 },
      view: (h, count) =>
        h.div(
          Button(h, { props, onPress: Message.Pressed() }).children("Save"),
          h.output.attr("role", "status").children(String(count))
        )
    }
  )

const render = (props: ButtonProps) =>
  Effect.runPromise(HtmlServer.renderToHtml(host(props), {})).then((r) =>
    r.html
  )

const scene = <A>(props: ButtonProps, f: (s: any) => A) =>
  Effect.runPromise(
    Effect.scoped(Effect.map(HtmlScene.make(host(props), {}), f))
  )

const save = HtmlLocator.role("button", { name: "Save" })
const count = HtmlLocator.role("status")

describe("Button", () => {
  it("follows the call shape", () => {
    expectTypeOf<ExtraViewFields<NonNullable<Parameters<typeof Button>[1]>>>()
      .toBeNever()
  })

  it("draws a plain button with the default variant, tone and size", async () => {
    const html = await render({})
    expect(html).toMatch(/<button class="cb-button cb-focusable"/)
    expect(html).toContain("type=\"button\"")
    expect(html).toContain("data-variant=\"solid\"")
    expect(html).toContain("data-tone=\"neutral\"")
    expect(html).toContain("data-size=\"md\"")
  })

  it("writes variant, tone and size, and adds the app's classes", async () => {
    const html = await render({
      variant: "outline",
      tone: "danger",
      size: "sm",
      classes: { root: "wide" }
    })
    expect(html).toMatch(/<button class="cb-button cb-focusable wide"/)
    expect(html).toContain("data-variant=\"outline\"")
    expect(html).toContain("data-tone=\"danger\"")
    expect(html).toContain("data-size=\"sm\"")
  })

  it("sends its press", () =>
    scene({}, (s) => {
      s.expect(count).toHaveText("0").click(save).expect(count).toHaveText("1")
    }))

  it("sends nothing while disabled", () =>
    scene({ disabled: true }, (s) => {
      // Natively disabled: the scene, like a browser, refuses to click it.
      s.expect(save).toBeDisabled().expect(count).toHaveText("0")
    }))

  it("stays focusable while disabled when asked, and still sends nothing", async () => {
    const html = await render({ disabled: true, focusableWhenDisabled: true })
    expect(html).toContain("aria-disabled=\"true\"")
    expect(html).toContain("data-disabled")
    expect(html).not.toMatch(/ disabled[ >=]/)
    await scene({ disabled: true, focusableWhenDisabled: true }, (s) => {
      s.click(save).expectIgnored().expect(count).toHaveText("0")
    })
  })

  it("submits only when its type says so", async () => {
    expect(await render({ type: "submit" })).toContain("type=\"submit\"")
  })
})
