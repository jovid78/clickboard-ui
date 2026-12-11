import type { ExtraViewFields } from "@clickboard-ui/test-utils/contract"
import * as iconSet from "clickboard-ui/icon-set"
import { Effect, Schema } from "effect"
import { Html, HtmlServer } from "effect/ui/html"
import { describe, expect, expectTypeOf, it } from "vitest"
import { Icon, IconData, type IconProps, type IconSet } from "../src/icon.ts"
import * as defaults from "../src/icons/defaults.ts"

const render = (props: IconProps) =>
  Effect.runPromise(
    HtmlServer.renderToHtml(
      Html.component({
        name: "Host",
        model: Schema.Null,
        message: Schema.Never
      }).make({
        init: () => null,
        update: ($) => $.model,
        view: (h) => Icon(h, { props })
      }),
      {}
    )
  ).then((rendered) => rendered.html)

describe("Icon", () => {
  it("follows the call shape", () => {
    expectTypeOf<ExtraViewFields<Parameters<typeof Icon>[1]>>().toBeNever()
  })

  it("is decorative by default", async () => {
    const html = await render({ icon: defaults.check })
    expect(html).toContain("<svg class=\"cb-icon\"")
    expect(html).toContain("viewBox=\"0 0 24 24\"")
    expect(html).toContain("data-size=\"md\"")
    expect(html).toContain("data-kind=\"stroke\"")
    expect(html).toContain("aria-hidden=\"true\"")
    expect(html).not.toContain("role=")
    expect(html).toContain("<path d=\"M5 13L9 17L19 7\"></path>")
  })

  it("is an image when it has a label", async () => {
    const html = await render({
      icon: defaults.close,
      label: "Close",
      size: "lg",
      classes: { root: "mine" }
    })
    expect(html).toContain("<svg class=\"cb-icon mine\"")
    expect(html).toContain("role=\"img\"")
    expect(html).toContain("aria-label=\"Close\"")
    expect(html).toContain("data-size=\"lg\"")
    expect(html).not.toContain("aria-hidden")
  })

  it("draws filled icons and other view boxes", async () => {
    const html = await render({
      icon: {
        viewBox: "0 0 16 16",
        kind: "fill",
        nodes: [["circle", { cx: "8", cy: "8", r: "4" }]]
      }
    })
    expect(html).toContain("viewBox=\"0 0 16 16\"")
    expect(html).toContain("data-kind=\"fill\"")
    expect(html).toContain("<circle cx=\"8\" cy=\"8\" r=\"4\"></circle>")
  })
})

describe("the default icon set", () => {
  it("has every meaning, as valid icon data", () => {
    expectTypeOf(defaults).toExtend<IconSet>()
    const decode = Schema.decodeUnknownSync(IconData)
    for (const icon of Object.values(defaults)) {
      expect(decode(icon)).toEqual(icon)
    }
  })

  it("is what clickboard-ui/icon-set gives without an alias", () => {
    expect(iconSet.close).toBe(defaults.close)
  })
})
