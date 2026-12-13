// Field Manual, the styling etherfield must match in light mode. Values come
// from etherfield-ui/packages/ui/src/panda/{tokens,semanticTokens}.ts.

/** Field Manual's base colors. */
export const FIELD_MANUAL_COLORS = {
  paper: "oklch(95.85% 0.0098 87.47)",
  paperLight: "oklch(97.93% 0.0049 87.45)",
  ink: "oklch(18.98% 0.0117 73.2)",
  red: "oklch(53.86% 0.1839 31.42)",
  redDeep: "oklch(45.43% 0.1549 31.7)",
  cyan: "oklch(72% 0.11 210)",
  magenta: "oklch(72% 0.11 340)"
} as const

type Base = keyof typeof FIELD_MANUAL_COLORS

/** A Field Manual color: a base color, or `color-mix(in oklab, a share%, b | transparent)`. */
export type Expression =
  | { readonly base: Base }
  | {
    readonly mix: Base
    readonly share: number
    readonly with: Base | "transparent"
  }

export interface Parity {
  /** Field Manual's token name. */
  readonly fieldManual: string
  readonly expression: Expression
  /** The etherfield token that must match it in light mode. */
  readonly token: string
}

const base = (b: Base): Expression => ({ base: b })
const mix = (m: Base, share: number, w: Base | "transparent"): Expression => ({
  mix: m,
  share,
  with: w
})

export const PARITY: ReadonlyArray<Parity> = [
  {
    fieldManual: "bg.canvas",
    expression: base("paper"),
    token: "color.bg.canvas"
  },
  {
    fieldManual: "bg.field",
    expression: base("paperLight"),
    token: "color.bg.field"
  },
  {
    fieldManual: "bg.inverse",
    expression: base("ink"),
    token: "color.bg.inverse"
  },
  {
    fieldManual: "bg.accent",
    expression: base("red"),
    token: "color.bg.accent"
  },
  {
    fieldManual: "bg.accentPressed",
    expression: base("redDeep"),
    token: "color.bg.accent-hover"
  },
  {
    fieldManual: "bg.tint",
    expression: mix("ink", 0.06, "transparent"),
    token: "color.bg.tint"
  },
  {
    fieldManual: "bg.tintHover",
    expression: mix("ink", 0.1, "transparent"),
    token: "color.bg.tint-hover"
  },
  {
    fieldManual: "bg.inverseHover",
    expression: mix("ink", 0.85, "paper"),
    token: "color.bg.inverse-hover"
  },
  {
    fieldManual: "fg.default",
    expression: base("ink"),
    token: "color.fg.default"
  },
  {
    fieldManual: "fg.muted",
    expression: mix("ink", 0.6, "paper"),
    token: "color.fg.muted"
  },
  {
    fieldManual: "fg.inverse",
    expression: base("paper"),
    token: "color.fg.inverse"
  },
  {
    fieldManual: "fg.accent",
    expression: base("red"),
    token: "color.fg.accent"
  },
  {
    fieldManual: "border.default",
    expression: base("ink"),
    token: "color.border.default"
  },
  {
    fieldManual: "border.subtle",
    expression: mix("ink", 0.2, "transparent"),
    token: "color.border.subtle"
  },
  {
    fieldManual: "focus.ring",
    expression: base("red"),
    token: "color.focus.color"
  },
  {
    fieldManual: "focus.glow",
    expression: mix("red", 0.35, "transparent"),
    token: "color.focus.glow"
  },
  {
    fieldManual: "decor.ghostCyan",
    expression: base("cyan"),
    token: "etherfield.color.ghost-cyan"
  },
  {
    fieldManual: "decor.ghostMagenta",
    expression: base("magenta"),
    token: "etherfield.color.ghost-magenta"
  },
  {
    fieldManual: "shadows.popup (color)",
    expression: mix("ink", 0.18, "transparent"),
    token: "color.shadow"
  },
  {
    fieldManual: "shadows.focusGlow (color)",
    expression: mix("red", 0.55, "transparent"),
    token: "color.focus.shadow"
  }
]

/** Deliberate differences from Field Manual. */
export const DIFFERENCES: ReadonlyArray<
  { readonly fieldManual: string; readonly why: string }
> = [
  {
    fieldManual: "fg.error, border.error (red)",
    why:
      "Errors are safety yellow hazard marks with ink text (color.danger.*, danger.style), not red, so they never compete with the accent."
  },
  {
    fieldManual: "shadows.popup (hard 3px offset)",
    why:
      "Popups and dialogs keep the default theme's soft shadow (shadow.popup); only the shadow's color follows Field Manual."
  }
]

export const expressionCss = (e: Expression) =>
  "base" in e
    ? FIELD_MANUAL_COLORS[e.base]
    : `color-mix(in oklab, ${FIELD_MANUAL_COLORS[e.mix]} ${
      Number((e.share * 100).toFixed(4))
    }%, ${
      e.with === "transparent" ? "transparent" : FIELD_MANUAL_COLORS[e.with]
    })`
