// A guide page (apps/docs/content/guides/*.md), expanded into the Markdown
// agents read. Its one island, ::Tokens, becomes the token reference: tables
// of the tokens apps change, from the generated token manifest, so the list
// can't drift from the CSS.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { islandOf } from "./expand.ts"

export interface Guide {
  readonly title: string
  readonly description: string
  readonly body: string
}

/** The frontmatter (title, description) and the body of a guide's source. */
export const parseGuide = (
  source: string,
  where: string,
  errors: Array<string>
): Guide => {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/)
  const fields = Object.fromEntries(
    (match?.[1] ?? "").split("\n").map((line) => {
      const colon = line.indexOf(":")
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
    })
  )
  for (const key of ["title", "description"]) {
    if (!fields[key]) errors.push(`${where}: the frontmatter needs ${key}`)
  }
  return {
    title: fields.title ?? "",
    description: fields.description ?? "",
    body: source.slice(match?.[0].length ?? 0)
  }
}

interface Token {
  readonly name: string
  readonly cssVar: string
  readonly layer: string
  readonly description?: string
  readonly css: Readonly<Record<string, string>>
}

interface Manifest {
  readonly themes: ReadonlyArray<string>
  readonly tokens: ReadonlyArray<Token>
}

const manifestPath = join(
  import.meta.dirname,
  "../../../packages/clickboard-ui/src/generated/tokens.json"
)

// Each table, by the token name's first segment, in the order shown.
const groups: ReadonlyArray<readonly [string, string]> = [
  ["color", "Color"],
  ["space", "Space"],
  ["size", "Size"],
  ["font", "Type"],
  ["radius", "Radius"],
  ["border", "Border"],
  ["shadow", "Shadow"],
  ["opacity", "Opacity"],
  ["focus", "Focus ring"],
  ["motion", "Motion"],
  ["z", "Stacking"],
  ["icon", "Icons"],
  ["danger", "Danger marks"]
]

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ")

const tokenReference = (where: string, errors: Array<string>) => {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Manifest
  const ownThemes = manifest.themes.filter((theme) => theme !== "default")
  // Scale steps are listed as a rule, not one row each; a theme's own tokens
  // (etherfield.*) belong to that theme.
  const scales = [
    ...new Set(
      manifest.tokens
        .filter((token) => token.layer === "scale")
        .map((token) => token.name.split(".")[1]!)
    )
  ]
  const listed = manifest.tokens.filter((token) =>
    token.layer !== "scale" &&
    !ownThemes.includes(token.name.split(".")[0]!)
  )
  const out = [
    `**Color scales:** ${
      scales.map((scale) => `\`${scale}\``).join(", ")
    }. Each has steps 1 to 12 and \`contrast\` (\`--cb-color-${
      scales[0]
    }-1\` … \`--cb-color-${scales[0]}-12\`, \`--cb-color-${
      scales[0]
    }-contrast\`). A theme defines them; the semantic colors below point at them.`
  ]
  for (const [segment, heading] of groups) {
    const tokens = listed.filter((token) =>
      token.name.split(".")[0] === segment
    )
    if (tokens.length === 0) {
      errors.push(`${where}: no tokens in the ${segment} group`)
      continue
    }
    out.push(
      `### ${heading}`,
      [
        "| Token | Default | What it's for |",
        "| --- | --- | --- |",
        ...tokens.map((token) =>
          `| \`${token.cssVar}\` | \`${cell(token.css.default ?? "")}\` | ${
            cell(token.description ?? "")
          } |`
        )
      ].join("\n")
    )
  }
  const unlisted = listed.filter((token) =>
    !groups.some(([segment]) => token.name.split(".")[0] === segment)
  )
  if (unlisted.length > 0) {
    errors.push(
      `${where}: name a group for ${
        unlisted.map((token) => token.name).join(", ")
      } in apps/docs/scripts/guides.ts`
    )
  }
  return out.join("\n\n")
}

/** The guide as agent Markdown. Problems go to `errors`. */
export const expandGuide = (
  guide: Guide,
  where: string,
  errors: Array<string>
): string => {
  const out = [`# ${guide.title}`, "", guide.description, ""]
  let fenced = false
  for (const line of guide.body.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced
    const island = fenced ? undefined : islandOf(line)
    if (island === undefined) out.push(line)
    else if (island.name === "Tokens") out.push(tokenReference(where, errors))
    else errors.push(`${where}: unknown island ::${island.name}`)
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`
}
