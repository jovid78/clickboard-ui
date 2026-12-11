// Compiles every stylesheet in a package's src/ into dist/, file by file, so
// each component module keeps importing its own CSS. Run from the package.
import browserslist from "browserslist"
import { browserslistToTargets, Features, transform } from "lightningcss"
import {
  copyFileSync,
  globSync,
  mkdirSync,
  readFileSync,
  writeFileSync
} from "node:fs"
import { dirname, join } from "node:path"

const root = process.cwd()
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const targets = browserslistToTargets(browserslist(pkg.browserslist))
const files = globSync("src/**/*.css", { cwd: root })

// Every stylesheet declares the whole layer order first, so the order holds
// whatever order the files load in (planning/STYLING.md).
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
const layerOrder = (css) => {
  const order = []
  for (const match of css.matchAll(/@layer\s+([a-z.,\- ]+?)\s*[;{]/g)) {
    for (const name of match[1].split(",").map((n) => n.trim())) {
      if (!order.includes(name)) order.push(name)
    }
  }
  return order
}
const failures = []

for (const file of files) {
  const { code, map, warnings } = transform({
    filename: file,
    code: readFileSync(join(root, file)),
    minify: true,
    sourceMap: true,
    targets,
    // Color syntax is never rewritten: colors may use features that are
    // Baseline Newly available (packages/clickboard-ui/BROWSERS.md).
    exclude: Features.Colors
  })
  for (const warning of warnings) {
    console.warn(`${file}: ${warning.message}`)
  }
  const order = layerOrder(code.toString())
  if (order.join() !== LAYERS.join()) {
    failures.push(
      `${file}: layer order is ${order.join(", ") || "missing"}; expected ${
        LAYERS.join(", ")
      }`
    )
  }
  const out = join(root, file.replace(/^src/, "dist"))
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, code)
  if (map) writeFileSync(`${out}.map`, map)
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure)
  process.exit(1)
}

// JSON (the token manifest) is copied as is.
const json = globSync("src/**/*.json", { cwd: root })
for (const file of json) {
  const out = join(root, file.replace(/^src/, "dist"))
  mkdirSync(dirname(out), { recursive: true })
  copyFileSync(join(root, file), out)
}

console.log(
  `build-css: ${files.length} stylesheet(s), ${json.length} JSON file(s) for ${pkg.name}`
)
