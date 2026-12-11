// The other ways apps can load clickboard-ui (planning/STYLING.md, "Loading
// only what's used"), built from dist/ after tsc and build-css:
// - dist/styles.css: tokens, base styles and every component, in one file.
//   Themes stay separate (themes/<name>.css).
// - dist/no-css/: every module without its stylesheet imports, for apps that
//   load CSS themselves (styles.css or css/<component>.css).
// Run from the package.
import { transform } from "lightningcss"
import {
  globSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { dirname, join } from "node:path"

const dist = join(process.cwd(), "dist")
const read = (file) => readFileSync(join(dist, file), "utf8")

// styles.css: tokens first, then base, then components in name order.
const components = globSync("**/*.css", {
  cwd: dist,
  exclude: ["generated/**", "base.css", "styles.css", "no-css/**"]
}).sort()
const parts = ["generated/tokens.css", "base.css", ...components]
const { code } = transform({
  filename: "styles.css",
  code: Buffer.from(parts.map(read).join("\n")),
  minify: true
})
writeFileSync(join(dist, "styles.css"), code)

// no-css/: the same modules, minus `import "./x.css"` lines.
const CSS_IMPORT = /^import\s+["'][^"']+\.css["'];?\n/gm
rmSync(join(dist, "no-css"), { recursive: true, force: true })
const modules = globSync("**/*.{js,d.ts}", {
  cwd: dist,
  exclude: ["no-css/**"]
})
for (const file of modules) {
  const out = join(dist, "no-css", file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(
    out,
    read(file).replace(CSS_IMPORT, "").replace(
      /^\/\/# sourceMappingURL=.*$/m,
      ""
    )
  )
}

console.log(
  `build-delivery: styles.css from ${parts.length} stylesheet(s), ${modules.length} no-css module file(s)`
)
