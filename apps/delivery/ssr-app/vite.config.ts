import { plugin as htmlServer } from "effect/ui/html/HtmlServerVite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [htmlServer({ entry: "/src/entry.server.ts" })],
  // clickboard-ui's modules import their CSS, which Node can't load, so the
  // server build bundles it, and effect with it, so both share one copy.
  ssr: { noExternal: ["effect", "clickboard-ui"] }
})
