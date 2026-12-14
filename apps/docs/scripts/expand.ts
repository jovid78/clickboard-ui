// A docs page source, expanded into the Markdown agents read: each island
// (`::Props{of="Select"}`) becomes the table or code it stands for, and the
// live demo, which only the site can show, is left out. It also checks the
// page's outline, and that the anatomy table names the component's parts;
// it adds each part's class to that table from the code.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { Reference } from "./reference.ts"

/** The sections every component page has, in this order. */
export const outline = [
  "Import",
  "Usage",
  "Anatomy",
  "Props",
  "Events",
  "Examples",
  "Styling",
  "Accessibility"
] as const

export interface Frontmatter {
  readonly title: string
  readonly description: string
  readonly module: string
  /** The components the page documents, the main one first. */
  readonly components: ReadonlyArray<string>
}

export interface Page {
  readonly frontmatter: Frontmatter
  readonly body: string
}

const repository = "https://github.com/jovid78/clickboard-ui/blob/main"

/** A page source split into its frontmatter and body. */
export const parsePage = (source: string, where: string): Page => {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/)
  if (match === null) throw new Error(`${where}: no frontmatter`)
  const fields = Object.fromEntries(
    match[1]!.split("\n").map((line) => {
      const colon = line.indexOf(":")
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
    })
  )
  for (const key of ["title", "description", "module", "components"]) {
    if (!fields[key]) throw new Error(`${where}: frontmatter needs ${key}`)
  }
  return {
    frontmatter: {
      title: fields.title,
      description: fields.description,
      module: fields.module,
      components: fields.components.split(",").map((name: string) =>
        name.trim()
      )
    },
    body: source.slice(match[0].length)
  }
}

/** An island line: `::Name` or `::Name{key="value" …}`. */
export const islandOf = (
  line: string
): {
  readonly name: string
  readonly attributes: Readonly<Record<string, string>>
} | undefined => {
  const match = line.match(/^::([A-Z]\w*)(?:\{(.*)\})?\s*$/)
  if (match === null) return undefined
  const attributes = Object.fromEntries(
    [...(match[2] ?? "").matchAll(/(\w+)="([^"]*)"/g)].map((
      [, key, value]
    ) => [key!, value!])
  )
  return { name: match[1]!, attributes }
}

// A table cell: pipes escaped, so a union type stays in one cell.
const cell = (text: string) => text.replace(/\|/g, "\\|")
const code = (text: string) => (text === "" ? "" : `\`${cell(text)}\``)

const table = (
  head: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string>>
) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`)
  ].join("\n")

const propsTable = (reference: Reference) =>
  table(
    ["Prop", "Type", "Default", "Description"],
    reference.props.map((prop) => [
      code(prop.name),
      code(prop.type),
      prop.required ? "required" : code(prop.default ?? ""),
      cell(prop.description)
    ])
  )

const eventsTables = (reference: Reference) => {
  if (reference.kind === "view function") {
    return table(
      ["Option", "Type", "Description"],
      reference.events.map((
        event
      ) => [code(event.name), code(event.payload), cell(event.description)])
    )
  }
  const events = table(
    ["Event", "Payload", "Description"],
    reference.events.map((
      event
    ) => [code(event.name), code(event.payload), cell(event.description)])
  )
  if (reference.reasons.length === 0) return events
  return [
    events,
    "`reason` says what the user did:",
    table(
      ["Reason", "Meaning"],
      reference.reasons.map((
        reason
      ) => [code(reason.value), cell(reason.description)])
    )
  ].join("\n\n")
}

/**
 * Adds a Class column after Element to one line of the authored anatomy
 * table, so each part's class comes from the code, not the page.
 */
export const anatomyLine = (line: string, reference: Reference): string => {
  if (!line.startsWith("|")) return line
  const cells = line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim())
  const first = cells[0] ?? ""
  const part = first.match(/^`([a-z-]+)`$/)?.[1]
  const added = first === "Part"
    ? "Class"
    : /^:?-+:?$/.test(first)
    ? "---"
    : code(
      reference.parts.find((p) => p.part === part)?.className ?? ""
    )
  cells.splice(2, 0, added)
  return `| ${cells.join(" | ")} |`
}

const stylingSections = (reference: Reference) => {
  const sections = [
    "Change tokens first, then `classes` for one instance, then CSS for the part classes in Anatomy for every instance. See the [styling guide](../guides/styling.md) and its token reference."
  ]
  if (reference.attributes.length > 0) {
    sections.push(
      "### Data attributes",
      table(
        ["Attribute", "On", "Values", "Meaning"],
        reference.attributes.map((row) => [
          code(row.attribute),
          code(row.part),
          row.values.map(code).join(", "),
          cell(row.description)
        ])
      )
    )
  }
  const { component, semantic } = reference.tokens
  sections.push(
    "### Tokens",
    component.length > 0
      ? `Its own tokens: ${component.map(code).join(", ")}.`
      : "It has no tokens of its own. It reads these semantic tokens, which a theme or any element can change:",
    semantic.map(code).join(", ")
  )
  return sections.join("\n\n")
}

const importBlock = (
  page: Page,
  references: ReadonlyMap<string, Reference>
) => {
  const { components, module } = page.frontmatter
  const calls = components.map((name) => {
    const reference = references.get(name)!
    const slots = reference.slots.length === 0
      ? ""
      : `, slots: { ${
        reference.slots.map((slot) => `${slot}: [...]`).join(", ")
      } }`
    return reference.kind === "component"
      ? `\`${name}\` is a component: \`${name}(h, { key, props, onEmit${slots} })\`.`
      : `\`${name}\` is a view function: \`${name}(h, { ${
        ["props", ...reference.events.map((event) => event.name)].join(", ")
      } })\`.`
  })
  return [
    "```ts",
    `import { ${components.join(", ")} } from "clickboard-ui/${module}"`,
    "```",
    "",
    calls.join(" ")
  ].join("\n")
}

/** An example's source, for a code block. */
export const exampleSource = (
  contentDir: string,
  module: string,
  name: string
): string =>
  readFileSync(join(contentDir, "components", module, `${name}.ts`), "utf8")
    .trimEnd()

/** The page as agent Markdown. Problems go to `errors`. */
export const expandPage = (
  page: Page,
  references: ReadonlyMap<string, Reference>,
  contentDir: string,
  where: string,
  errors: Array<string>
): string => {
  const { frontmatter } = page
  const out: Array<string> = [
    `# ${frontmatter.title}`,
    "",
    frontmatter.description,
    ""
  ]
  const headings: Array<string> = []
  let fenced = false
  let skipBlank = false
  let section = ""
  const anatomy: Array<string> = []
  const main = references.get(frontmatter.components[0]!)!

  for (const line of page.body.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced
    if (skipBlank && line.trim() === "") {
      skipBlank = false
      continue
    }
    skipBlank = false
    if (!fenced && line.startsWith("## ")) {
      section = line.slice(3).trim()
      headings.push(section)
    }
    if (!fenced && section === "Anatomy") {
      const part = line.match(/^\|\s*`([a-z-]+)`/)?.[1]
      if (part !== undefined) anatomy.push(part)
      out.push(anatomyLine(line, main))
      continue
    }
    const island = fenced ? undefined : islandOf(line)
    if (island === undefined) {
      out.push(line)
      continue
    }
    const of = island.attributes.of
    const reference = of === undefined ? undefined : references.get(of)
    if (of !== undefined && reference === undefined) {
      errors.push(
        `${where}: ::${island.name} names ${of}, which the page doesn't document`
      )
      continue
    }
    switch (island.name) {
      case "Demo":
        skipBlank = true
        break
      case "Import":
        out.push(importBlock(page, references))
        break
      case "Example": {
        const name = island.attributes.name
        if (name === undefined) {
          errors.push(`${where}: ::Example needs a name`)
          break
        }
        out.push(
          "```ts",
          exampleSource(contentDir, frontmatter.module, name),
          "```"
        )
        break
      }
      case "Props":
        out.push(propsTable(reference!))
        break
      case "Events":
        out.push(eventsTables(reference!))
        break
      case "Styling":
        out.push(stylingSections(reference!))
        break
      default:
        errors.push(`${where}: unknown island ::${island.name}`)
    }
  }

  if (headings.join(",") !== outline.join(",")) {
    errors.push(
      `${where}: the sections must be ${outline.join(", ")}; found ${
        headings.join(", ")
      }`
    )
  }
  const parts = main.parts.map((part) => part.part)
  if (anatomy.join(",") !== parts.join(",")) {
    errors.push(
      `${where}: the anatomy table must list ${main.name}'s parts in order: ${
        parts.join(", ")
      }; found ${anatomy.join(", ")}`
    )
  }
  const spec = `specs/accessibility/${main.name}.md`
  if (!page.body.includes(`(${repository}/${spec})`)) {
    errors.push(
      `${where}: Accessibility must link the spec, ${repository}/${spec}`
    )
  }

  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`
}
