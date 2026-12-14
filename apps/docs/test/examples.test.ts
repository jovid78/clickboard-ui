// Every docs example renders, and each page's usage example works: the code
// agents copy from the docs is code that runs.
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, expect, it } from "vitest"
import { Example as ButtonUsage } from "../content/components/button/usage.ts"
import { Example as DialogUsage } from "../content/components/dialog/usage.ts"
import { Example as SelectUsage } from "../content/components/select/usage.ts"

const examples = import.meta.glob<{ readonly Example: any }>(
  "../content/components/*/*.ts",
  { eager: true }
)

const play = (
  component: any,
  f: (p: HtmlPlay.HtmlPlay<any, any, any>) => Effect.Effect<unknown, unknown>
) =>
  Effect.runPromise(
    // The examples need nothing beyond the test host; `any` hides that.
    Effect.scoped(Effect.flatMap(HtmlPlay.make(component, {}), f))
      .pipe(Effect.provide(TestHost.layer())) as Effect.Effect<unknown, unknown>
  )

describe("docs examples", () => {
  it.each(Object.keys(examples))("%s renders", async (path) => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(examples[path]!.Example, {})
    )
    expect(html).toMatch(/<(div|p|button)/)
  })

  it("button: a press sends the message", () =>
    play(ButtonUsage, (p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Save" }))
        yield* p.expect(HtmlLocator.role("status")).toHaveText("Saved 1 times.")
      })))

  it("dialog: the trigger opens it and Cancel closes it", () =>
    play(DialogUsage, (p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("button", { name: "Share…" })
        yield* p.click(trigger)
        yield* p.expect(HtmlLocator.role("dialog", { name: "Share this note" }))
          .toExist()
        yield* p.click(HtmlLocator.role("button", { name: "Cancel" }))
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
      })))

  it("select: a pick shows in the trigger", () =>
    play(SelectUsage, (p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("combobox", { name: "Theme" })
        yield* p.click(trigger)
        yield* p.click(HtmlLocator.role("option", { name: "Dark" }))
        yield* p.expect(trigger).toHaveText("Dark")
      })))
})
