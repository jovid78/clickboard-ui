// Loading a component module and reading the JSDoc in its source.
//
// The generator imports components through the package's own paths
// (`clickboard-ui/select`), as an app does. Node can't import `.css`, so a
// load hook turns each stylesheet import into an empty module. The JSDoc on
// each props field is read from the source text, because a Schema keeps no
// comments at runtime; editors show the same comments on hover.
import { Features, transform } from "lightningcss"
import { readFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath } from "node:url"

registerHooks({
  load: (url, context, next) =>
    url.endsWith(".css")
      ? { format: "module", source: "", shortCircuit: true }
      : next(url, context)
})

/** A component module, imported as an app imports it. */
export const loadModule = async (
  module: string
): Promise<Record<string, unknown>> => import(`clickboard-ui/${module}`)

/** The path of a component module's source file. */
export const sourcePath = (module: string): string =>
  fileURLToPath(import.meta.resolve(`clickboard-ui/${module}`))

/** The source of a component module. */
export const readSource = (module: string): string =>
  readFileSync(sourcePath(module), "utf8")

/** A component's stylesheet, next to its source, with nesting flattened. */
export const readStylesheet = (module: string): string => {
  const filename = sourcePath(module).replace(/\.ts$/, ".css")
  return transform({
    filename,
    code: readFileSync(filename),
    include: Features.Nesting
  }).code.toString()
}

// The text between the brace that opens at `from` and the one that closes it.
const braceBlock = (source: string, from: number): string => {
  let depth = 0
  for (let i = from; i < source.length; i++) {
    const char = source[i]
    if (char === "{") depth++
    if (char === "}" && --depth === 0) return source.slice(from + 1, i)
  }
  throw new Error(`Unclosed brace at ${from}`)
}

// The doc comments of a block's own fields (not nested ones), by field name.
const fieldDocs = (block: string): Map<string, string> => {
  const docs = new Map<string, string>()
  const field =
    /\/\*\*([\s\S]*?)\*\/\s*(?:readonly\s+)?([A-Za-z_$][\w$]*)\??\s*:/g
  for (const match of block.matchAll(field)) {
    const before = block.slice(0, match.index)
    const depth = [...before].reduce(
      (
        n,
        c
      ) => (c === "{" || c === "("
        ? n + 1
        : c === "}" || c === ")"
        ? n - 1
        : n),
      0
    )
    if (depth !== 0) continue
    const text = match[1]!
      .split("\n")
      .map((line) => line.replace(/^\s*\*\s?/, "").trim())
      .filter((line) => line !== "")
      .join(" ")
    docs.set(match[2]!, text)
  }
  return docs
}

/** The JSDoc of each field of `export const <name> = Schema.Struct({ … })`. */
export const structDocs = (
  source: string,
  name: string
): Map<string, string> => {
  const start = source.indexOf(`export const ${name} = Schema.Struct(`)
  if (start === -1) throw new Error(`No Schema.Struct named ${name}`)
  return fieldDocs(braceBlock(source, source.indexOf("{", start)))
}

/** An event option of a view function: `onPress`, its JSDoc and its type. */
export interface OptionDoc {
  readonly name: string
  readonly doc: string
  readonly type: string
}

/**
 * The `on<Event>` options of a view function
 * `export const <name> = <Msg>(h, options: { … })`, with their JSDoc and
 * their type as written, `Msg` for `NoInfer<Msg>` and without `| undefined`.
 */
export const eventOptions = (
  source: string,
  name: string
): ReadonlyArray<OptionDoc> => {
  const start = source.indexOf(`export const ${name} = <Msg>(`)
  if (start === -1) throw new Error(`No view function named ${name}`)
  const options = source.indexOf("options: {", start)
  const block = braceBlock(source, source.indexOf("{", options))
  const docs = fieldDocs(block)
  const result: Array<OptionDoc> = []
  for (
    const match of block.matchAll(
      /readonly\s+(on[A-Z]\w*)\??\s*:([\s\S]*?)(?=\n\s*(?:\/\*\*|readonly|$))/g
    )
  ) {
    const type = match[2]!
      .replace(/NoInfer<Msg>/g, "Msg")
      .replace(/\|\s*undefined/g, "")
      .replace(/\s+/g, " ")
      .replace(/^\s*\|\s*/, "")
      .trim()
    result.push({ name: match[1]!, doc: docs.get(match[1]!) ?? "", type })
  }
  return result
}
