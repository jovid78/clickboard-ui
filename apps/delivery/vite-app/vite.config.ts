import { defineConfig } from "vite"

export default defineConfig({
  resolve: {
    // The app's own icon set: components that draw icons import
    // clickboard-ui/icon-set, and get this module instead.
    alias: [{ find: /^clickboard-ui\/icon-set$/, replacement: "/src/icons.ts" }]
  }
})
