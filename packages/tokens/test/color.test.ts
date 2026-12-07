import { describe, expect, it } from "vitest"
import {
  contrastRatio,
  fromHex,
  mixOklab,
  oklabToSrgb,
  oklchToOklab,
  srgbToOklab,
  toHex
} from "../src/color.ts"

const oklch = (l: number, c: number, h: number) =>
  oklchToOklab({ l, c, h, alpha: 1 })

describe("color", () => {
  it("converts Field Manual's colors back to the hex they came from", () => {
    // etherfield-ui/packages/ui/src/panda/tokens.ts lists each color's source hex.
    expect(toHex(oklabToSrgb(oklch(0.9585, 0.0098, 87.47)))).toBe("#f4f1ea")
    expect(toHex(oklabToSrgb(oklch(0.9793, 0.0049, 87.45)))).toBe("#f9f8f5")
    expect(toHex(oklabToSrgb(oklch(0.1898, 0.0117, 73.2)))).toBe("#17130e")
    expect(toHex(oklabToSrgb(oklch(0.5386, 0.1839, 31.42)))).toBe("#c2321d")
    expect(toHex(oklabToSrgb(oklch(0.4543, 0.1549, 31.7)))).toBe("#9a2614")
  })

  it("round-trips sRGB through OKLab", () => {
    expect(toHex(oklabToSrgb(srgbToOklab(fromHex("#3a7bd5"))))).toBe("#3a7bd5")
  })

  it("computes WCAG contrast", () => {
    expect(contrastRatio(fromHex("#000000"), fromHex("#ffffff"))).toBeCloseTo(
      21,
      5
    )
    expect(contrastRatio(fromHex("#777777"), fromHex("#ffffff"))).toBeCloseTo(
      4.48,
      2
    )
  })

  it("mixes with transparent the way color-mix() does", () => {
    const ink = oklch(0.2, 0.01, 70)
    const tint = mixOklab(ink, undefined, 0.06)
    expect(tint.alpha).toBeCloseTo(0.06)
    expect(tint.l).toBeCloseTo(ink.l)
  })

  it("mixes two opaque colors in OKLab", () => {
    const mid = mixOklab(oklch(0, 0, 0), oklch(1, 0, 0), 0.25)
    expect(mid.l).toBeCloseTo(0.75)
  })
})
