// A Phase 0.3 stand-in, not a real component: it lets the delivery checks
// (apps/delivery) prove tree-shaking, per-route CSS and layer order before
// Phase 0.6 has components. Delete it when Button, Dialog and Select land.
import "./alpha.css"
import { close } from "clickboard-ui/icon-set"
import type { Html } from "effect/ui/html"
import { Icon } from "../icon.ts"

/** @internal Phase 0.3 stand-in. */
export const StandInAlpha = <Msg>(h: Html.H<Msg>, label: string) =>
  // Draws an icon by meaning, so the delivery checks can prove an app's icon
  // set replaces it at build time.
  h.span.class("cb-stand-in cb-stand-in-alpha").children(
    Icon(h, { props: { icon: close } }),
    label
  )
