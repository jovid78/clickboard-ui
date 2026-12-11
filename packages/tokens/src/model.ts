// Loads DTCG token files and the resolver, flattens groups into tokens, and
// checks the rules in contributing/tokens.md.
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"

export const EXTENSION = "ui.clickboard"

export type TokenType =
  | "color"
  | "dimension"
  | "duration"
  | "cubicBezier"
  | "fontFamily"
  | "fontWeight"
  | "number"
  | "shadow"
  | "keyword"

const TYPES: ReadonlySet<string> = new Set<TokenType>([
  "color",
  "dimension",
  "duration",
  "cubicBezier",
  "fontFamily",
  "fontWeight",
  "number",
  "shadow",
  "keyword"
])

/**
 * Switches: keyword tokens a theme sets to pick a style. Each is output as its
 * own CSS variable plus the variables it derives (css.ts). Only these names may
 * use the (non-DTCG) "keyword" type, and only with these values.
 */
export const SWITCHES: Readonly<Record<string, ReadonlyArray<string>>> = {
  "danger.style": ["solid", "hazard"]
}

export interface ColorValue {
  readonly colorSpace: "oklch"
  readonly components: readonly [number, number, number]
  readonly alpha?: number
}

export interface DimensionValue {
  readonly value: number
  readonly unit: "px" | "rem" | "em"
}

export interface DurationValue {
  readonly value: number
  readonly unit: "ms" | "s"
}

export interface ShadowValue {
  readonly color: string | ColorValue
  readonly offsetX: DimensionValue
  readonly offsetY: DimensionValue
  readonly blur: DimensionValue
  readonly spread: DimensionValue
  readonly inset?: boolean
}

export interface Extension {
  /** Output the referenced color at this opacity (0–1). */
  readonly alpha?: number
  /** Output `color-mix(in oklab, <$value> amount, <with>)`. */
  readonly mix?: { readonly with: string; readonly amount: number }
}

export interface Token {
  readonly name: string
  readonly type: TokenType
  readonly value: unknown
  readonly description: string | undefined
  readonly extension: Extension | undefined
  readonly file: string
}

export type TokenSet = ReadonlyMap<string, Token>

/** Which part of the system a token belongs to. Modifiers may only change their own layer. */
export type Layer = "scale" | "semantic" | "density" | "motion" | "theme"

export const SCALES = [
  "gray",
  "accent",
  "danger",
  "success",
  "warning",
  "info"
] as const

export const STEPS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "contrast"
] as const

export const layerOf = (name: string): Layer => {
  const [group, second] = name.split(".")
  if (group === "color") {
    return (SCALES as ReadonlyArray<string>).includes(second ?? "")
      ? "scale"
      : "semantic"
  }
  if (group === "size" || group === "space") return "density"
  if (name.startsWith("font.size.")) return "density"
  if (group === "motion") return "motion"
  return "theme"
}

export const isReference = (value: unknown): value is string =>
  typeof value === "string" && /^\{[^{}]+\}$/.test(value)

export const referenceName = (value: string) => value.slice(1, -1)

export class TokenError extends Error {
  override readonly name = "TokenError"
}

const isGroup = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const NAME = /^[a-z0-9][a-z0-9-]*$/

export const loadFile = (path: string, label: string): TokenSet => {
  const json = JSON.parse(readFileSync(path, "utf8")) as unknown
  const tokens = new Map<string, Token>()
  const walk = (
    node: Record<string, unknown>,
    path: ReadonlyArray<string>,
    inherited: string | undefined
  ) => {
    const type = typeof node.$type === "string" ? node.$type : inherited
    if ("$value" in node) {
      const name = path.join(".")
      if (type === undefined || !TYPES.has(type)) {
        throw new TokenError(`${label}: ${name} has no supported $type`)
      }
      const extensions = isGroup(node.$extensions)
        ? node.$extensions[EXTENSION]
        : undefined
      tokens.set(name, {
        name,
        type: type as TokenType,
        value: node.$value,
        description: typeof node.$description === "string"
          ? node.$description
          : undefined,
        extension: isGroup(extensions) ? (extensions as Extension) : undefined,
        file: label
      })
      return
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$")) continue
      if (!NAME.test(key)) {
        throw new TokenError(
          `${label}: "${
            [...path, key].join(".")
          }" isn't a valid name (lowercase, digits, -)`
        )
      }
      if (!isGroup(child)) {
        throw new TokenError(
          `${label}: ${[...path, key].join(".")} is neither a group nor a token`
        )
      }
      walk(child, [...path, key], type)
    }
  }
  if (!isGroup(json)) throw new TokenError(`${label}: not a JSON object`)
  walk(json, [], undefined)
  return tokens
}

export const merge = (...sets: ReadonlyArray<TokenSet>): TokenSet => {
  const out = new Map<string, Token>()
  for (const set of sets) for (const [k, v] of set) out.set(k, v)
  return out
}

// Resolver ------------------------------------------------------------------

export interface ThemeContext {
  readonly light: ReadonlyArray<string>
  readonly dark: ReadonlyArray<string>
  /** The theme's own "more contrast" changes, applied after the base mode's. */
  readonly contrastMore: ReadonlyArray<string>
}

export interface Resolver {
  readonly root: string
  readonly base: ReadonlyArray<string>
  readonly colorMode: { readonly dark: ReadonlyArray<string> }
  readonly contrast: { readonly more: ReadonlyArray<string> }
  readonly density: { readonly compact: ReadonlyArray<string> }
  readonly motion: { readonly reduced: ReadonlyArray<string> }
  readonly themes: ReadonlyMap<string, ThemeContext>
}

interface ResolverJson {
  readonly sets: { readonly base: ReadonlyArray<string> }
  readonly modifiers: Record<
    string,
    { readonly default: string; readonly contexts: Record<string, unknown> }
  >
}

const files = (value: unknown, where: string): ReadonlyArray<string> => {
  if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
    return value
  }
  throw new TokenError(`resolver: ${where} must be a list of files`)
}

export const loadResolver = (path: string): Resolver => {
  const json = JSON.parse(readFileSync(path, "utf8")) as ResolverJson
  const modifier = (name: string, expected: ReadonlyArray<string>) => {
    const m = json.modifiers[name]
    if (!m) throw new TokenError(`resolver: missing modifier "${name}"`)
    const keys = Object.keys(m.contexts).sort()
    if (expected.length > 0 && keys.join() !== [...expected].sort().join()) {
      throw new TokenError(
        `resolver: "${name}" contexts must be ${expected.join(", ")}`
      )
    }
    return m
  }
  const themes = new Map<string, ThemeContext>()
  const theme = modifier("theme", [])
  if (theme.default !== "default" || !("default" in theme.contexts)) {
    throw new TokenError(
      `resolver: the "theme" modifier's default must be "default"`
    )
  }
  for (const [name, value] of Object.entries(theme.contexts)) {
    if (name === "default") continue
    const context = value as Record<string, unknown>
    themes.set(name, {
      light: files(context.light, `theme.${name}.light`),
      dark: files(context.dark ?? [], `theme.${name}.dark`),
      contrastMore: files(
        context["contrast-more"] ?? [],
        `theme.${name}.contrast-more`
      )
    })
  }
  return {
    root: dirname(path),
    base: files(json.sets.base, "sets.base"),
    colorMode: {
      dark: files(
        modifier("color-mode", ["light", "dark"]).contexts.dark,
        "color-mode.dark"
      )
    },
    contrast: {
      more: files(
        modifier("contrast", ["normal", "more"]).contexts.more,
        "contrast.more"
      )
    },
    density: {
      compact: files(
        modifier("density", ["comfortable", "compact"]).contexts.compact,
        "density.compact"
      )
    },
    motion: {
      reduced: files(
        modifier("motion", ["full", "reduced"]).contexts.reduced,
        "motion.reduced"
      )
    },
    themes
  }
}

export const loadSet = (root: string, list: ReadonlyArray<string>) =>
  merge(...list.map((file) => loadFile(join(root, file), file)))

// The loaded system ----------------------------------------------------------

export interface Theme {
  readonly name: string
  readonly light: TokenSet
  readonly dark: TokenSet
  readonly contrastMore: TokenSet
}

export interface System {
  readonly base: TokenSet
  readonly dark: TokenSet
  readonly contrastMore: TokenSet
  readonly compact: TokenSet
  readonly reducedMotion: TokenSet
  readonly themes: ReadonlyArray<Theme>
}

const check = (errors: Array<string>, ok: boolean, message: string) => {
  if (!ok) errors.push(message)
}

/** Checks a modifier's override set: known names, same types, own layer only. */
const checkOverrides = (
  errors: Array<string>,
  base: TokenSet,
  set: TokenSet,
  label: string,
  allowed: ReadonlyArray<Layer>,
  ownPrefix?: string
) => {
  for (const token of set.values()) {
    if (ownPrefix && token.name.startsWith(`${ownPrefix}.`)) continue
    const original = base.get(token.name)
    if (!original) {
      errors.push(
        `${label}: ${token.name} isn't a base token${
          ownPrefix ? ` (a theme's own tokens go under "${ownPrefix}.")` : ""
        }`
      )
      continue
    }
    check(
      errors,
      original.type === token.type,
      `${label}: ${token.name} is ${token.type}, but the base token is ${original.type}`
    )
    const layer = layerOf(token.name)
    check(
      errors,
      allowed.includes(layer),
      `${label}: ${token.name} is in the ${layer} layer; ${label} may only change ${
        allowed.join(", ")
      }`
    )
  }
}

const checkReferences = (
  errors: Array<string>,
  all: TokenSet,
  label: string
) => {
  const refs = (token: Token): ReadonlyArray<string> => {
    const out: Array<string> = []
    const visit = (v: unknown) => {
      if (isReference(v)) out.push(referenceName(v))
      else if (Array.isArray(v)) v.forEach(visit)
      else if (isGroup(v)) Object.values(v).forEach(visit)
    }
    visit(token.value)
    if (token.extension?.mix) visit(token.extension.mix.with)
    return out
  }
  const visiting = new Set<string>()
  const done = new Set<string>()
  const walk = (name: string, trail: ReadonlyArray<string>) => {
    if (done.has(name)) return
    if (visiting.has(name)) {
      errors.push(`${label}: reference cycle ${[...trail, name].join(" → ")}`)
      return
    }
    const token = all.get(name)
    if (!token) return
    visiting.add(name)
    for (const ref of refs(token)) {
      const target = all.get(ref)
      if (!target) {
        errors.push(`${label}: ${name} points at ${ref}, which doesn't exist`)
        continue
      }
      if (token.type !== "shadow") {
        check(
          errors,
          target.type === token.type,
          `${label}: ${name} (${token.type}) points at ${ref} (${target.type})`
        )
      }
      walk(ref, [...trail, name])
    }
    visiting.delete(name)
    done.add(name)
  }
  for (const name of all.keys()) walk(name, [])
}

export const loadSystem = (resolverPath: string): System => {
  const resolver = loadResolver(resolverPath)
  const load = (list: ReadonlyArray<string>) => loadSet(resolver.root, list)
  const base = load(resolver.base)
  const system: System = {
    base,
    dark: load(resolver.colorMode.dark),
    contrastMore: load(resolver.contrast.more),
    compact: load(resolver.density.compact),
    reducedMotion: load(resolver.motion.reduced),
    themes: [...resolver.themes].map(([name, context]) => ({
      name,
      light: load(context.light),
      dark: load(context.dark),
      contrastMore: load(context.contrastMore)
    }))
  }
  validate(system)
  return system
}

export const validate = (system: System) => {
  const errors: Array<string> = []
  const { base } = system

  const checkKeywords = (set: TokenSet, label: string) => {
    for (const token of set.values()) {
      if (token.type !== "keyword") continue
      const allowed = SWITCHES[token.name]
      if (!allowed) {
        errors.push(
          `${label}: ${token.name} can't be a keyword (only ${
            Object.keys(SWITCHES).join(", ")
          })`
        )
      } else {
        check(
          errors,
          allowed.includes(token.value as string),
          `${label}: ${token.name} must be one of ${allowed.join(", ")}`
        )
      }
    }
  }
  checkKeywords(base, "base")
  for (const theme of system.themes) {
    checkKeywords(theme.light, `theme ${theme.name}`)
  }
  for (const name of Object.keys(SWITCHES)) {
    check(
      errors,
      base.has(name),
      `base: the switch ${name} needs a default value`
    )
  }

  for (const token of base.values()) {
    if (layerOf(token.name) === "scale") {
      const [, scale, step] = token.name.split(".")
      check(
        errors,
        (STEPS as ReadonlyArray<string>).includes(step ?? ""),
        `base: ${token.name} isn't a scale step (1–12 or contrast)`
      )
      check(
        errors,
        token.type === "color",
        `base: ${token.name} must be a color`
      )
      void scale
    }
    if (
      token.name.split(".")[0] === "color" && layerOf(token.name) === "semantic"
    ) {
      check(
        errors,
        isReference(token.value),
        `base: semantic color ${token.name} must point at a scale step, not hold a value`
      )
    }
  }
  for (const scale of SCALES) {
    for (const step of STEPS) {
      check(
        errors,
        base.has(`color.${scale}.${step}`),
        `base: color.${scale} is missing step ${step}`
      )
      check(
        errors,
        system.dark.has(`color.${scale}.${step}`),
        `color-mode dark: color.${scale} is missing step ${step}`
      )
    }
  }

  checkOverrides(errors, base, system.dark, "color-mode dark", ["scale"])
  checkOverrides(errors, base, system.contrastMore, "contrast more", [
    "semantic"
  ])
  checkOverrides(errors, base, system.compact, "density compact", ["density"])
  checkOverrides(errors, base, system.reducedMotion, "motion reduced", [
    "motion"
  ])
  checkReferences(
    errors,
    merge(
      base,
      system.dark,
      system.contrastMore,
      system.compact,
      system.reducedMotion
    ),
    "base"
  )

  for (const theme of system.themes) {
    const label = `theme ${theme.name}`
    check(
      errors,
      NAME.test(theme.name) && theme.name !== "default",
      `${label}: invalid theme name`
    )
    checkOverrides(errors, base, theme.light, label, [
      "scale",
      "semantic",
      "theme"
    ], theme.name)
    checkOverrides(errors, base, theme.dark, `${label} dark`, ["scale"])
    checkOverrides(errors, base, theme.contrastMore, `${label} contrast more`, [
      "semantic"
    ])
    const lightScales = [...theme.light.keys()].filter((n) =>
      layerOf(n) === "scale"
    ).sort()
    const darkScales = [...theme.dark.keys()].sort()
    const missing = lightScales.filter((n) => !theme.dark.has(n))
    const extra = darkScales.filter((n) => !theme.light.has(n))
    check(
      errors,
      missing.length === 0,
      `${label}: sets light values but no dark value for ${missing.join(", ")}`
    )
    check(
      errors,
      extra.length === 0,
      `${label} dark: sets ${extra.join(", ")} without a light value`
    )
    checkReferences(
      errors,
      merge(
        base,
        system.dark,
        theme.light,
        theme.dark,
        system.contrastMore,
        theme.contrastMore
      ),
      label
    )
  }

  if (errors.length > 0) {
    throw new TokenError(`Token errors:\n- ${errors.join("\n- ")}`)
  }
}
