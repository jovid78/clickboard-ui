// The component CSS rules that machines enforce (planning/STYLING.md):
// - values come from tokens: no raw colors, lengths or durations
// - every var(--cb-…) is a declared token
// Rules inside @media (forced-colors: active) are exempt: there, system
// colors and fixed widths are the point.
import { transform } from "lightningcss"
import { globSync, readFileSync } from "node:fs"
import { join } from "node:path"

const pkg = "packages/clickboard-ui/src"
const files = globSync("**/*.css", { cwd: pkg, exclude: ["generated/**"] })

// Every --cb- variable the generated stylesheets declare.
const declared = new Set(
  globSync("generated/**/*.css", { cwd: pkg }).flatMap((file) =>
    [...readFileSync(join(pkg, file), "utf8").matchAll(/(--cb-[a-z0-9-]+):/g)]
      .map((m) => m[1])
  )
)

const isForcedColors = (rule) =>
  rule.value.query.mediaQueries.some((q) =>
    JSON.stringify(q.condition ?? null).includes("\"forced-colors\"")
  )

const errors = []

for (const file of files) {
  const where = `${pkg}/${file}`
  const problems = new Set()
  // Pass 1: drop the forced-colors blocks.
  const { code } = transform({
    filename: file,
    code: readFileSync(join(pkg, file)),
    visitor: {
      Rule: { media: (rule) => (isForcedColors(rule) ? [] : undefined) }
    }
  })
  // Pass 2: check every value that's left.
  transform({
    filename: file,
    code,
    visitor: {
      Length(length) {
        if (length.value !== 0) {
          problems.add(`raw length ${length.value}${length.unit}`)
        }
      },
      Color(color) {
        const transparent = color.type === "rgb" && color.alpha === 0
        if (color.type !== "currentcolor" && !transparent) {
          problems.add(
            `raw color ${
              color.type === "rgb"
                ? `rgb(${color.r} ${color.g} ${color.b} / ${color.alpha})`
                : color.type
            }`
          )
        }
      },
      Time(time) {
        if (time.value !== 0) {
          const ms = time.type === "seconds" ? time.value * 1000 : time.value
          problems.add(`raw duration ${Math.round(ms)}ms`)
        }
      },
      Variable(variable) {
        const name = variable.name.ident
        if (name.startsWith("--cb-") && !declared.has(name)) {
          problems.add(`var(${name}) isn't a declared token`)
        }
      }
    }
  })
  for (const problem of problems) {
    errors.push(`${where}: ${problem}. Use a token (var(--cb-…)).`)
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(error)
  process.exit(1)
}
console.log(`check-css: ${files.length} stylesheet(s) use tokens only`)
