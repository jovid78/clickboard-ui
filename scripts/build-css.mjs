// Compiles every stylesheet in a package's src/ into dist/, file by file, so
// each component module keeps importing its own CSS. Run from the package.
import browserslist from "browserslist"
import { browserslistToTargets, transform } from "lightningcss"
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"

const root = process.cwd()
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const targets = browserslistToTargets(browserslist(pkg.browserslist))
const files = globSync("src/**/*.css", { cwd: root })

for (const file of files) {
  const { code, map, warnings } = transform({
    filename: file,
    code: readFileSync(join(root, file)),
    minify: true,
    sourceMap: true,
    targets
  })
  for (const warning of warnings) {
    console.warn(`${file}: ${warning.message}`)
  }
  const out = join(root, file.replace(/^src/, "dist"))
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, code)
  if (map) writeFileSync(`${out}.map`, map)
}

console.log(`build-css: ${files.length} stylesheet(s) for ${pkg.name}`)
