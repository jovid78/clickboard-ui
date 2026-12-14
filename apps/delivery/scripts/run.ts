// Delivery checks (Phase 0.3, on the real components since 0.6). Packs clickboard-ui the way it's published,
// installs it here, builds each app, and checks how the CSS arrives: in the
// build output, and in Chromium, Firefox and WebKit.
//
// Usage: pnpm delivery
import { bundleAsync } from "lightningcss"
import { execFileSync } from "node:child_process"
import {
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { createServer, type Server } from "node:http"
import { tmpdir } from "node:os"
import { extname, join } from "node:path"
import { gzipSync } from "node:zlib"
import { type Browser, chromium, firefox, type Page, webkit } from "playwright"
import { build, createBuilder } from "vite"

const root = join(import.meta.dirname, "..")
const repo = join(root, "../..")
const pkgDir = join(repo, "packages/clickboard-ui")
const installed = join(root, "node_modules/clickboard-ui")

let failed = 0
const expect = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${ok || !detail ? "" : `: ${detail}`}`)
  if (!ok) failed++
}
const run = (cmd: string, args: ReadonlyArray<string>, cwd: string) => {
  try {
    return execFileSync(cmd, args, {
      cwd,
      stdio: ["ignore", "pipe", "pipe"]
    }).toString()
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: Buffer; stderr?: Buffer }
    console.error(
      `${cmd} ${args.join(" ")} failed:\n${stdout ?? ""}${stderr ?? ""}`
    )
    process.exit(1)
  }
}

// 1. Build and pack the package, and install the tarball here -------------------

console.log("Building and packing clickboard-ui…")
run("pnpm", ["build"], pkgDir)
const packs = mkdtempSync(join(tmpdir(), "cb-pack-"))
run("pnpm", ["pack", "--pack-destination", packs], pkgDir)
const tarball = globSync("*.tgz", { cwd: packs })[0]!
run("tar", ["-xzf", tarball], packs)
rmSync(installed, { recursive: true, force: true })
renameSync(join(packs, "package"), installed)
rmSync(packs, { recursive: true, force: true })

const published = JSON.parse(
  readFileSync(join(installed, "package.json"), "utf8")
)
expect(
  "the packed package uses the published exports (dist/, not src/)",
  published.exports["."] === "./dist/index.js",
  JSON.stringify(published.exports["."])
)

// The agent docs ship in the package, with a page for each component.
const docPages = [
  "LLMS.md",
  "guides/styling.md",
  "components/button.md",
  "components/dialog.md",
  "components/select.md"
]
const missingDocs = docPages.filter((page) =>
  !existsSync(join(installed, "docs", page))
)
expect(
  "the packed package ships the agent docs (docs/LLMS.md, the styling guide and a page per component)",
  missingDocs.length === 0,
  `missing: ${missingDocs.join(", ")}`
)

// 2. Type-check the apps against the packed types ------------------------------

run("tsc", ["-p", "tsconfig.json"], root)
expect("the apps type-check against the packed package (typed vars)", true)

// 3. Build the apps ---------------------------------------------------------------

const quiet = { logLevel: "warn" as const }
console.log("Building the apps…")
await build({ root: join(root, "vite-app"), ...quiet })
// Effect UI's server-rendering plugin prerenders in the full app build.
await (await createBuilder({ root: join(root, "ssr-app"), ...quiet }))
  .buildApp()

// css-only: Lightning CSS bundles the app's CSS, resolving package imports
// through the package's exports, like a bundler would.
const bundleCss = async (file: string) => {
  const { code } = await bundleAsync({
    filename: join(root, "css-only/src", file),
    minify: true,
    resolver: {
      resolve: (specifier, from) =>
        specifier.startsWith(".")
          ? join(from, "..", specifier)
          : new URL(import.meta.resolve(specifier)).pathname
    }
  })
  return code.toString()
}
const allCss = await bundleCss("all.css")
const perComponentCss = await bundleCss("per-component.css")
mkdirSync(join(root, "css-only/public"), { recursive: true })
writeFileSync(join(root, "css-only/public/app.css"), allCss)
await build({ root: join(root, "css-only"), ...quiet })
writeFileSync(join(root, "css-only/dist/per-component.css"), perComponentCss)
writeFileSync(
  join(root, "css-only/dist/per-component.html"),
  readFileSync(join(root, "css-only/dist/index.html"), "utf8").replace(
    "/app.css",
    "/per-component.css"
  )
)

// 4. Check the build output ---------------------------------------------------------

const files = (dir: string, ext: string) =>
  globSync(`**/*${ext}`, { cwd: dir }).map((f) => ({
    name: f,
    text: readFileSync(join(dir, f), "utf8")
  }))
const viteDist = join(root, "vite-app/dist")
const viteJs = files(viteDist, ".js")
const viteCss = files(viteDist, ".css")
// The main page imports Button only; the lazy route imports Select.
const main = viteJs.find((f) => f.text.includes("cb-button"))
const mainCss = viteCss.find((f) => f.text.includes(".cb-button"))
const betaCss = viteCss.find((f) => f.text.includes(".cb-select-trigger"))
expect(
  "vite: importing Button leaves Select and Dialog out of the main bundle",
  !!main && !main.text.includes("cb-select") &&
    !main.text.includes("cb-dialog"),
  main?.name ?? "no main chunk"
)
expect(
  "vite: the main CSS has only the components it imports",
  !!mainCss && !mainCss.text.includes(".cb-select") &&
    !mainCss.text.includes(".cb-dialog"),
  mainCss?.name ?? "no main CSS"
)
expect(
  "vite: the lazy route's CSS is split into its own file",
  !!betaCss && betaCss !== mainCss,
  betaCss?.name ?? "no CSS for the lazy route"
)

// Layer order: whichever file loads first decides it, so every file must
// open by declaring the layers in the same order (a minifier may drop the
// tail it declares next).
const LAYERS = [
  "cb.reset",
  "cb.tokens",
  "cb.themes",
  "cb.modes",
  "cb.theme-modes",
  "cb.base",
  "cb.components",
  "cb.theme-styles"
]
const misordered = viteCss.filter((f) => {
  const first = /^@layer ([^;{]+)[;{]/.exec(f.text)?.[1]?.split(",")
  return !first || first.some((layer, i) => layer.trim() !== LAYERS[i])
})
expect(
  "vite: every stylesheet opens with the layer order",
  misordered.length === 0,
  misordered.map((f) => f.name).join(", ")
)

// vite-app aliases clickboard-ui/icon-set to its own module (vite.config.ts),
// which replaces the "close" icon. Iconoir's xmark path is the default.
const DEFAULT_CLOSE = "M6.75827 17.2426"
const APP_CLOSE = "M4 4L20 20M20 4L4 20"
expect(
  "vite: the app's icon set replaces a default icon at build time, and the default is left out",
  viteJs.some((f) => f.text.includes(APP_CLOSE)) &&
    !viteJs.some((f) => f.text.includes(DEFAULT_CLOSE))
)

const ssrHtml = readFileSync(join(root, "ssr-app/dist/index.html"), "utf8")
expect(
  "ssr: without an alias, components draw the default icons",
  ssrHtml.includes("<svg class=\"cb-icon\"") && ssrHtml.includes(DEFAULT_CLOSE)
)
const ssrCss = files(join(root, "ssr-app/dist"), ".css")
const linked = [...ssrHtml.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((
  m
) => m[1])
expect(
  "ssr: the prerendered page has the component's markup and links its CSS",
  ssrHtml.includes("cb-button") &&
    ssrCss.some((f) =>
      f.text.includes(".cb-button") &&
      linked.some((href) => href!.endsWith(f.name))
    ),
  linked.join(", ") || "no stylesheet link"
)

const cssOnly = join(root, "css-only/dist")
expect(
  "css-only: the no-css modules add no CSS to the bundle",
  files(join(cssOnly, "assets"), ".css").length === 0,
  files(join(cssOnly, "assets"), ".css").map((f) => f.name).join(", ")
)
expect(
  "css-only: per-component CSS has only the component it imports",
  perComponentCss.includes(".cb-button") &&
    !perComponentCss.includes(".cb-select") &&
    !perComponentCss.includes(".cb-dialog")
)

// 5. Check the size budget -----------------------------------------------------------

const budget = JSON.parse(readFileSync(join(root, "budget.json"), "utf8")) as {
  readonly gzipBytes: Readonly<Record<string, number>>
}
const gz = (file: string) =>
  gzipSync(readFileSync(join(installed, file))).length
const sizes: Array<[string, number, number]> = []
for (const [pattern, limit] of Object.entries(budget.gzipBytes)) {
  for (const file of globSync(pattern, { cwd: installed })) {
    sizes.push([file, gz(file), limit])
  }
}
for (const [file, size, limit] of sizes) {
  expect(
    `size: ${file} is ${size} B gzipped (budget ${limit} B)`,
    size <= limit,
    `${size - limit} B over`
  )
}

// 6. Check in browsers ---------------------------------------------------------------

const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json"
}
const serve = (dir: string) =>
  new Promise<[Server, string]>((resolve) => {
    const server = createServer((req, res) => {
      const path = decodeURIComponent(new URL(req.url!, "http://x").pathname)
      const file = join(dir, path.endsWith("/") ? `${path}index.html` : path)
      if (!file.startsWith(dir) || !existsSync(file)) {
        res.writeHead(404).end()
        return
      }
      res.writeHead(200, {
        "content-type": TYPES[extname(file)] ?? "application/octet-stream"
      })
      res.end(readFileSync(file))
    })
    server.listen(0, () => {
      const address = server.address()
      resolve([
        server,
        `http://localhost:${typeof address === "object" ? address!.port : 0}`
      ])
    })
  })

const [viteServer, viteUrl] = await serve(viteDist)
const [ssrServer, ssrUrl] = await serve(join(root, "ssr-app/dist"))
const [cssServer, cssUrl] = await serve(cssOnly)

/**
 * An element is styled: its background is the given color token and its
 * border is drawn. Button (accent): bg.accent; the Select trigger: bg.field.
 */
const styledAs = (page: Page, selector: string, token: string) =>
  page.evaluate(([selector, token]) => {
    const el = document.querySelector(selector!)
    if (!el) return "missing"
    const probe = document.createElement("span")
    probe.style.backgroundColor = `var(${token})`
    el.append(probe)
    const expected = getComputedStyle(probe).backgroundColor
    probe.remove()
    const style = getComputedStyle(el)
    return style.backgroundColor === expected &&
        style.borderTopStyle === "solid"
      ? "styled"
      : `background ${style.backgroundColor} (${token} ${expected}), border ${style.borderTopStyle}`
  }, [selector, token])
const buttonStyled = (page: Page) =>
  styledAs(page, ".cb-button", "--cb-color-bg-accent")

const canvasOf = (page: Page, attrs: Record<string, string>) =>
  page.evaluate((attrs) => {
    for (const [k, v] of Object.entries(attrs)) {
      document.documentElement.setAttribute(k, v)
    }
    const probe = document.createElement("span")
    probe.style.color = "var(--cb-color-bg-canvas)"
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    for (const k of Object.keys(attrs)) {
      document.documentElement.removeAttribute(k)
    }
    return color
  }, attrs)

const waitFor = (page: Page, selector: string) =>
  page.waitForSelector(selector, { timeout: 5000 }).then(
    () => true,
    () => false
  )

const engines: ReadonlyArray<[string, () => Promise<Browser>]> = [
  ["chromium", () => chromium.launch()],
  ["firefox", () => firefox.launch()],
  ["webkit", () => webkit.launch()]
]

for (const [engine, launch] of engines) {
  const browser = await launch()
  const errors: Array<string> = []
  const page = await browser.newPage()
  page.on("pageerror", (e) => errors.push(e.message))
  page.on(
    "console",
    (m) => m.type() === "error" && errors.push(m.text())
  )

  // vite-app
  await page.goto(viteUrl)
  await waitFor(page, ".cb-button")
  expect(
    `${engine} vite: Button is styled`,
    (await buttonStyled(page)) === "styled",
    await buttonStyled(page)
  )
  const icon = await page.evaluate(() => {
    const svg = document.querySelector(".cb-button .cb-icon")
    if (!(svg instanceof SVGSVGElement)) return "missing, or not an SVG element"
    if (!(svg.firstElementChild instanceof SVGPathElement)) {
      return "its path isn't an SVG element"
    }
    const probe = document.createElement("span")
    probe.style.width = "var(--cb-size-icon-md)"
    document.body.append(probe)
    const md = getComputedStyle(probe).width
    probe.remove()
    const style = getComputedStyle(svg)
    return style.width === md && parseFloat(style.strokeWidth) === 1.5 &&
        style.fill === "none"
      ? "drawn"
      : `width ${style.width} (md ${md}), stroke-width ${style.strokeWidth}, fill ${style.fill}`
  })
  expect(
    `${engine} vite: the icon is SVG, sized and stroked by tokens`,
    icon === "drawn",
    icon
  )
  await page.evaluate(() => window.loadBeta())
  const betaLoaded = await waitFor(page, ".cb-select-trigger")
  const select = await styledAs(
    page,
    ".cb-select-trigger",
    "--cb-color-bg-field"
  )
  expect(
    `${engine} vite: the lazy route's Select is styled`,
    betaLoaded && select === "styled",
    betaLoaded ? select : "the lazy route didn't render"
  )
  const after = await buttonStyled(page)
  expect(
    `${engine} vite: after the lazy route loads, layer order still holds`,
    betaLoaded && after === "styled",
    betaLoaded ? after : "the lazy route didn't render"
  )
  const light = await canvasOf(page, {})
  const dark = await canvasOf(page, { "data-cb-color-mode": "dark" })
  const ether = await canvasOf(page, { "data-cb-theme": "etherfield" })
  const tint = await page.evaluate(() => {
    const probe = document.createElement("span")
    probe.style.color = "var(--cb-color-bg-tint)"
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  })
  expect(
    `${engine} vite: light-dark() and themes switch the page color`,
    new Set([light, dark, ether]).size === 3,
    `${light} | ${dark} | ${ether}`
  )
  expect(
    `${engine} vite: color-mix() tokens resolve to a translucent color`,
    /rgba?\(|color\(|oklab|oklch/.test(tint) && tint !== "rgb(0, 0, 0)",
    tint
  )

  // ssr-app, with JavaScript off: styled from the first paint.
  const noJs = await browser.newPage({ javaScriptEnabled: false })
  await noJs.goto(`${ssrUrl}/`)
  expect(
    `${engine} ssr: the prerendered page is styled without JavaScript`,
    (await buttonStyled(noJs)) === "styled",
    await buttonStyled(noJs)
  )
  await noJs.close()

  // css-only, both stylesheets
  for (const html of ["index.html", "per-component.html"]) {
    await page.goto(`${cssUrl}/${html}`)
    await waitFor(page, ".cb-button")
    const result = await buttonStyled(page)
    expect(
      `${engine} css-only (${html}): the component is styled`,
      result === "styled",
      result
    )
  }

  expect(
    `${engine}: no console errors`,
    errors.length === 0,
    errors.join(" | ")
  )
  await browser.close()
}

for (const server of [viteServer, ssrServer, cssServer]) {
  server.close()
}

console.log(
  failed === 0 ? "\nAll delivery checks pass." : `\n${failed} check(s) failed.`
)
process.exit(failed === 0 ? 0 : 1)
