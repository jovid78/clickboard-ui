// A Phase 0.3 stand-in, not a real component: see alpha.ts.
import "./beta.css"
import type { Html } from "@effect/ui/html"

/** @internal Phase 0.3 stand-in. */
export const StandInBeta = <Msg>(h: Html.H<Msg>, label: string) =>
  h.span.class("cb-stand-in cb-stand-in-beta").children(label)
