// The props every component shares (contributing/api-guide.md): the
// `variant`, `tone` and `size` values, written to `data-variant`, `data-tone`
// and `data-size` on the root, and the `classes` field, keyed by part name.
// scripts/check-css.mjs reads these lists, so component CSS can only select
// these values.
import { Schema } from "effect"

/** How much a component stands out. */
export const Variant = Schema.Literals(["solid", "soft", "outline", "ghost"])
export type Variant = typeof Variant.Type

/** What a component is about. `danger` follows the theme's `danger.style`. */
export const Tone = Schema.Literals(["neutral", "accent", "danger"])
export type Tone = typeof Tone.Type

/** Control height and text size, from the size tokens. */
export const Size = Schema.Literals(["sm", "md", "lg"])
export type Size = typeof Size.Type

/** The defaults, unless a component's docs say otherwise. */
export const defaults = {
  variant: "solid",
  tone: "neutral",
  size: "md"
} as const satisfies {
  readonly variant: Variant
  readonly tone: Tone
  readonly size: Size
}

/**
 * Extra classes for a component's parts, added to ours. Every component has a
 * `root` part. For one instance; to restyle every instance, see
 * docs/guides/styling.md in this package.
 */
export type Classes<Part extends string> = {
  readonly [K in "root" | Part]?: string
}

/**
 * The schema for `props.classes`, given the component's part names (other than
 * `root`). For one instance; to restyle every instance, see
 * docs/guides/styling.md in this package.
 */
export const Classes = <const Part extends string>(
  parts: ReadonlyArray<Part>
) =>
  Schema.Struct(
    Object.fromEntries(
      ["root", ...parts].map((
        part
      ) => [part, Schema.optionalKey(Schema.String)])
    ) as { readonly [K in "root" | Part]: Schema.optionalKey<Schema.String> }
  )
