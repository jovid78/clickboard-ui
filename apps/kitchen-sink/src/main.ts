// The kitchen sink: every component in every variant, each theme side by side
// (ThemeScope), in one color mode at a time with a toggle. Phase 0.6 pilots;
// 0.9 grows it into the theme review page.
import "@fontsource/atkinson-hyperlegible/400.css"
import "@fontsource/atkinson-hyperlegible/700.css"
import "@fontsource/bitter/400.css"
import "@fontsource/bitter/500.css"
import "@fontsource/chakra-petch/500.css"
import "@fontsource/chakra-petch/600.css"
import "@fontsource/chakra-petch/700.css"
import "@fontsource/michroma/400.css"
import "@fontsource/space-mono/400.css"
import "clickboard-ui/tokens.css"
import "clickboard-ui/themes/etherfield.css"
import "clickboard-ui/base.css"
import "./sink.css"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { App } from "./App.ts"

Layer.launch(BrowserHost.mount(App, {}, document.getElementById("app")!)).pipe(
  Effect.runFork
)
