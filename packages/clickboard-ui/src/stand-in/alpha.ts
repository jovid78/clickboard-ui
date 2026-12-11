// A Phase 0.3 stand-in, not a real component: it lets the delivery checks
// (apps/delivery) prove tree-shaking, per-route CSS and layer order before
// Phase 0.6 has components. Delete it when Button, Dialog and Select land.
import "./alpha.css"
import type { Html } from "@effect/ui/html"

/** @internal Phase 0.3 stand-in. */
export const StandInAlpha = <Msg>(h: Html.H<Msg>, label: string) =>
  h.span.class("cb-stand-in cb-stand-in-alpha").children(label)
