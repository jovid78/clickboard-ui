import { plugin as htmlServer } from "@effect/ui/html/HtmlServerVite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [htmlServer({ entry: "/src/entry.server.ts" })]
})
