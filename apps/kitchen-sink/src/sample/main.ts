// A sample app page: the pilots used the way an app would use them, to judge
// them in context rather than in a grid. Add ?theme=etherfield to the URL for
// another theme; the page's toggle switches light and dark.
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
import "./sample.css"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Notes } from "./Notes.ts"

const theme = new URLSearchParams(location.search).get("theme")
if (theme !== null) document.documentElement.dataset.cbTheme = theme

Layer.launch(BrowserHost.mount(Notes, {}, document.getElementById("app")!))
  .pipe(
    Effect.runFork
  )
