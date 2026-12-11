import "clickboard-ui/tokens.css"
import "clickboard-ui/base.css"
import "clickboard-ui/themes/etherfield.css"
import { BrowserHost } from "@effect/ui/html"
import { type TokenName, vars } from "clickboard-ui"
import { Effect, Layer } from "effect"
import { App } from "./App.ts"

// The generated types in an app: typed var() references for inline styles.
const canvas: TokenName = "color.bg.canvas"
document.body.dataset.canvasToken = canvas
document.body.style.setProperty("background", vars.color.bg.canvas)
document.body.style.setProperty("color", vars.color.fg.default)

Layer.launch(BrowserHost.mount(App, {}, document.getElementById("app")!))
  .pipe(Effect.runFork)

declare global {
  interface Window {
    loadBeta: () => Promise<void>
  }
}
window.loadBeta = async () => {
  const { mountBeta } = await import("./Beta.ts")
  mountBeta(document.getElementById("beta")!)
}
