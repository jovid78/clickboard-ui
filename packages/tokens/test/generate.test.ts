import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { checkContrast } from "../src/contrast.ts"
import {
  checkGamut,
  checkParity,
  generate,
  REPO_ROOT,
  RESOLVER
} from "../src/generate.ts"
import { loadSystem } from "../src/model.ts"

const system = loadSystem(RESOLVER)
const files = generate(system)
const file = (suffix: string) =>
  [...files].find(([path]) => path.endsWith(suffix))![1]

describe("generated files", () => {
  it("are up to date (run pnpm tokens)", () => {
    for (const [path, content] of files) {
      const full = join(REPO_ROOT, path)
      expect(existsSync(full), path).toBe(true)
      expect(readFileSync(full, "utf8"), path).toBe(content)
    }
  })

  it("declare the cascade layer order first", () => {
    expect(file("tokens.css")).toContain(
      "@layer cb.reset, cb.tokens, cb.themes, cb.modes, cb.theme-modes, cb.base, cb.components, cb.theme-styles;"
    )
  })

  it("write scale steps as light-dark() pairs", () => {
    expect(file("tokens.css")).toMatch(
      /--cb-color-gray-11: light-dark\(oklch\([^)]+\), oklch\([^)]+\)\);/
    )
  })

  it("re-declare alias tokens on every scope, so nested themes and modes resolve", () => {
    expect(file("tokens.css")).toMatch(
      /:root, \[data-cb-theme\], \[data-cb-color-mode\], \[data-cb-density\] \{\n\s+--cb-color-bg-canvas: var\(--cb-color-gray-1\);/
    )
  })

  it("write relative colors with color-mix()", () => {
    expect(file("tokens.css")).toContain(
      "--cb-color-bg-tint: color-mix(in oklab, var(--cb-color-gray-12) 6%, transparent);"
    )
  })

  it("scope each theme to its attribute", () => {
    expect(file("themes/etherfield.css")).toContain(
      "[data-cb-theme=\"etherfield\"] {"
    )
    expect(file("themes/etherfield.css")).toContain(
      "--cb-font-family-body: \"Atkinson Hyperlegible\", system-ui, sans-serif;"
    )
  })

  it("derive the danger variables from the theme's switch", () => {
    expect(file("tokens.css")).toContain("--cb-danger-style: solid;")
    expect(file("tokens.css")).toContain(
      "--cb-danger-stripe: var(--cb-color-bg-danger);"
    )
    expect(file("tokens.css")).toContain("--cb-danger-mark-border: none;")
    expect(file("tokens.css")).toContain("--cb-danger-highlight: transparent;")
    expect(file("tokens.css")).toContain(
      "--cb-danger-highlight-fg: var(--cb-color-fg-danger);"
    )
    expect(file("themes/etherfield.css")).toContain(
      "--cb-danger-style: hazard;"
    )
    expect(file("themes/etherfield.css")).toContain(
      "--cb-danger-stripe: repeating-linear-gradient(-45deg, var(--cb-color-fg-on-danger) 0 var(--cb-danger-stripe-width), var(--cb-color-bg-danger) var(--cb-danger-stripe-width) calc(2 * var(--cb-danger-stripe-width)));"
    )
    expect(file("themes/etherfield.css")).toContain(
      "--cb-danger-mark-border: var(--cb-border-width-thin) dotted var(--cb-color-fg-on-danger);"
    )
    expect(file("themes/etherfield.css")).toContain(
      "--cb-danger-highlight: var(--cb-color-bg-danger-subtle);"
    )
    expect(file("vars.ts")).toContain("| \"danger.stripe\"")
  })

  it("apply a theme's own contrast changes after the base mode's", () => {
    expect(file("tokens.css")).toContain(
      "--cb-color-fg-danger: var(--cb-color-danger-12);"
    )
    const theme = file("themes/etherfield.css")
    const layer = theme.slice(theme.indexOf("@layer cb.theme-modes {"))
    expect(layer).toContain(
      ":root[data-cb-contrast=\"more\"] [data-cb-theme=\"etherfield\"]"
    )
    expect(layer).toContain("--cb-color-fg-danger: var(--cb-color-gray-12);")
  })

  it("export typed var() references", () => {
    expect(file("vars.ts")).toContain(
      "\"canvas\": \"var(--cb-color-bg-canvas)\""
    )
    expect(file("vars.ts")).toContain("| \"color.fg.muted\"")
  })
})

describe("checks", () => {
  it("every contrast pair passes in every theme and mode", () => {
    const failures = checkContrast(system).filter((r) => !r.pass)
    expect(failures.map((f) => `${f.fg} on ${f.bg}: ${f.ratio.toFixed(2)}`))
      .toEqual([])
  })

  it("etherfield matches Field Manual in light mode", () => {
    const failures = checkParity(system).filter((p) => !p.pass)
    expect(
      failures.map((f) =>
        `${f.fieldManual} → ${f.token}: ΔE ${f.distance.toFixed(4)}`
      )
    ).toEqual([])
  })

  it("every color is inside sRGB", () => {
    expect(checkGamut(system)).toEqual([])
  })
})
