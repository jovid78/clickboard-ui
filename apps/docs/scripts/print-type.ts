// A Schema's type, written as TypeScript for a docs table: `"sm" | "md" | "lg"`,
// `{ value: string; label: string; disabled?: boolean }[]`. An optional
// field's `undefined` is left out, because the table says whether it's
// optional. A schema the printer doesn't know fails, so a new kind of prop
// can't print wrong without anyone noticing.
import type { SchemaAST } from "effect"

const isUndefined = (ast: SchemaAST.AST) => ast._tag === "Undefined"

// The members of a union, nested unions flattened.
const members = (ast: SchemaAST.AST): ReadonlyArray<SchemaAST.AST> =>
  ast._tag === "Union" ? ast.types.flatMap(members) : [ast]

/** Whether `undefined` is one of the type's members. */
export const allowsUndefined = (ast: SchemaAST.AST): boolean =>
  members(ast).some(isUndefined)

/** The type as TypeScript, without `undefined`. */
export const printType = (ast: SchemaAST.AST): string => {
  switch (ast._tag) {
    case "String":
      return "string"
    case "Number":
      return "number"
    case "Boolean":
      return "boolean"
    case "Null":
      return "null"
    case "Undefined":
      return "undefined"
    case "Literal":
      return JSON.stringify(ast.literal)
    case "Union": {
      const types = members(ast).filter((member) => !isUndefined(member))
      return types.map(printType).join(" | ")
    }
    case "Arrays": {
      if (ast.elements.length > 0 || ast.rest.length !== 1) {
        throw new Error("printType: tuples aren't supported")
      }
      const element = printType(ast.rest[0]!)
      return element.includes(" ") && !element.startsWith("{")
        ? `(${element})[]`
        : `${element}[]`
    }
    case "Objects": {
      if (ast.indexSignatures.length > 0) {
        throw new Error("printType: records aren't supported")
      }
      const fields = ast.propertySignatures.map((field) => {
        const optional = field.type.context?.isOptional === true ||
          allowsUndefined(field.type)
        return `${String(field.name)}${optional ? "?" : ""}: ${
          printType(field.type)
        }`
      })
      return `{ ${fields.join("; ")} }`
    }
    default:
      throw new Error(`printType: no rule for ${ast._tag}`)
  }
}
