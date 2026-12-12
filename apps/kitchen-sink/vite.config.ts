import { defineConfig } from "vite"

export default defineConfig({
  server: { port: 4180, strictPort: true },
  preview: { port: 4181, strictPort: true }
})
