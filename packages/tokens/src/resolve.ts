// Resolves a token set for one combination of modifiers, and evaluates
// colors to concrete values (for the manifest and the contrast report).
import {
  formatOklch,
  mixOklab,
  type Oklab,
  oklabToOklch,
  oklabToSrgb,
  oklchToOklab,
  toHex
} from "./color.ts"
import {
  type ColorValue,
  isReference,
  merge,
  referenceName,
  type System,
  type Token,
  TokenError,
  type TokenSet
} from "./model.ts"

export interface Context {
  readonly theme: string
  readonly mode: "light" | "dark"
  readonly contrast: "normal" | "more"
  readonly density: "comfortable" | "compact"
  readonly motion: "full" | "reduced"
}

export const DEFAULT_CONTEXT: Context = {
  theme: "default",
  mode: "light",
  contrast: "normal",
  density: "comfortable",
  motion: "full"
}

export const contextLabel = (context: Context) =>
  [
    context.theme,
    context.mode,
    context.contrast === "more" ? "contrast-more" : undefined,
    context.density === "compact" ? "compact" : undefined,
    context.motion === "reduced" ? "reduced-motion" : undefined
  ].filter(Boolean).join(" / ")

export const resolveSet = (system: System, context: Context): TokenSet => {
  const theme = system.themes.find((t) => t.name === context.theme)
  if (context.theme !== "default" && !theme) {
    throw new TokenError(`Unknown theme ${context.theme}`)
  }
  const dark = context.mode === "dark"
  const empty: TokenSet = new Map()
  return merge(
    system.base,
    dark ? system.dark : empty,
    theme?.light ?? empty,
    dark ? theme?.dark ?? empty : empty,
    context.contrast === "more" ? system.contrastMore : empty,
    context.contrast === "more" ? theme?.contrastMore ?? empty : empty,
    context.density === "compact" ? system.compact : empty,
    context.motion === "reduced" ? system.reducedMotion : empty
  )
}

export const colorValueToOklab = (value: ColorValue): Oklab => {
  if (value.colorSpace !== "oklch") {
    throw new TokenError(
      `Only oklch colors are supported, got ${value.colorSpace}`
    )
  }
  const [l, c, h] = value.components
  return oklchToOklab({ l, c, h, alpha: value.alpha ?? 1 })
}

const lookup = (set: TokenSet, name: string): Token => {
  const token = set.get(name)
  if (!token) throw new TokenError(`Unknown token ${name}`)
  return token
}

export const evaluateColor = (set: TokenSet, name: string): Oklab => {
  const token = lookup(set, name)
  const raw = (value: unknown): Oklab =>
    isReference(value)
      ? evaluateColor(set, referenceName(value))
      : colorValueToOklab(value as ColorValue)
  let color = raw(token.value)
  const ext = token.extension
  if (ext?.mix) color = mixOklab(color, raw(ext.mix.with), ext.mix.amount)
  if (ext?.alpha !== undefined) color = mixOklab(color, undefined, ext.alpha)
  return color
}

export interface ResolvedColor {
  readonly oklch: string
  readonly hex: string
}

export const describeColor = (color: Oklab): ResolvedColor => ({
  oklch: formatOklch(oklabToOklch(color)),
  hex: toHex(oklabToSrgb(color))
})
