import type { ExtraViewFields } from "@clickboard-ui/test-utils/contract"
import { Effect, Schema } from "effect"
import { Html, HtmlServer } from "effect/ui/html"
import { describe, expect, expectTypeOf, it } from "vitest"
import { ThemeScope, ThemeScopeProps } from "../src/theme-scope.ts"

const render = (props: ThemeScopeProps) =>
  Effect.runPromise(
    HtmlServer.renderToHtml(
      Html.component({
        name: "Host",
        model: Schema.Null,
        message: Schema.Never
      }).make({
        init: () => null,
        update: ($) => $.model,
        view: (h) => ThemeScope(h, { props }).children("Inside")
      }),
      {}
    )
  ).then((rendered) => rendered.html)

describe("ThemeScope", () => {
  it("follows the call shape", () => {
    expectTypeOf<ExtraViewFields<Parameters<typeof ThemeScope>[1]>>()
      .toBeNever()
  })

  it("writes the attributes it's given, and the app's classes", async () => {
    const html = await render({
      theme: "etherfield",
      colorMode: "dark",
      classes: { root: "hero" }
    })
    expect(html).toContain("<div class=\"cb-theme-scope hero\"")
    expect(html).toContain("data-cb-theme=\"etherfield\"")
    expect(html).toContain("data-cb-color-mode=\"dark\"")
    expect(html).not.toContain("data-cb-density")
    expect(html).toContain(">Inside</div>")
  })

  it("sets nothing it isn't given", async () => {
    const html = await render({})
    expect(html).toMatch(/<div class="cb-theme-scope"[^>]*>Inside<\/div>/)
    expect(html).not.toContain("data-cb-")
  })

  it("takes only shipped themes", () => {
    const decode = Schema.decodeUnknownSync(ThemeScopeProps)
    expect(decode({ theme: "etherfield" })).toEqual({ theme: "etherfield" })
    expect(() => decode({ theme: "neon" })).toThrow()
    expectTypeOf<ThemeScopeProps["theme"]>().toEqualTypeOf<
      "default" | "etherfield" | undefined
    >()
  })
})
