import { configDefaults, defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    passWithNoTests: true,
    exclude: [...configDefaults.exclude, "**/dist/**", "**/build/**"],
    projects: ["packages/*", "apps/docs"]
  }
})
