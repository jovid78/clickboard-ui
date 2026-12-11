// The component CSS rules that machines enforce (planning/STYLING.md):
// - values come from tokens: no raw colors, lengths or durations
// - every var(--cb-…) is a declared token
// - no scale tokens (--cb-color-gray-7): semantic and component tokens only
// And the class and attribute rules of contributing/api-guide.md:
// - a component's stylesheet styles only its own classes, cb-<component> and
//   cb-<component>-<part>. The component is the file's first path segment
//   under src/ (button.css → button, stand-in/alpha.css → stand-in).
//   base.css is shared, not a component, so it's exempt.
// - data-variant, data-tone and data-size select only the shared values in
//   src/props.ts.
// Rules inside @media (forced-colors: active) are exempt: there, system
// colors and fixed widths are the point.
import { transform } from "lightningcss"
import { globSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { Size, Tone, Variant } from "../packages/clickboard-ui/src/props.ts"

const pkg = "packages/clickboard-ui/src"
const files = globSync("**/*.css", { cwd: pkg, exclude: ["generated/**"] })

// Every --cb- variable the generated stylesheets declare.
const declared = new Set(
  globSync("generated/**/*.css", { cwd: pkg }).flatMap((file) =>
    [...readFileSync(join(pkg, file), "utf8").matchAll(/(--cb-[a-z0-9-]+):/g)]
      .map((m) => m[1])
  )
)

// Scale tokens, from the generated manifest.
const scale = new Set(
  JSON.parse(readFileSync(join(pkg, "generated/tokens.json"), "utf8")).tokens
    .filter((token) => token.layer === "scale")
    .map((token) => token.cssVar)
)

const shared = {
  "data-variant": Variant.literals,
  "data-tone": Tone.literals,
  "data-size": Size.literals
}

// Every class and attribute selector, nested ones (:where, :is, :has) included.
const selectorParts = (node, found = []) => {
  if (Array.isArray(node)) node.forEach((child) => selectorParts(child, found))
  else if (node && typeof node === "object") {
    if (node.type === "class" || node.type === "attribute") found.push(node)
    Object.values(node).forEach((child) => selectorParts(child, found))
  }
  return found
}

const isForcedColors = (rule) =>
  rule.value.query.mediaQueries.some((q) =>
    JSON.stringify(q.condition ?? null).includes("\"forced-colors\"")
  )

const errors = []

for (const file of files) {
  const where = `${pkg}/${file}`
  const problems = new Set()
  const component = file === "base.css"
    ? null
    : file.split("/")[0].replace(/\.css$/, "")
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
          problems.add(
            `raw length ${length.value}${length.unit}. Use a token (var(--cb-…))`
          )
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
            }. Use a token (var(--cb-…))`
          )
        }
      },
      Time(time) {
        if (time.value !== 0) {
          const ms = time.type === "seconds" ? time.value * 1000 : time.value
          problems.add(
            `raw duration ${Math.round(ms)}ms. Use a token (var(--cb-…))`
          )
        }
      },
      Variable(variable) {
        const name = variable.name.ident
        if (name.startsWith("--cb-") && !declared.has(name)) {
          problems.add(
            `var(${name}) isn't a declared token. Use a token (var(--cb-…))`
          )
        } else if (scale.has(name)) {
          problems.add(
            `var(${name}) is a scale step. Use a semantic or component token`
          )
        }
      },
      Selector(selector) {
        for (const part of selectorParts(selector)) {
          if (part.type === "class" && component !== null) {
            const own = `cb-${component}`
            if (part.name !== own && !part.name.startsWith(`${own}-`)) {
              problems.add(
                `.${part.name} isn't this component's class. Style only .${own} and .${own}-<part>`
              )
            }
          }
          if (part.type === "attribute" && part.name in shared) {
            const value = part.operation?.value
            if (!shared[part.name].includes(value)) {
              problems.add(
                `[${part.name}=${value}] isn't a shared value (${
                  shared[part.name].join(", ")
                })`
              )
            }
          }
        }
      }
    }
  })
  for (const problem of problems) {
    errors.push(`${where}: ${problem}.`)
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(error)
  process.exit(1)
}
console.log(
  `check-css: ${files.length} stylesheet(s) use tokens only, and style only their own classes`
)
