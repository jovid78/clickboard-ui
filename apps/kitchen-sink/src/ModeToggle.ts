// The light/dark toggle every demo page shows (AGENTS.md: demo pages show one
// color mode at a time). A Button with aria-pressed, until the library has its
// own Toggle; the page owns the mode.
import { Button } from "clickboard-ui/button"
import type { ButtonElement } from "effect/ui/kit"

export type Mode = "light" | "dark"

export const ModeToggle = <Msg>(
  h: { readonly button: ButtonElement<Msg> },
  options: { readonly props: { readonly mode: Mode }; readonly onToggle: Msg }
): ButtonElement<Msg> => {
  const dark = options.props.mode === "dark"
  return Button(h, {
    props: { variant: dark ? "soft" : "outline", size: "sm" },
    onPress: options.onToggle
  })
    .attr("aria-pressed", dark ? "true" : "false")
    .children(dark ? "Dark mode: on" : "Dark mode: off")
}
