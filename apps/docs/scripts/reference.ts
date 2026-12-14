// A component's reference, read from its code: props from its props Schema
// and their JSDoc, events from its events Schema (a component) or its
// `on<Event>` options (a view function), parts from its `classes` field, and
// data attributes and tokens from its stylesheet. Everything here is derived;
// what's missing, like a prop without a description, is an error.
import type { Schema, SchemaAST } from "effect"
import {
  attributeDocs,
  eventDocs,
  positionerDocs,
  reasonDocs
} from "./kit-docs.ts"
import { allowsUndefined, printType } from "./print-type.ts"
import {
  eventOptions,
  loadModule,
  readSource,
  readStylesheet,
  structDocs
} from "./source.ts"

export interface PropRow {
  readonly name: string
  readonly type: string
  readonly required: boolean
  readonly default: string | null
  readonly description: string
}

export interface EventRow {
  readonly name: string
  readonly payload: string
  readonly description: string
}

export interface AttributeRow {
  readonly attribute: string
  readonly part: string
  readonly values: ReadonlyArray<string>
  readonly description: string
}

export interface Reference {
  readonly name: string
  readonly module: string
  readonly kind: "component" | "view function"
  /** A component's slots, the content holes the caller fills. */
  readonly slots: ReadonlyArray<string>
  readonly props: ReadonlyArray<PropRow>
  readonly events: ReadonlyArray<EventRow>
  readonly reasons: ReadonlyArray<
    { readonly value: string; readonly description: string }
  >
  readonly parts: ReadonlyArray<
    { readonly part: string; readonly className: string }
  >
  readonly attributes: ReadonlyArray<AttributeRow>
  readonly tokens: {
    readonly component: ReadonlyArray<string>
    readonly semantic: ReadonlyArray<string>
  }
}

const kebab = (name: string) =>
  name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()

// "Default `md`." or "`true` (default):" in a description.
const defaultOf = (description: string): string | null =>
  description.match(/Default `([^`]+)`/)?.[1] ??
    description.match(/`([^`]+)` \(default\)/)?.[1] ?? null

const isOptional = (schema: { readonly ast: SchemaAST.AST }) =>
  schema.ast.context?.isOptional === true || allowsUndefined(schema.ast)

// The fields of an Objects AST, by name.
const fieldsOf = (
  ast: SchemaAST.AST
): ReadonlyArray<readonly [string, SchemaAST.AST]> => {
  if (ast._tag !== "Objects") {
    throw new Error(`Expected an object schema, got ${ast._tag}`)
  }
  return ast.propertySignatures.map((field) =>
    [String(field.name), field.type] as const
  )
}

// Each compound selector that starts with one of the parts' classes, such as
// `.cb-dialog-popup:is([data-starting-style], [data-ending-style])`: the
// class and what follows it up to the next combinator.
const compounds = (
  stylesheet: string,
  parts: ReadonlyArray<{ readonly part: string; readonly className: string }>
) => {
  const found: Array<{ part: string; compound: string }> = []
  for (const match of stylesheet.matchAll(/\.(cb-[a-z-]+)/g)) {
    const part = parts.find((p) => p.className === match[1])?.part
    if (part === undefined) continue
    let depth = 0
    let end = match.index + match[0].length
    for (; end < stylesheet.length; end++) {
      const char = stylesheet[end]!
      if (char === "(") depth++
      else if (char === ")") depth--
      else if (depth === 0 && /[\s>+~,{.]/.test(char)) break
    }
    found.push({ part, compound: stylesheet.slice(match.index, end) })
  }
  return found
}

/** The reference of component `name` in `clickboard-ui/<module>`. */
export const referenceOf = async (
  name: string,
  module: string,
  errors: Array<string>
): Promise<Reference> => {
  const exports = await loadModule(module)
  const source = readSource(module)
  const stylesheet = readStylesheet(module)
  const where = `${module}.ts ${name}`

  const component = exports[name] as
    | {
      readonly events?: Schema.Top
      readonly definition?: { readonly slots?: ReadonlyArray<string> }
    }
    | undefined
  const propsSchema = exports[`${name}Props`] as
    | Schema.Struct<Schema.Struct.Fields>
    | undefined
  if (component === undefined) throw new Error(`${where}: not exported`)
  if (propsSchema === undefined) {
    throw new Error(`${where}: no ${name}Props export`)
  }

  // Parts, from the `classes` field's keys.
  const classesField = propsSchema.fields["classes"]
  if (classesField === undefined) errors.push(`${where}: no classes prop`)
  const partNames = classesField === undefined
    ? ["root"]
    : fieldsOf(classesField.ast).map(([part]) => part)
  const base = `cb-${kebab(name)}`
  const parts = partNames.map((part) => ({
    part,
    className: part === "root" ? base : `${base}-${part}`
  }))
  for (const { className } of parts) {
    if (!source.includes(`"${className}"`)) {
      errors.push(`${where}: the class ${className} isn't drawn`)
    }
  }

  // Props, in the order the Schema lists them.
  const docs = structDocs(source, `${name}Props`)
  const props = Object.entries(propsSchema.fields).map(
    ([prop, schema]): PropRow => {
      const description = prop === "classes"
        ? `Extra classes for each part, added to ours: ${
          partNames.map((part) => `\`${part}\``).join(", ")
        }.`
        : docs.get(prop) ?? positionerDocs[prop] ?? ""
      if (description === "") {
        errors.push(`${where}: the prop ${prop} has no description`)
      }
      return {
        name: prop,
        type: prop === "classes"
          ? "{ [part]?: string }"
          : printType(schema.ast),
        required: !isOptional(schema),
        default: defaultOf(description),
        description
      }
    }
  )

  // Events: a component's from its events Schema, a view function's from its
  // `on<Event>` options.
  const reasons = new Set<string>()
  const events: Array<EventRow> = []
  if (component.events !== undefined) {
    const members = component.events.ast._tag === "Union"
      ? component.events.ast.types
      : [component.events.ast]
    for (const member of members) {
      const fields = fieldsOf(member)
      const tag = fields.find(([field]) => field === "_tag")?.[1]
      if (tag?._tag !== "Literal") {
        throw new Error(`${where}: an event without a _tag`)
      }
      const event = String(tag.literal)
      const payload = fields.filter(([field]) => field !== "_tag").map(
        ([field, ast]) => {
          if (field === "reason") {
            for (const value of printType(ast).split(" | ")) {
              reasons.add(JSON.parse(value))
            }
            return "reason"
          }
          return `${field}: ${printType(ast)}`
        }
      )
      const description = eventDocs[event] ?? ""
      if (description === "") {
        errors.push(`${where}: the event ${event} has no description`)
      }
      events.push({
        name: event,
        payload: payload.length === 0 ? "" : `{ ${payload.join("; ")} }`,
        description
      })
    }
  } else {
    for (const option of eventOptions(source, name)) {
      if (option.doc === "") {
        errors.push(`${where}: the option ${option.name} has no description`)
      }
      events.push({
        name: option.name,
        payload: option.type,
        description: option.doc
      })
    }
  }
  const reasonRows = [...reasons].map((value) => {
    const description = reasonDocs[name]?.[value] ?? ""
    if (description === "") {
      errors.push(`${where}: the reason ${value} has no description`)
    }
    return { value, description }
  })

  // Data attributes the stylesheet selects on this component's classes.
  const byAttribute = new Map<string, { part: string; values: Set<string> }>()
  for (const { part, compound } of compounds(stylesheet, parts)) {
    for (
      const [, attribute, value] of compound.matchAll(
        /\[(data-[a-z-]+)(?:="([^"]*)")?\]/g
      )
    ) {
      const key = `${attribute} ${part}`
      const row = byAttribute.get(key) ?? { part, values: new Set<string>() }
      if (value !== undefined) row.values.add(value)
      byAttribute.set(key, row)
    }
  }
  const attributes = [...byAttribute.entries()].map(
    ([key, { part, values }]): AttributeRow => {
      const attribute = key.split(" ")[0]!
      const description = attributeDocs[attribute] ?? ""
      if (description === "") {
        errors.push(`${where}: the attribute ${attribute} has no description`)
      }
      // An attribute that mirrors a prop (`data-size`) takes the prop's values.
      const prop = props.find((row) => `data-${kebab(row.name)}` === attribute)
      const all = prop !== undefined && prop.type.startsWith("\"")
        ? prop.type.split(" | ").map((value) => JSON.parse(value) as string)
        : [...values].sort()
      return { attribute, part, values: all, description }
    }
  )

  // Tokens the stylesheet reads: the component's own, then the semantic ones.
  const tokens = [
    ...new Set(
      [...stylesheet.matchAll(/var\((--cb-[a-z0-9-]+)/g)].map((m) => m[1]!)
    )
  ].sort()
  const own = `--cb-${module}-`

  return {
    name,
    module,
    kind: component.events === undefined ? "view function" : "component",
    slots: component.definition?.slots ?? [],
    props,
    events,
    reasons: reasonRows,
    parts,
    attributes,
    tokens: {
      component: tokens.filter((token) => token.startsWith(own)),
      semantic: tokens.filter((token) => !token.startsWith(own))
    }
  }
}
