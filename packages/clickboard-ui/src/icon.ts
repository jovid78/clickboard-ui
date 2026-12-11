// Icon draws one icon from icon data (planning/ICONS.md). Components get
// their icons by meaning from "clickboard-ui/icon-set", which an app can
// alias to its own module at build time (planning/ICONS.md, and the package README).
import "./icon.css"
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Classes, Size } from "./props.ts"

/**
 * An icon as element data: each node is `[tag, attributes]`, drawn inside an
 * `<svg>`. Lucide's node format, so Lucide icons work as they are.
 */
export const IconData = Schema.Struct({
  /** Default `0 0 24 24`. */
  viewBox: Schema.optionalKey(Schema.String),
  /** `stroke` (the default) takes the stroke width token; `fill` is filled with the text color. */
  kind: Schema.optionalKey(Schema.Literals(["stroke", "fill"])),
  nodes: Schema.Array(
    Schema.Tuple([Schema.String, Schema.Record(Schema.String, Schema.String)])
  )
})
export type IconData = typeof IconData.Type

/** The meanings clickboard-ui's components draw icons for. An app's icon set must have all of them. */
export interface IconSet {
  readonly close: IconData
  readonly chevronDown: IconData
  readonly check: IconData
}

export const IconProps = Schema.Struct({
  icon: IconData,
  /** Makes the icon meaningful (`role="img"`). Without it the icon is decorative and hidden from screen readers. */
  label: Schema.optionalKey(Schema.String),
  /** Default `md`, which matches body text. */
  size: Schema.optionalKey(Size),
  classes: Schema.optionalKey(Classes([]))
})
export type IconProps = typeof IconProps.Type

/**
 * ```ts
 * import { close } from "clickboard-ui/icon-set"
 * Icon(h, { props: { icon: close } })
 * ```
 */
export const Icon = <Msg>(
  h: Html.H<Msg>,
  options: { readonly props: IconProps }
) => {
  const { classes, icon, label, size } = options.props
  return h.svg
    .class("cb-icon", classes?.root)
    .attrs({
      viewBox: icon.viewBox ?? "0 0 24 24",
      "data-size": size ?? "md",
      "data-kind": icon.kind ?? "stroke",
      ...(label === undefined
        ? { "aria-hidden": "true" }
        : { role: "img", "aria-label": label })
    })
    .children(
      icon.nodes.map(([tag, attributes]) => h.el(tag).attrs(attributes))
    )
}
