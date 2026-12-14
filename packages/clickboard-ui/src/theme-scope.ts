// ThemeScope: gives a subtree its own theme, color mode or density
// (contributing/api-guide.md, section 7). It writes the data-cb-* attributes
// the generated theme and mode CSS selects, and draws nothing of its own.
// Contrast and motion follow the user's system setting, or a data-cb-*
// attribute on <html>: they apply to the whole page, so they're not here.
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { themes } from "./generated/vars.ts"
import { Classes } from "./props.ts"

export const ThemeScopeProps = Schema.Struct({
  /** A theme clickboard-ui ships. Unset: the surrounding theme. */
  theme: Schema.optionalKey(Schema.Literals(themes)),
  /** Unset: the surrounding color mode, or the system's. */
  colorMode: Schema.optionalKey(Schema.Literals(["light", "dark"])),
  /** Unset: the surrounding density. */
  density: Schema.optionalKey(Schema.Literals(["comfortable", "compact"])),
  classes: Schema.optionalKey(Classes([]))
})
export type ThemeScopeProps = typeof ThemeScopeProps.Type

/**
 * A `div` whose children get their own theme, color mode or density.
 *
 * ```ts
 * ThemeScope(h, { props: { theme: "etherfield", colorMode: "dark" } }).children(Hero(h))
 * ```
 *
 * It sets only what it's given, and paints no background: add a class for that.
 * Most apps set the theme once, on `<html>`, and don't need this: see
 * docs/guides/styling.md in this package.
 */
export const ThemeScope = <Msg>(
  h: Html.H<Msg>,
  options: { readonly props: ThemeScopeProps }
) => {
  const { classes, colorMode, density, theme } = options.props
  return h.div.class("cb-theme-scope", classes?.root).attrs({
    "data-cb-theme": theme,
    "data-cb-color-mode": colorMode,
    "data-cb-density": density
  })
}
