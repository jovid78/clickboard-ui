// pnpm generate-docs: writes the docs that are generated from the code.
//
//   node apps/docs/scripts/generate.ts           Write them.
//   node apps/docs/scripts/generate.ts --check   Change nothing; fail if any
//                                                 file differs from what the
//                                                 code generates (pnpm lint).
//
// It reads each page in apps/docs/content/components, builds each
// component's reference from its code, reads each guide in
// apps/docs/content/guides, and writes:
//
// - packages/clickboard-ui/docs/components/<module>.md, the agent Markdown
// - packages/clickboard-ui/docs/guides/<name>.md, the guides
// - packages/clickboard-ui/docs/LLMS.md, the index agents read first
// - apps/docs/src/generated/reference.json, the same references for the site
//
// It's deterministic: the same code and pages give the same bytes.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from "node:fs"
import { dirname, join, relative } from "node:path"
import { expandPage, islandOf, type Page, parsePage } from "./expand.ts"
import { expandGuide, type Guide, parseGuide } from "./guides.ts"
import { type Reference, referenceOf } from "./reference.ts"

const root = join(import.meta.dirname, "../../..")
const contentDir = join(root, "apps/docs/content")
const packageDocs = join(root, "packages/clickboard-ui/docs")
const siteData = join(root, "apps/docs/src/generated/reference.json")
const check = process.argv.includes("--check")

const errors: Array<string> = []
const outputs = new Map<string, string>()

const pageFiles = readdirSync(join(contentDir, "components"))
  .filter((file) => file.endsWith(".md"))
  .sort()

const pages: Array<{ readonly file: string; readonly page: Page }> = []
const references = new Map<string, Reference>()
for (const file of pageFiles) {
  const where = `apps/docs/content/components/${file}`
  const page = parsePage(
    readFileSync(join(contentDir, "components", file), "utf8"),
    where
  )
  if (file !== `${page.frontmatter.module}.md`) {
    errors.push(
      `${where}: name the file after its module, ${page.frontmatter.module}.md`
    )
  }
  pages.push({ file, page })
  for (const name of page.frontmatter.components) {
    references.set(
      name,
      await referenceOf(name, page.frontmatter.module, errors)
    )
  }
}

for (const { file, page } of pages) {
  const where = `apps/docs/content/components/${file}`
  const own = new Map(
    page.frontmatter.components.map((name) => [name, references.get(name)!])
  )
  outputs.set(
    join(packageDocs, "components", file),
    expandPage(page, own, contentDir, where, errors)
  )
}

const guides: Array<{ readonly file: string; readonly guide: Guide }> = []
for (
  const file of readdirSync(join(contentDir, "guides"))
    .filter((file) => file.endsWith(".md"))
    .sort()
) {
  const where = `apps/docs/content/guides/${file}`
  const guide = parseGuide(
    readFileSync(join(contentDir, "guides", file), "utf8"),
    where,
    errors
  )
  guides.push({ file, guide })
  outputs.set(
    join(packageDocs, "guides", file),
    expandGuide(guide, where, errors)
  )
}

// LLMS.md: the setup page, with a line per guide and per component page.
const llms = readFileSync(join(contentDir, "LLMS.md"), "utf8")
outputs.set(
  join(packageDocs, "LLMS.md"),
  llms
    .split("\n")
    .flatMap((line) => {
      const island = islandOf(line)
      if (island === undefined) return [line]
      if (island.name === "GuideIndex") {
        return guides.map(({ file, guide }) =>
          `- [${guide.title}](guides/${file}): ${guide.description}`
        )
      }
      if (island.name !== "ComponentIndex") {
        errors.push(
          `apps/docs/content/LLMS.md: unknown island ::${island.name}`
        )
        return []
      }
      return pages.map(({ file, page }) =>
        `- [${
          page.frontmatter.components.join(", ")
        }](components/${file}): ${page.frontmatter.description}`
      )
    })
    .join("\n")
)

outputs.set(
  siteData,
  `${JSON.stringify(Object.fromEntries(references), null, 2)}\n`
)

if (errors.length > 0) {
  console.error(errors.join("\n"))
  process.exit(1)
}

// Agent pages with no source page left are stale too.
const stale = ["components", "guides"].flatMap((folder) => {
  const dir = join(packageDocs, folder)
  return existsSync(dir)
    ? readdirSync(dir).map((file) => join(dir, file)).filter((file) =>
      !outputs.has(file)
    )
    : []
})

const differing = [...outputs].filter(([file, text]) =>
  !existsSync(file) || readFileSync(file, "utf8") !== text
)
if (check) {
  if (differing.length > 0 || stale.length > 0) {
    console.error(
      [
        "The docs are out of date. Run pnpm generate-docs, then commit the result:",
        ...differing.map(([file]) => `  ${relative(root, file)}`),
        ...stale.map((file) => `  ${relative(root, file)} (no page)`)
      ].join("\n")
    )
    process.exit(1)
  }
  console.log("docs: up to date")
} else {
  for (const [file, text] of differing) {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
    console.log(`wrote ${relative(root, file)}`)
  }
  if (stale.length > 0) {
    console.error(
      `No page for: ${
        stale.map((file) => relative(root, file)).join(", ")
      }. Delete them.`
    )
    process.exit(1)
  }
}
