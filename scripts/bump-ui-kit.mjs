// Moves @effect/ui and @effect/ui-kit to one Effect UI commit's pkg.pr.new
// snapshot, then runs the whole suite.
// Usage: pnpm bump-ui-kit [commit] [--no-verify]   (default: latest main)
import { spawnSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const args = process.argv.slice(2)
const verify = !args.includes("--no-verify")
let commit = args.find((arg) => !arg.startsWith("--"))

if (!commit) {
  const response = await fetch(
    "https://api.github.com/repos/Effect-TS/ui/commits/main",
    {
      headers: { accept: "application/vnd.github+json" }
    }
  )
  if (!response.ok) throw new Error(`GitHub API: ${response.status}`)
  commit = (await response.json()).sha
}
commit = commit.slice(0, 7)

for (const name of ["ui", "ui-kit"]) {
  const url = `https://pkg.pr.new/Effect-TS/ui/@effect/${name}@${commit}`
  const response = await fetch(url, { method: "HEAD", redirect: "follow" })
  if (!response.ok) {
    console.error(
      `No snapshot of @effect/${name} for ${commit} (${response.status}).`
    )
    process.exit(1)
  }
}

const file = "pnpm-workspace.yaml"
const before = readFileSync(file, "utf8")
const after = before.replace(/(@effect\/ui(?:-kit)?@)[0-9a-f]+/g, `$1${commit}`)
writeFileSync(file, after)
console.log(
  before === after
    ? `Already on ${commit}.`
    : `Pinned @effect/ui and @effect/ui-kit to ${commit}.`
)

const run = (...command) => {
  const result = spawnSync("pnpm", command, { stdio: "inherit" })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
run("install", "--no-frozen-lockfile")
if (verify) {
  run("check")
  run("build")
  run("test")
}
