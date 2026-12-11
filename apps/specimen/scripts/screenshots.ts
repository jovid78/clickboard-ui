// Builds the specimen, opens it in Chromium, checks that tokens resolve as
// expected in a real browser, and takes a screenshot of every combination.
//
// Usage: pnpm specimen:screenshots
// Output: apps/specimen/screenshots/ (open index.html there)
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { chromium, type Page } from "playwright"
import { build, preview } from "vite"

const root = join(import.meta.dirname, "..")
const out = join(root, "screenshots")
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

await build({ root, logLevel: "warn" })
const server = await preview({
  root,
  preview: { port: 4179, strictPort: true },
  logLevel: "warn"
})
const base = "http://localhost:4179/"

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1
})
const page = await context.newPage()
const errors: Array<string> = []
page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
page.on("pageerror", (e) => errors.push(e.message))

const open = async (params: Record<string, string>, p: Page = page) => {
  await p.goto(`${base}?${new URLSearchParams(params)}`)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(150)
}

// Browser checks -----------------------------------------------------------------

/** Paints a token on a probe element and reads back the computed value. */
const computed = (
  p: Page,
  selector: string,
  cssVar: string,
  property = "background-color"
) =>
  p.evaluate(([selector, cssVar, property]) => {
    const host = document.querySelector(selector!)!
    const probe = document.createElement("span")
    probe.style.setProperty(property!, `var(${cssVar})`)
    host.append(probe)
    const value = getComputedStyle(probe).getPropertyValue(property!)
    probe.remove()
    return value
  }, [selector, cssVar, property])

/** Normalizes any CSS color to rounded sRGB channels, using a canvas. */
const srgb = (p: Page, color: string) =>
  p.evaluate((color) => {
    const ctx = document.createElement("canvas").getContext("2d")!
    ctx.fillStyle = "#000"
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",")
  }, color)

const results: Array<{ name: string; pass: boolean; detail: string }> = []
const expect = (name: string, pass: boolean, detail: string) =>
  results.push({ name, pass, detail })

await open({ theme: "etherfield", mode: "light" })
expect(
  "etherfield light: bg.canvas is Field Manual paper (#f4f1ea)",
  (await srgb(page, await computed(page, "main", "--cb-color-bg-canvas"))) ===
    "244,241,234,255",
  await computed(page, "main", "--cb-color-bg-canvas")
)
expect(
  "etherfield light: fg.default is Field Manual ink (#17130e)",
  (await srgb(
    page,
    await computed(page, "main", "--cb-color-fg-default", "color")
  )) === "23,19,14,255",
  await computed(page, "main", "--cb-color-fg-default", "color")
)
expect(
  "etherfield light: accent is Field Manual red (#c2321d)",
  (await srgb(page, await computed(page, "main", "--cb-color-bg-accent"))) ===
    "194,50,29,255",
  await computed(page, "main", "--cb-color-bg-accent")
)
expect(
  "etherfield: body font is Atkinson Hyperlegible",
  (await page.evaluate(() => getComputedStyle(document.body).fontFamily))
    .startsWith("\"Atkinson Hyperlegible\""),
  await page.evaluate(() => getComputedStyle(document.body).fontFamily)
)

await open({ view: "compare" })
const paneCanvas = async (i: number) =>
  srgb(
    page,
    await computed(page, `.sp-pane:nth-child(${i})`, "--cb-color-bg-canvas")
  )
const panes = await Promise.all([1, 2, 3, 4].map(paneCanvas))
expect(
  "compare: the four nested panes all have different page colors",
  new Set(panes).size === 4,
  panes.join(" | ")
)
expect(
  "compare: the etherfield light pane is paper",
  panes[2] === "244,241,234,255",
  panes[2]!
)

// Nested panes: default light and dark, then etherfield light and dark.
const dangerStyle = async (i: number) => {
  const pane = `.sp-pane:nth-child(${i})`
  const stripe = await computed(
    page,
    pane,
    "--cb-danger-stripe",
    "background-image"
  )
  const edge = await page.evaluate((selector) => {
    const probe = document.createElement("span")
    probe.style.setProperty("border", "var(--cb-danger-mark-border)")
    document.querySelector(selector)!.append(probe)
    const style = getComputedStyle(probe).borderTopStyle
    probe.remove()
    return style
  }, pane)
  return `${
    stripe.startsWith("repeating-linear-gradient") ? "stripes" : stripe
  } ${edge}`
}
const dangerStyles = await Promise.all([1, 2, 3, 4].map(dangerStyle))
expect(
  "danger switch: solid in the default panes, hazard in the etherfield panes",
  dangerStyles.join() === "none none,none none,stripes dotted,stripes dotted",
  dangerStyles.join(" | ")
)

// More contrast: the default theme's error text goes to danger 12, and
// etherfield's own contrast file keeps it on its strongest text (gray 12).
await open({ view: "compare", contrast: "more" })
const dangerText = async (i: number) => {
  const pane = `.sp-pane:nth-child(${i})`
  const danger = await srgb(
    page,
    await computed(page, pane, "--cb-color-fg-danger", "color")
  )
  const text = await srgb(
    page,
    await computed(page, pane, "--cb-color-fg-default", "color")
  )
  const step12 = await srgb(
    page,
    await computed(page, pane, "--cb-color-danger-12", "color")
  )
  return danger === text ? "text" : danger === step12 ? "danger-12" : danger
}
const dangerTexts = await Promise.all([1, 2, 3, 4].map(dangerText))
expect(
  "more contrast: error text is danger 12 in the default panes, and ink or paper in the etherfield panes",
  dangerTexts.join() === "danger-12,danger-12,text,text",
  dangerTexts.join(" | ")
)

await open({ theme: "default", mode: "light" })
const muted = await srgb(
  page,
  await computed(page, "main", "--cb-color-fg-muted", "color")
)
await open({ theme: "default", mode: "light", contrast: "more" })
const mutedMore = await srgb(
  page,
  await computed(page, "main", "--cb-color-fg-muted", "color")
)
const strong = await srgb(
  page,
  await computed(page, "main", "--cb-color-fg-default", "color")
)
expect(
  "contrast more: fg.muted becomes as strong as fg.default",
  muted !== mutedMore && mutedMore === strong,
  `${muted} → ${mutedMore}`
)

const height = (p: Page) =>
  p.evaluate(() =>
    getComputedStyle(
      document.querySelector(".sp-control-row:nth-of-type(2) .sp-control")!
    ).blockSize
  )
await open({ density: "comfortable" })
const comfortable = await height(page)
await open({ density: "compact" })
const compact = await height(page)
expect(
  "density compact: the md control is 28px instead of 36px",
  comfortable === "36px" && compact === "28px",
  `${comfortable} → ${compact}`
)

const seconds = (value: string) =>
  value.endsWith("ms") ? parseFloat(value) / 1000 : parseFloat(value)
const normalDuration = (p: Page) =>
  p.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue(
      "--cb-motion-duration-normal"
    ).trim()
  )

await open({ motion: "reduced" })
expect(
  "motion reduced: durations are 0",
  seconds(await normalDuration(page)) === 0,
  await normalDuration(page)
)
const reducedPage = await context.newPage()
await reducedPage.emulateMedia({ reducedMotion: "reduce" })
await open({}, reducedPage)
expect(
  "system reduced motion: durations are 0",
  seconds(await normalDuration(reducedPage)) === 0,
  await normalDuration(reducedPage)
)
await open({}, page)
expect(
  "full motion: durations are not 0",
  seconds(await normalDuration(page)) > 0,
  await normalDuration(page)
)
await reducedPage.close()

await open({})
expect(
  "relative color syntax works on a token that holds light-dark()",
  await page.evaluate(() =>
    CSS.supports("color", "oklch(from light-dark(red, blue) l c h)")
  ),
  "CSS.supports"
)

const darkPage = await context.newPage()
await darkPage.emulateMedia({ colorScheme: "dark" })
await open({}, darkPage)
const systemDark = await srgb(
  darkPage,
  await computed(darkPage, "main", "--cb-color-bg-canvas")
)
await open({ mode: "light" }, darkPage)
const forcedLight = await srgb(
  darkPage,
  await computed(darkPage, "main", "--cb-color-bg-canvas")
)
expect(
  "color mode follows the system, and data-cb-color-mode overrides it",
  systemDark !== forcedLight,
  `${systemDark} vs ${forcedLight}`
)
await darkPage.close()

expect("no console errors", errors.length === 0, errors.join("; ") || "none")

// Screenshots --------------------------------------------------------------------

const shots: Array<{ file: string; label: string }> = []
const shoot = async (
  file: string,
  label: string,
  params: Record<string, string>,
  fullPage = true,
  p: Page = page
) => {
  await open(params, p)
  await p.screenshot({ path: join(out, file), fullPage })
  shots.push({ file, label })
}

for (const theme of ["default", "etherfield"]) {
  for (const mode of ["light", "dark"]) {
    for (const contrast of ["normal", "more"]) {
      for (const density of ["comfortable", "compact"]) {
        const file = `${theme}-${mode}-${contrast}-${density}.png`
        await shoot(
          file,
          `${theme} · ${mode} · contrast ${contrast} · ${density}`,
          { theme, mode, contrast, density }
        )
      }
    }
  }
}
await shoot("compare.png", "Compare: both themes, light and dark", {
  view: "compare"
})
await shoot("compare-contrast-more.png", "Compare, contrast more", {
  view: "compare",
  contrast: "more"
})

for (const theme of ["default", "etherfield"]) {
  for (const mode of ["light", "dark"]) {
    await open({ theme, mode })
    await page.locator("#focus").scrollIntoViewIfNeeded()
    await page.locator("#focus .sp-button").focus()
    await page.keyboard.press("Tab")
    await page.keyboard.press("Shift+Tab")
    await page.waitForTimeout(200)
    const file = `focus-${theme}-${mode}.png`
    await page.locator("#focus").screenshot({ path: join(out, file) })
    shots.push({ file, label: `Focus: ${theme} · ${mode}` })
  }
}

const forced = await context.newPage()
await forced.emulateMedia({ forcedColors: "active" })
for (const theme of ["default", "etherfield"]) {
  await open({ theme }, forced)
  await forced.locator("#focus .sp-button").focus()
  await forced.keyboard.press("Tab")
  await forced.keyboard.press("Shift+Tab")
  await forced.waitForTimeout(200)
  const file = `forced-colors-${theme}.png`
  await forced.screenshot({ path: join(out, file), fullPage: false })
  shots.push({
    file,
    label: `Forced colors (emulated): ${theme}, button focused`
  })
}

writeFileSync(
  join(out, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>Specimen screenshots</title>
<style>body{font:14px system-ui;margin:24px}figure{margin:0 0 32px}img{max-width:100%;border:1px solid #ccc}</style>
<h1>Specimen screenshots</h1>
<h2>Browser checks</h2><ul>${
    results.map((r) =>
      `<li>${r.pass ? "✓" : "✗"} ${r.name} <code>${r.detail}</code></li>`
    ).join("")
  }</ul>
${
    shots.map((s) =>
      `<figure><figcaption>${s.label}</figcaption><a href="${s.file}"><img loading="lazy" src="${s.file}" alt="${s.label}"></a></figure>`
    ).join("\n")
  }\n`
)

await browser.close()
server.httpServer.close()

for (const r of results) {
  console.log(
    `${r.pass ? "✓" : "✗"} ${r.name}${r.pass ? "" : ` (${r.detail})`}`
  )
}
console.log(
  `\n${shots.length} screenshots in apps/specimen/screenshots/ (open index.html)`
)
if (results.some((r) => !r.pass)) process.exit(1)
