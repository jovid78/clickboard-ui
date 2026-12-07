// OKLCH / OKLab / sRGB conversions, CSS color-mix() in oklab, compositing
// and WCAG 2 contrast. Used to resolve token values and check contrast.

export interface Oklch {
  readonly l: number
  readonly c: number
  readonly h: number
  readonly alpha: number
}

export interface Oklab {
  readonly l: number
  readonly a: number
  readonly b: number
  readonly alpha: number
}

export interface Rgb {
  readonly r: number
  readonly g: number
  readonly b: number
  readonly alpha: number
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

export const oklchToOklab = (color: Oklch): Oklab => ({
  l: color.l,
  a: color.c * Math.cos(toRadians(color.h)),
  b: color.c * Math.sin(toRadians(color.h)),
  alpha: color.alpha
})

export const oklabToOklch = (color: Oklab): Oklch => {
  const c = Math.hypot(color.a, color.b)
  const h = c < 1e-7 ? 0 : (Math.atan2(color.b, color.a) * 180) / Math.PI
  return { l: color.l, c, h: (h + 360) % 360, alpha: color.alpha }
}

const linearToGamma = (v: number) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055

const gammaToLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)

/** Gamma-encoded sRGB, unclipped (values outside 0–1 are out of gamut). */
export const oklabToSrgb = (color: Oklab): Rgb => {
  const l_ = color.l + 0.3963377774 * color.a + 0.2158037573 * color.b
  const m_ = color.l - 0.1055613458 * color.a - 0.0638541728 * color.b
  const s_ = color.l - 0.0894841775 * color.a - 1.291485548 * color.b
  const l = l_ ** 3
  const m = m_ ** 3
  const s = s_ ** 3
  return {
    r: linearToGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: linearToGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: linearToGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    alpha: color.alpha
  }
}

export const srgbToOklab = (color: Rgb): Oklab => {
  const r = gammaToLinear(color.r)
  const g = gammaToLinear(color.g)
  const b = gammaToLinear(color.b)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    alpha: color.alpha
  }
}

const EPSILON = 1e-4

export const inGamut = (color: Rgb) =>
  [color.r, color.g, color.b].every((v) => v >= -EPSILON && v <= 1 + EPSILON)

const clip = (v: number) => Math.min(1, Math.max(0, v))

export const clipRgb = (color: Rgb): Rgb => ({
  r: clip(color.r),
  g: clip(color.g),
  b: clip(color.b),
  alpha: clip(color.alpha)
})

export const toHex = (color: Rgb) => {
  const { r, g, b, alpha } = clipRgb(color)
  const hex = (v: number) => Math.round(v * 255).toString(16).padStart(2, "0")
  return `#${hex(r)}${hex(g)}${hex(b)}${alpha < 1 ? hex(alpha) : ""}`
}

export const fromHex = (hex: string): Rgb => {
  const value = hex.replace("#", "")
  const channel = (i: number) => parseInt(value.slice(i, i + 2), 16) / 255
  return {
    r: channel(0),
    g: channel(2),
    b: channel(4),
    alpha: value.length === 8 ? channel(6) : 1
  }
}

/**
 * CSS `color-mix(in oklab, a <amount>, b)`, with premultiplied alpha as the
 * spec says. `amount` is a's share, 0–1. Pass `undefined` for `transparent`.
 */
export const mixOklab = (
  a: Oklab,
  b: Oklab | undefined,
  amount: number
): Oklab => {
  const other = b ?? { l: 0, a: 0, b: 0, alpha: 0 }
  const alpha = a.alpha * amount + other.alpha * (1 - amount)
  if (alpha === 0) return { l: 0, a: 0, b: 0, alpha: 0 }
  const channel = (x: number, y: number) =>
    (x * a.alpha * amount + y * other.alpha * (1 - amount)) / alpha
  // `transparent` has no channels of its own, so it only contributes alpha.
  if (b === undefined) return { ...a, alpha }
  return {
    l: channel(a.l, other.l),
    a: channel(a.a, other.a),
    b: channel(a.b, other.b),
    alpha
  }
}

/** Paints a translucent color over an opaque one, as browsers do (in sRGB). */
export const composite = (top: Rgb, bottom: Rgb): Rgb => {
  const t = clipRgb(top)
  const u = clipRgb(bottom)
  const over = (x: number, y: number) => x * t.alpha + y * (1 - t.alpha)
  return { r: over(t.r, u.r), g: over(t.g, u.g), b: over(t.b, u.b), alpha: 1 }
}

export const luminance = (color: Rgb) => {
  const { r, g, b } = clipRgb(color)
  return (
    0.2126 * gammaToLinear(r) +
    0.7152 * gammaToLinear(g) +
    0.0722 * gammaToLinear(b)
  )
}

export const contrastRatio = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number
  ]
  return (hi + 0.05) / (lo + 0.05)
}

/** Distance in OKLab (ΔEok). Under 0.002 is invisible. */
export const deltaE = (a: Oklab, b: Oklab) =>
  Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b)

export const formatOklch = (color: Oklch) => {
  const round = (v: number, digits: number) => Number(v.toFixed(digits))
  const alpha = color.alpha < 1 ? ` / ${round(color.alpha, 3)}` : ""
  return `oklch(${round(color.l * 100, 2)}% ${round(color.c, 4)} ${
    round(color.h, 2)
  }${alpha})`
}
