// Package rules that machines enforce. See contributing/releasing.md.
import { existsSync, globSync, readFileSync } from "node:fs"
import { join } from "node:path"

const PUBLIC = "clickboard-ui"
const PEERS = ["@effect/ui", "@effect/ui-kit", "effect"]
const errors = []
const fail = (where, message) => errors.push(`${where}: ${message}`)

for (const file of globSync("{packages,apps}/*/package.json")) {
  const pkg = JSON.parse(readFileSync(file, "utf8"))
  const dir = file.replace(/\/package\.json$/, "")
  if (pkg.type !== "module") fail(file, `"type" must be "module"`)
  if (pkg.license !== "MIT") fail(file, `"license" must be "MIT"`)

  if (pkg.name !== PUBLIC) {
    if (pkg.private !== true) {
      fail(file, `only ${PUBLIC} is published; set "private": true`)
    }
    continue
  }

  if (pkg.private) fail(file, `${PUBLIC} must not be private`)
  if (pkg.dependencies && Object.keys(pkg.dependencies).length > 0) {
    fail(file, `${PUBLIC} has no runtime dependencies; use peerDependencies`)
  }
  for (const peer of PEERS) {
    if (!pkg.peerDependencies?.[peer]) {
      fail(file, `missing peer dependency ${peer}`)
    }
  }
  if (!pkg.sideEffects?.includes("**/*.css")) {
    fail(file, `"sideEffects" must keep CSS imports ("**/*.css")`)
  }
  for (
    const [name, exports] of [["exports", pkg.exports], [
      "publishConfig.exports",
      pkg.publishConfig?.exports
    ]]
  ) {
    if (!exports) {
      fail(file, `missing "${name}"`)
      continue
    }
    if (exports["./internal/*"] !== null) {
      fail(file, `"${name}" must block "./internal/*"`)
    }
  }
  const entry = pkg.exports?.["."]
  if (entry && !existsSync(join(dir, entry))) {
    fail(file, `"exports" "." points at a missing file ${entry}`)
  }
}

const workspace = readFileSync("pnpm-workspace.yaml", "utf8")
const pins = [
  ...workspace.matchAll(
    /"(@effect\/ui(?:-kit)?)": "https:\/\/pkg\.pr\.new\/Effect-TS\/ui\/@effect\/ui(?:-kit)?@([0-9a-f]+)"/g
  )
]
const commits = new Set(pins.map((match) => match[2]))
if (pins.length !== 2) {
  fail(
    "pnpm-workspace.yaml",
    "pin both @effect/ui and @effect/ui-kit in overrides"
  )
} else if (commits.size !== 1) {
  fail(
    "pnpm-workspace.yaml",
    "@effect/ui and @effect/ui-kit must be pinned to the same commit"
  )
}

if (errors.length > 0) {
  for (const error of errors) console.error(error)
  process.exit(1)
}
console.log("check-packages: ok")
