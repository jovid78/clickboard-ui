import { describe, expectTypeOf, it } from "vitest"
import type { ExtraComponentFields, ExtraViewFields } from "../src/contract.ts"

describe("call shape checks", () => {
  it("accepts the contract's fields", () => {
    expectTypeOf<
      ExtraViewFields<
        { props: object; onPress: unknown; onFocusChange: unknown }
      >
    >().toBeNever()
    expectTypeOf<
      ExtraComponentFields<
        { key: string; props: object; onEmit: object; slots: object }
      >
    >()
      .toBeNever()
  })

  it("names the fields it doesn't allow", () => {
    expectTypeOf<
      ExtraViewFields<
        { props: object; variant: string; onEmit: object; onpress: unknown }
      >
    >()
      .toEqualTypeOf<"variant" | "onEmit" | "onpress">()
    expectTypeOf<
      ExtraComponentFields<
        { props: object; onPicked: unknown; children: unknown }
      >
    >()
      .toEqualTypeOf<"onPicked" | "children">()
  })
})
