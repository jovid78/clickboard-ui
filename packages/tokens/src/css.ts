// Turns token sets into CSS custom properties. See contributing/tokens.md for
// the selectors, layers and why alias tokens are declared on every scope.
import { formatOklch, oklabToOklch } from "./color.ts"
import {
  type ColorValue,
  type DimensionValue,
  type DurationValue,
  isReference,
  layerOf,
  referenceName,
  type ShadowValue,
  type System,
  type Token,
  TokenError,
  type TokenSet
} from "./model.ts"
import { colorValueToOklab } from "./resolve.ts"

export const PREFIX = "cb"

export const LAYERS =
  "@layer cb.reset, cb.tokens, cb.themes, cb.modes, cb.theme-modes, cb.base, cb.components, cb.theme-styles;"

/** Elements that can change tokens for their subtree. */
export const SCOPES = "[data-cb-theme], [data-cb-color-mode], [data-cb-density]"

export const cssVar = (name: string) =>
  `--${PREFIX}-${name.replaceAll(".", "-")}`

const ref = (value: string) => `var(${cssVar(referenceName(value))})`

const number = (v: number) => String(Number(v.toFixed(4)))

const dimension = (v: DimensionValue | string) =>
  typeof v === "string" ? ref(v) : `${number(v.value)}${v.unit}`

const color = (v: ColorValue | string) => {
  if (typeof v === "string") return ref(v)
  return formatOklch(oklabToOklch(colorValueToOklab(v)))
}

const fontFamily = (v: string | ReadonlyArray<string>) => {
  const list = typeof v === "string" ? [v] : v
  const generic =
    /^(system-ui|ui-[a-z-]+|-apple-system|sans-serif|serif|monospace|cursive|fantasy|emoji|math)$/
  return list.map((f) => (generic.test(f) ? f : `"${f}"`)).join(", ")
}

const shadow = (v: ShadowValue | ReadonlyArray<ShadowValue>) => {
  const list: ReadonlyArray<ShadowValue> = Array.isArray(v)
    ? v
    : [v as ShadowValue]
  return list
    .map((s) =>
      [
        s.inset ? "inset" : undefined,
        dimension(s.offsetX),
        dimension(s.offsetY),
        dimension(s.blur),
        dimension(s.spread),
        color(s.color)
      ].filter(Boolean).join(" ")
    )
    .join(", ")
}

export const cssValue = (token: Token): string => {
  const v = token.value
  let out: string
  if (isReference(v)) {
    out = ref(v)
  } else {
    switch (token.type) {
      case "color":
        out = color(v as ColorValue)
        break
      case "dimension":
        out = dimension(v as DimensionValue)
        break
      case "duration": {
        const d = v as DurationValue
        out = `${number(d.value)}${d.unit}`
        break
      }
      case "cubicBezier": {
        const [a, b, c, d] = v as [number, number, number, number]
        out = `cubic-bezier(${[a, b, c, d].map(number).join(", ")})`
        break
      }
      case "fontFamily":
        out = fontFamily(v as string | ReadonlyArray<string>)
        break
      case "fontWeight":
      case "number":
        out = number(v as number)
        break
      case "shadow":
        out = shadow(v as ShadowValue)
        break
      case "keyword":
        out = v as string
        break
      default:
        throw new TokenError(
          `${token.name}: can't output type ${token.type as string}`
        )
    }
  }
  const ext = token.extension
  if (ext?.mix) {
    const other = isReference(ext.mix.with) ? ref(ext.mix.with) : ext.mix.with
    out = `color-mix(in oklab, ${out} ${
      number(ext.mix.amount * 100)
    }%, ${other})`
  }
  if (ext?.alpha !== undefined) {
    out = `color-mix(in oklab, ${out} ${number(ext.alpha * 100)}%, transparent)`
  }
  return out
}

export const isAlias = (css: string) => css.includes("var(")

const varOf = (name: string) => `var(${cssVar(name)})`

/**
 * The variables each switch value derives. Components use these, never the
 * switch itself, so they don't branch on a theme's style.
 */
const stripe = varOf("danger.stripe-width")

export const DERIVED: Readonly<
  Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>
> = {
  "danger.style": {
    hazard: {
      // Industrial hazard stripes: the solid danger color and its contrast color.
      "danger.stripe": `repeating-linear-gradient(-45deg, ${
        varOf("color.fg.on-danger")
      } 0 ${stripe}, ${
        varOf("color.bg.danger")
      } ${stripe} calc(2 * ${stripe}))`,
      "danger.mark-border": `${varOf("border.width.thin")} dotted ${
        varOf("color.fg.on-danger")
      }`,
      // A stripe bar at a danger control's leading edge: one stripe pair wide.
      "danger.mark-width": `calc(2 * ${stripe})`,
      // A tight band behind the label of a danger control with no edge (a
      // ghost button), in the soft danger color, with its text color.
      "danger.highlight": varOf("color.bg.danger-subtle"),
      "danger.highlight-fg": varOf("color.fg.on-danger-subtle")
    },
    solid: {
      "danger.stripe": varOf("color.bg.danger"),
      "danger.mark-border": "none",
      "danger.mark-width": "0px",
      "danger.highlight": "transparent",
      "danger.highlight-fg": varOf("color.fg.danger")
    }
  }
}

/** Every derived variable's name. */
export const DERIVED_NAMES: ReadonlyArray<string> = [
  ...new Set(
    Object.values(DERIVED).flatMap((values) =>
      Object.values(values).flatMap((vars) => Object.keys(vars))
    )
  )
]

type Declarations = ReadonlyArray<readonly [string, string]>

const block = (selector: string, decls: Declarations, indent = "  ") => {
  if (decls.length === 0) return ""
  const body = decls.map(([k, v]) => `${indent}  ${k}: ${v};`).join("\n")
  return `${indent}${selector} {\n${body}\n${indent}}\n`
}

const declarations = (
  set: TokenSet,
  darkSet?: TokenSet,
  filter: (css: string) => boolean = () => true
): Declarations =>
  [...set.values()]
    .flatMap((token): ReadonlyArray<readonly [string, string]> => {
      const light = cssValue(token)
      const dark = darkSet?.get(token.name)
      const value = dark && layerOf(token.name) === "scale"
        ? `light-dark(${light}, ${cssValue(dark)})`
        : light
      const derived = Object.entries(DERIVED[token.name]?.[light] ?? {})
      return [
        [cssVar(token.name), value],
        ...derived.map(([name, css]) => [cssVar(name), css] as const)
      ]
    })
    .filter(([, v]) => filter(v))

const literal = (css: string) => !isAlias(css)

export const header =
  "/* Generated by @clickboard-ui/tokens from packages/tokens/tokens. Do not edit. */\n"

export const tokensCss = (system: System) => {
  const { base } = system
  const overriddenByThemes = new Map<string, Token>()
  for (const theme of system.themes) {
    for (const name of theme.light.keys()) {
      const token = base.get(name)
      if (token) overriddenByThemes.set(name, token)
    }
  }
  const restore: TokenSet = overriddenByThemes
  const comfortable: TokenSet = new Map(
    [...system.compact.keys()].map((name) => [name, base.get(name)!])
  )
  const fullMotion: TokenSet = new Map(
    [...system.reducedMotion.keys()].map((name) => [name, base.get(name)!])
  )
  const descendant = (selector: string) =>
    `${selector}, ${selector} :is(${SCOPES})`

  return [
    header,
    `${LAYERS}\n\n`,
    "@layer cb.tokens {\n",
    block(":root", [
      ["color-scheme", "light dark"],
      ...declarations(base, system.dark, literal)
    ]),
    block(`:root, ${SCOPES}`, declarations(base, system.dark, isAlias)),
    block(`[data-cb-color-mode="light"]`, [["color-scheme", "light"]]),
    block(`[data-cb-color-mode="dark"]`, [["color-scheme", "dark"]]),
    block(
      `[data-cb-theme="default"]`,
      declarations(restore, system.dark, literal)
    ),
    "}\n\n",
    "@layer cb.modes {\n",
    `  @media (prefers-contrast: more) {\n`,
    block(
      descendant(`:root:not([data-cb-contrast="normal"])`),
      declarations(system.contrastMore),
      "    "
    ),
    "  }\n",
    block(
      descendant(`:root[data-cb-contrast="more"]`),
      declarations(system.contrastMore)
    ),
    block(`[data-cb-density="comfortable"]`, declarations(comfortable)),
    block(`[data-cb-density="compact"]`, declarations(system.compact)),
    `  @media (prefers-reduced-motion: reduce) {\n`,
    block(
      `:root:not([data-cb-motion="full"])`,
      declarations(system.reducedMotion),
      "    "
    ),
    "  }\n",
    block(
      `:root[data-cb-motion="reduced"]`,
      declarations(system.reducedMotion)
    ),
    block(`:root[data-cb-motion="full"]`, declarations(fullMotion)),
    "}\n"
  ].join("")
}

export const themeCss = (system: System, name: string) => {
  const theme = system.themes.find((t) => t.name === name)
  if (!theme) throw new TokenError(`Unknown theme ${name}`)
  const selector = `[data-cb-theme="${name}"]`
  // The theme's own mode changes: on the themed element, whether it's the
  // page root or nested, and on the scopes inside it that don't set a theme.
  const themed = (root: string, indent: string) =>
    [
      `${root}${selector}`,
      `${root} ${selector}`,
      `${root}${selector} :is(${SCOPES}):not([data-cb-theme])`,
      `${root} ${selector} :is(${SCOPES}):not([data-cb-theme])`
    ].join(`,\n${indent}`)
  const contrastMore = theme.contrastMore.size === 0 ? [] : [
    "\n@layer cb.theme-modes {\n",
    `  @media (prefers-contrast: more) {\n`,
    block(
      themed(`:root:not([data-cb-contrast="normal"])`, "    "),
      declarations(theme.contrastMore),
      "    "
    ),
    "  }\n",
    block(
      themed(`:root[data-cb-contrast="more"]`, "  "),
      declarations(theme.contrastMore)
    ),
    "}\n"
  ]
  return [
    header,
    `${LAYERS}\n\n`,
    "@layer cb.themes {\n",
    block(selector, declarations(theme.light, theme.dark)),
    block(
      `${selector} :is([data-cb-color-mode], [data-cb-density]):not([data-cb-theme])`,
      declarations(theme.light, theme.dark, isAlias)
    ),
    "}\n",
    ...contrastMore
  ].join("")
}
