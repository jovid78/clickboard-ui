import { Schema } from "effect"
import { describe, expect, expectTypeOf, it } from "vitest"
import { Classes, defaults, Size, Tone, Variant } from "../src/props.ts"

describe("shared props", () => {
  it("has the contract's values", () => {
    expect(Variant.literals).toEqual(["solid", "soft", "outline", "ghost"])
    expect(Tone.literals).toEqual(["neutral", "accent", "danger"])
    expect(Size.literals).toEqual(["sm", "md", "lg"])
    expectTypeOf<Variant>().toEqualTypeOf<
      "solid" | "soft" | "outline" | "ghost"
    >()
    expectTypeOf<Tone>().toEqualTypeOf<"neutral" | "accent" | "danger">()
    expectTypeOf<Size>().toEqualTypeOf<"sm" | "md" | "lg">()
  })

  it("defaults to solid, neutral, md", () => {
    expect(defaults).toEqual({ variant: "solid", tone: "neutral", size: "md" })
  })

  it("keys classes by part, with root always there", () => {
    const DialogClasses = Classes(["popup", "title"])
    type DialogClasses = typeof DialogClasses.Type
    expectTypeOf<DialogClasses>().toEqualTypeOf<
      {
        readonly root?: string
        readonly popup?: string
        readonly title?: string
      }
    >()
    const decode = Schema.decodeUnknownSync(DialogClasses)
    expect(decode({ root: "wide", popup: "narrow" })).toEqual({
      root: "wide",
      popup: "narrow"
    })
    expect(decode({})).toEqual({})
    expect(() => decode({ popup: 1 })).toThrow()
  })
})
