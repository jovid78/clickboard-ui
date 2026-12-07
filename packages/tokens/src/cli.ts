// pnpm tokens          writes every generated file
// pnpm tokens --check  fails if a generated file is out of date, or if a
//                      contrast or Field Manual parity check fails
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import {
  checkGamut,
  checkParity,
  generate,
  REPO_ROOT,
  RESOLVER
} from "./generate.ts"
import { checkContrast, contextLabel } from "./index.ts"
import { loadSystem, TokenError } from "./model.ts"

const check = process.argv.includes("--check")

try {
  const system = loadSystem(RESOLVER)
  const files = generate(system)
  const stale: Array<string> = []
  for (const [path, content] of files) {
    const full = join(REPO_ROOT, path)
    const current = existsSync(full) ? readFileSync(full, "utf8") : undefined
    if (current === content) continue
    if (check) {
      stale.push(path)
    } else {
      mkdirSync(dirname(full), { recursive: true })
      writeFileSync(full, content)
      console.log(`wrote ${path}`)
    }
  }

  const contrast = checkContrast(system).filter((r) => !r.pass)
  const parity = checkParity(system).filter((p) => !p.pass)
  const gamut = checkGamut(system)
  for (const g of gamut) {
    console.error(
      `gamut: ${g.token} is outside sRGB in ${contextLabel(g.context)}`
    )
  }
  for (const r of contrast) {
    console.error(
      `contrast: ${r.fg} on ${r.bg} is ${r.ratio.toFixed(2)}:1 in ${
        contextLabel(r.context)
      } (needs ${r.min})`
    )
  }
  for (const p of parity) {
    console.error(
      `Field Manual: ${p.token} differs from ${p.fieldManual} by ΔE ${
        p.distance.toFixed(4)
      }`
    )
  }
  for (const path of stale) {
    console.error(`out of date: ${path} (run pnpm tokens)`)
  }

  if (stale.length + contrast.length + parity.length + gamut.length > 0) {
    process.exit(1)
  }
  console.log(
    check ? "tokens: up to date" : `tokens: ${files.size} files checked`
  )
} catch (error) {
  if (error instanceof TokenError) {
    console.error(error.message)
    process.exit(1)
  }
  throw error
}
