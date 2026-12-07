// Drafts the 12-step color scales once, as a starting point for review.
// After review the JSON files are the source of truth: edit them directly and
// delete this script (planning/review-steps.md).
//
// Usage: node packages/tokens/scripts/draft-scales.ts
import { writeFileSync } from "node:fs"
import { join } from "node:path"
import {
  inGamut,
  mixOklab,
  type Oklab,
  oklabToOklch,
  oklabToSrgb,
  oklchToOklab
} from "../src/color.ts"

const root = join(import.meta.dirname, "..", "tokens")

type Step =
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "11"
  | "12"
  | "contrast"
type Scale = Record<Step, Oklab>

/** Lowers chroma until the color fits in sRGB, as CSS gamut mapping does. */
const oklch = (l: number, c: number, h: number, alpha = 1) => {
  let lo = 0
  let hi = c
  if (inGamut(oklabToSrgb(oklchToOklab({ l, c, h, alpha })))) {
    return oklchToOklab({ l, c, h, alpha })
  }
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (inGamut(oklabToSrgb(oklchToOklab({ l, c: mid, h, alpha })))) lo = mid
    else hi = mid
  }
  return oklchToOklab({ l, c: lo * 0.97, h, alpha })
}

const round = (v: number, digits: number) => Number(v.toFixed(digits))
const dtcg = (color: Oklab) => {
  const { l, c, h } = oklabToOklch(color)
  return {
    colorSpace: "oklch",
    components: [
      round(l, 4),
      Math.floor(c * 1e4) / 1e4,
      round(c < 1e-4 ? 0 : h, 2)
    ]
  }
}

const STEP_JOBS: Record<Step, string> = {
  "1": "App background",
  "2": "Subtle background",
  "3": "Component background",
  "4": "Component background, hover",
  "5": "Component background, pressed or selected",
  "6": "Subtle border and separator",
  "7": "Border",
  "8": "Strong border, focus",
  "9": "Solid background",
  "10": "Solid background, hover",
  "11": "Low-contrast text",
  "12": "High-contrast text",
  contrast: "Text on the solid background (steps 9 and 10)"
}

const scaleJson = (scales: Record<string, Scale>, description?: string) => {
  const color: Record<string, unknown> = { $type: "color" }
  for (const [name, scale] of Object.entries(scales)) {
    const group: Record<string, unknown> = {}
    for (const step of Object.keys(STEP_JOBS) as Array<Step>) {
      group[step] = { $value: dtcg(scale[step]), $description: STEP_JOBS[step] }
    }
    color[name] = group
  }
  return JSON.stringify(
    description ? { $description: description, color } : { color },
    null,
    2
  ) + "\n"
}

// Default theme --------------------------------------------------------------
// Radix-style lightness per step, in OKLCH. Step 9 is set per scale.
const LIGHT_L = [
  0.993,
  0.983,
  0.962,
  0.941,
  0.92,
  0.894,
  0.859,
  0.8,
  0,
  0,
  0.5,
  0.27
]
const DARK_L = [
  0.178,
  0.205,
  0.25,
  0.28,
  0.31,
  0.35,
  0.41,
  0.49,
  0,
  0,
  0.78,
  0.94
]
const LIGHT_C = [0.2, 0.4, 0.9, 1.4, 1.9, 2.4, 3, 3.8, 0, 0, 4, 2.4]
const DARK_C = [0.5, 0.8, 1.4, 1.9, 2.4, 2.9, 3.4, 3.9, 0, 0, 3.2, 1.2]

interface Spec {
  readonly hue: number
  /** Chroma unit for steps 1–8, 11, 12 (multiplied by the tables above). */
  readonly chroma: number
  readonly solid: readonly [l: number, c: number]
  readonly solidDark?: readonly [l: number, c: number]
  readonly contrast: Oklab
  readonly contrastDark?: Oklab
}

const scale = (spec: Spec, mode: "light" | "dark"): Scale => {
  const L = mode === "light" ? LIGHT_L : DARK_L
  const C = mode === "light" ? LIGHT_C : DARK_C
  const [sl, sc] = mode === "dark" && spec.solidDark
    ? spec.solidDark
    : spec.solid
  const out: Partial<Scale> = {}
  for (let i = 0; i < 12; i++) {
    const step = String(i + 1) as Step
    if (i === 8) out[step] = oklch(sl, sc, spec.hue)
    else if (i === 9) out[step] = oklch(sl - 0.045, sc, spec.hue)
    else out[step] = oklch(L[i]!, spec.chroma * C[i]!, spec.hue)
  }
  out.contrast = mode === "dark" && spec.contrastDark
    ? spec.contrastDark
    : spec.contrast
  return out as Scale
}

const white = oklch(1, 0, 0)
const DEFAULT: Record<string, Spec> = {
  gray: { hue: 265, chroma: 0.0022, solid: [0.64, 0.009], contrast: white },
  accent: { hue: 255, chroma: 0.026, solid: [0.55, 0.19], contrast: white },
  danger: { hue: 25, chroma: 0.026, solid: [0.56, 0.2], contrast: white },
  success: { hue: 150, chroma: 0.024, solid: [0.53, 0.13], contrast: white },
  warning: {
    hue: 75,
    chroma: 0.03,
    solid: [0.82, 0.16],
    contrast: oklch(0.27, 0.05, 60),
    contrastDark: oklch(0.27, 0.05, 60)
  },
  info: { hue: 220, chroma: 0.022, solid: [0.55, 0.12], contrast: white }
}

const defaultLight: Record<string, Scale> = {}
const defaultDark: Record<string, Scale> = {}
for (const [name, spec] of Object.entries(DEFAULT)) {
  defaultLight[name] = scale(spec, "light")
  defaultDark[name] = scale(spec, "dark")
}
// Warning's text steps lean towards brown, so step 11 reads on a light background.
defaultLight.warning!["11"] = oklch(0.5, 0.11, 60)
defaultLight.warning!["12"] = oklch(0.3, 0.06, 60)

// Etherfield -----------------------------------------------------------------
// Field Manual's colors (etherfield-ui/packages/ui/src/panda/tokens.ts).
export const FM = {
  paper: oklch(0.9585, 0.0098, 87.47),
  paperLight: oklch(0.9793, 0.0049, 87.45),
  ink: oklch(0.1898, 0.0117, 73.2),
  red: oklch(0.5386, 0.1839, 31.42),
  redDeep: oklch(0.4543, 0.1549, 31.7)
}

/** Steps 3–10 mix the solid into the background by these shares. */
const TINT = [0.025, 0.05, 0.08, 0.11, 0.155, 0.23]

const ethLight = (
  solid: Oklab,
  solidHover: Oklab,
  contrast: Oklab,
  text?: Oklab
): Scale => {
  const s: Partial<Scale> = {
    "1": mixOklab(solid, FM.paperLight, 0.015),
    "2": mixOklab(solid, FM.paper, 0.02)
  }
  TINT.forEach((share, i) => {
    s[String(i + 3) as Step] = mixOklab(solid, FM.paper, share * 1.6)
  })
  s["9"] = solid
  s["10"] = solidHover
  s["11"] = text ?? mixOklab(solid, FM.ink, 0.72)
  s["12"] = mixOklab(solid, FM.ink, 0.35)
  s.contrast = contrast
  return s as Scale
}

// Dark: a slate page (dark gray, not black, and cool rather than brown), paper text.
// Step 1 sits a little below the page.
const ETH_DARK_PAGE = oklch(0.29, 0.016, 250)
const ETH_DARK_BG = oklch(0.265, 0.016, 250)

const ethDark = (
  solid: Oklab,
  solidHover: Oklab,
  contrast: Oklab,
  text?: Oklab
): Scale => {
  const s: Partial<Scale> = {
    "1": mixOklab(solid, ETH_DARK_BG, 0.04),
    "2": mixOklab(solid, ETH_DARK_PAGE, 0.05)
  }
  TINT.forEach((share, i) => {
    s[String(i + 3) as Step] = mixOklab(
      solid,
      ETH_DARK_PAGE,
      0.07 + share * 1.5
    )
  })
  s["9"] = solid
  s["10"] = solidHover
  s["11"] = text ?? mixOklab(solid, FM.paper, 0.45)
  s["12"] = mixOklab(solid, FM.paper, 0.2)
  s.contrast = contrast
  return s as Scale
}

// Gray: paper to ink. Step 1 is Field Manual's paperLight, step 2 its paper,
// step 11 its muted text (ink 60% over paper) and step 12 its ink.
const INK_SHARE = [0.025, 0.05, 0.08, 0.11, 0.155, 0.23, 0.41, 0.45]
const ethGrayLight = (): Scale => {
  const s: Partial<Scale> = { "1": FM.paperLight, "2": FM.paper }
  INK_SHARE.forEach((share, i) => {
    s[String(i + 3) as Step] = mixOklab(FM.ink, FM.paper, share)
  })
  s["11"] = mixOklab(FM.ink, FM.paper, 0.6)
  s["12"] = FM.ink
  s.contrast = FM.paper
  return s as Scale
}

const PAPER_SHARE = [0.04, 0.07, 0.1, 0.14, 0.19, 0.27, 0.45, 0.5]
const ethGrayDark = (): Scale => {
  const s: Partial<Scale> = { "1": ETH_DARK_BG, "2": ETH_DARK_PAGE }
  PAPER_SHARE.forEach((share, i) => {
    s[String(i + 3) as Step] = mixOklab(FM.paper, ETH_DARK_PAGE, share)
  })
  s["11"] = mixOklab(FM.paper, ETH_DARK_PAGE, 0.68)
  s["12"] = FM.paper
  s.contrast = FM.ink
  return s as Scale
}

// Danger is safety yellow, drawn as industrial hazard marks with ink (decided in
// review). Error text is ink, so the solid stays bright. The danger area (step 3)
// is a pale yellow in light mode and a dimmer yellow in dark mode, always apart
// from the solid; ink text sits on it in both modes.
const Y = 95
const ethDanger = (
  steps: ReadonlyArray<readonly [l: number, c: number]>
): Scale => {
  const s: Partial<Scale> = {}
  steps.forEach(([l, c], i) => {
    s[String(i + 1) as Step] = oklch(l, c, Y)
  })
  s.contrast = FM.ink
  return s as Scale
}
const ETH_DANGER_LIGHT = ethDanger([
  [0.975, 0.03],
  [0.965, 0.05],
  [0.94, 0.09],
  [0.92, 0.11],
  [0.9, 0.13],
  [0.82, 0.12],
  [0.74, 0.12],
  [0.66, 0.12],
  [0.88, 0.17],
  [0.84, 0.17],
  [0.45, 0.09],
  [0.3, 0.06]
])
const ETH_DANGER_DARK = ethDanger([
  [0.28, 0.03],
  [0.31, 0.04],
  [0.78, 0.13],
  [0.74, 0.13],
  [0.7, 0.13],
  [0.5, 0.08],
  [0.58, 0.1],
  [0.66, 0.11],
  [0.88, 0.17],
  [0.92, 0.15],
  [0.88, 0.12],
  [0.94, 0.06]
])

const etherfieldLight: Record<string, Scale> = {
  gray: ethGrayLight(),
  accent: ethLight(FM.red, FM.redDeep, FM.paper),
  danger: ETH_DANGER_LIGHT,
  success: ethLight(oklch(0.5, 0.1, 145), oklch(0.44, 0.09, 145), FM.paper),
  warning: ethLight(
    oklch(0.74, 0.13, 75),
    oklch(0.69, 0.13, 72),
    FM.ink,
    oklch(0.47, 0.09, 65)
  ),
  info: ethLight(oklch(0.52, 0.09, 215), oklch(0.46, 0.08, 215), FM.paper)
}

const etherfieldDark: Record<string, Scale> = {
  gray: ethGrayDark(),
  // Red text on the slate page needs these lighter reds (4.5:1, also on the subtle tints).
  accent: ethDark(oklch(0.72, 0.17, 31.42), oklch(0.77, 0.15, 31.42), FM.ink),
  danger: ETH_DANGER_DARK,
  success: ethDark(oklch(0.66, 0.11, 145), oklch(0.71, 0.1, 145), FM.ink),
  warning: ethDark(oklch(0.78, 0.13, 75), oklch(0.82, 0.12, 75), FM.ink),
  info: ethDark(oklch(0.68, 0.09, 215), oklch(0.73, 0.08, 215), FM.ink)
}

const write = (file: string, content: string) => {
  writeFileSync(join(root, file), content)
  console.log(`wrote tokens/${file}`)
}

write(
  "base/color-scales.json",
  scaleJson(defaultLight, "Default theme, light. Radix-style 12-step scales.")
)
write(
  "modes/dark.json",
  scaleJson(
    defaultDark,
    "Default theme, dark. Only scale steps may change here."
  )
)
write(
  "themes/etherfield/color-scales.json",
  scaleJson(
    etherfieldLight,
    "Etherfield, light. Built from Field Manual's paper, ink and red."
  )
)
write(
  "themes/etherfield/dark.json",
  scaleJson(
    etherfieldDark,
    "Etherfield, dark. A draft for the project owner to adjust."
  )
)
