// The Phase 0.2 token specimen. Every token in both themes, with live
// controls for each modifier. See planning/review-steps.md.
import "@fontsource/atkinson-hyperlegible/400.css"
import "@fontsource/atkinson-hyperlegible/400-italic.css"
import "@fontsource/atkinson-hyperlegible/700.css"
import "@fontsource/bitter/400.css"
import "@fontsource/bitter/500.css"
import "@fontsource/chakra-petch/500.css"
import "@fontsource/chakra-petch/600.css"
import "@fontsource/chakra-petch/700.css"
import "@fontsource/michroma/400.css"
import "@fontsource/space-mono/400.css"
import "@fontsource/space-mono/700.css"
import "clickboard-ui/tokens.css"
import "clickboard-ui/themes/etherfield.css"
import "clickboard-ui/base.css"
import "./specimen.css"
import {
  DIFFERENCES,
  expressionCss,
  PARITY
} from "@clickboard-ui/tokens/field-manual"
import manifest from "clickboard-ui/tokens.json" with { type: "json" }

interface ManifestToken {
  readonly name: string
  readonly cssVar: string
  readonly type: string
  readonly layer: string
  readonly description?: string
}

const tokens = manifest.tokens as ReadonlyArray<ManifestToken>

// State, kept in the URL so a view can be shared and screenshotted ----------

const OPTIONS = {
  theme: ["default", "etherfield"],
  mode: ["system", "light", "dark"],
  contrast: ["system", "normal", "more"],
  density: ["comfortable", "compact"],
  motion: ["system", "full", "reduced"],
  view: ["single", "compare"]
} as const

type Key = keyof typeof OPTIONS
type State = { [K in Key]: (typeof OPTIONS)[K][number] }

const LABELS: Record<Key, string> = {
  theme: "Theme",
  mode: "Color mode",
  contrast: "Contrast",
  density: "Density",
  motion: "Motion",
  view: "View"
}

const readState = (): State => {
  const params = new URLSearchParams(location.search)
  const pick = <K extends Key>(key: K): State[K] => {
    const value = params.get(key)
    const options = OPTIONS[key] as ReadonlyArray<string>
    return (value && options.includes(value) ? value : options[0]) as State[K]
  }
  return {
    theme: pick("theme"),
    mode: pick("mode"),
    contrast: pick("contrast"),
    density: pick("density"),
    motion: pick("motion"),
    view: pick("view")
  }
}

let state = readState()

const setAttr = (el: HTMLElement, name: string, value: string | undefined) => {
  if (value === undefined) el.removeAttribute(name)
  else el.setAttribute(name, value)
}

const applyRoot = () => {
  const root = document.documentElement
  setAttr(
    root,
    "data-cb-theme",
    state.view === "compare" ? "default" : state.theme
  )
  setAttr(
    root,
    "data-cb-color-mode",
    state.view === "compare" || state.mode === "system" ? undefined : state.mode
  )
  setAttr(
    root,
    "data-cb-contrast",
    state.contrast === "system" ? undefined : state.contrast
  )
  setAttr(root, "data-cb-density", state.density)
  setAttr(
    root,
    "data-cb-motion",
    state.motion === "system" ? undefined : state.motion
  )
}

// DOM helpers -----------------------------------------------------------------

type Child = Node | string | false | undefined
const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: {
    readonly class?: string
    readonly style?: string
    readonly attrs?: Record<string, string>
  } = {},
  ...children: ReadonlyArray<Child>
) => {
  const node = document.createElement(tag)
  if (props.class) node.className = props.class
  if (props.style) node.setAttribute("style", props.style)
  for (const [k, v] of Object.entries(props.attrs ?? {})) {
    node.setAttribute(k, v)
  }
  for (const child of children) if (child) node.append(child)
  return node
}

const v = (name: string) => `var(--cb-${name.replaceAll(".", "-")})`
const code = (text: string) => el("code", {}, text)

const section = (
  id: string,
  title: string,
  intro: string,
  ...children: ReadonlyArray<Child>
) =>
  el(
    "section",
    { class: "sp-section", attrs: { id, "aria-labelledby": `${id}-title` } },
    el("h2", { class: "sp-h2", attrs: { id: `${id}-title` } }, title),
    el("p", { class: "sp-intro" }, intro),
    ...children
  )

// Sections --------------------------------------------------------------------

const SCALES = ["gray", "accent", "danger", "success", "warning", "info"]
const STEPS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]

const scales = () =>
  el(
    "div",
    {
      class: "sp-scales",
      attrs: { role: "table", "aria-label": "Color scales" }
    },
    el(
      "div",
      { class: "sp-scale-row sp-scale-head", attrs: { role: "row" } },
      el("span", { attrs: { role: "columnheader" } }, "Scale"),
      ...STEPS.map((s) => el("span", { attrs: { role: "columnheader" } }, s)),
      el("span", {
        attrs: {
          role: "columnheader",
          title: "contrast: text on steps 9 and 10"
        }
      }, "on 9")
    ),
    ...SCALES.map((scale) =>
      el(
        "div",
        { class: "sp-scale-row", attrs: { role: "row" } },
        el(
          "span",
          { class: "sp-scale-name", attrs: { role: "rowheader" } },
          scale
        ),
        ...[...STEPS, "contrast"].map((step) =>
          el("span", {
            class: "sp-swatch",
            style: `background: ${v(`color.${scale}.${step}`)}`,
            attrs: {
              role: "cell",
              "data-probe": "background-color",
              "aria-label": `${scale} ${step}`
            }
          })
        )
      )
    )
  )

const semanticGroups = ["bg", "fg", "border", "focus"]

const semantic = () =>
  el(
    "div",
    { class: "sp-semantic" },
    ...semanticGroups.map((group) =>
      el(
        "div",
        { class: "sp-card" },
        el("h3", { class: "sp-h3" }, `color.${group}`),
        el(
          "ul",
          { class: "sp-list" },
          ...tokens
            .filter((t) => t.name.startsWith(`color.${group}.`))
            .map((t) =>
              el(
                "li",
                { class: "sp-token" },
                el("span", {
                  class: group === "fg"
                    ? "sp-swatch sp-swatch-text"
                    : "sp-swatch",
                  style: group === "fg"
                    ? `color: ${v(t.name)}`
                    : group === "border"
                    ? `border: 3px solid ${
                      v(t.name)
                    }; background: var(--cb-color-bg-canvas)`
                    : `background: ${v(t.name)}`,
                  attrs: {
                    "data-probe": group === "fg"
                      ? "color"
                      : group === "border"
                      ? "border-top-color"
                      : "background-color",
                    "aria-hidden": "true"
                  }
                }, group === "fg" ? "Aa" : ""),
                el(
                  "span",
                  { class: "sp-token-text" },
                  code(t.name.replace("color.", "")),
                  t.description
                    ? el("span", { class: "sp-muted" }, t.description)
                    : undefined,
                  el("span", { class: "sp-value", attrs: { "data-value": "" } })
                )
              )
            )
        )
      )
    )
  )

const onBackgrounds = () => {
  const pair = (bg: string, fg: string, label: string) =>
    el(
      "div",
      {
        class: "sp-pair",
        style: `background: ${v(`color.bg.${bg}`)}; color: ${
          v(`color.fg.${fg}`)
        }`
      },
      el("strong", {}, label),
      el("span", { class: "sp-pair-meta" }, `fg.${fg} on bg.${bg}`)
    )
  return el(
    "div",
    { class: "sp-pairs" },
    pair("canvas", "default", "Body text on the page"),
    pair("canvas", "muted", "Muted text on the page"),
    pair("subtle", "default", "Text on a subtle area"),
    pair("surface", "default", "Text on a surface"),
    pair("tint", "default", "Text on a tint"),
    pair("tint-hover", "default", "Text on a hovered tint"),
    pair("accent", "on-accent", "On accent"),
    pair("accent-hover", "on-accent", "On accent, hovered"),
    pair("accent-subtle", "accent", "Accent on subtle accent"),
    pair("danger", "on-danger", "On danger"),
    pair("danger-subtle", "on-danger-subtle", "Text on subtle danger"),
    pair("success", "on-success", "On success"),
    pair("warning", "on-warning", "On warning"),
    pair("info", "on-info", "On info"),
    pair("inverse", "inverse", "Inverse"),
    pair("inverse-hover", "inverse", "Inverse, hovered"),
    el(
      "div",
      {
        class: "sp-pair",
        style:
          "background: var(--cb-color-bg-field); border: 1px solid var(--cb-color-border-control); color: var(--cb-color-fg-default)"
      },
      el("strong", {}, "A field edge"),
      el("span", { class: "sp-pair-meta" }, "border.control on bg.field")
    ),
    el(
      "div",
      {
        class: "sp-pair",
        style:
          "background: var(--cb-color-bg-field); border: 1px solid var(--cb-color-border-danger); color: var(--cb-color-fg-danger)"
      },
      el("strong", {}, "An invalid field"),
      el("span", { class: "sp-pair-meta" }, "border.danger, fg.danger")
    ),
    el(
      "div",
      {
        class: "sp-pair",
        style:
          "position: relative; padding-inline-start: calc(10px + var(--cb-space-3)); background: var(--cb-color-bg-danger-subtle); color: var(--cb-color-fg-on-danger-subtle)"
      },
      el("span", {
        attrs: { "aria-hidden": "true" },
        style:
          "position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 10px; background: var(--cb-danger-stripe)"
      }),
      el("strong", {}, "A danger alert"),
      el(
        "span",
        { class: "sp-pair-meta" },
        "danger.stripe, bg.danger-subtle, fg.on-danger-subtle"
      )
    ),
    el(
      "div",
      {
        class: "sp-pair",
        style:
          "display: flex; align-items: center; gap: var(--cb-space-2); background: var(--cb-color-bg-danger-subtle); color: var(--cb-color-fg-on-danger-subtle)"
      },
      el(
        "span",
        {
          attrs: { "aria-hidden": "true" },
          style:
            "display: grid; place-items: center; inline-size: 16px; block-size: 16px; font-weight: 800; background: var(--cb-color-bg-danger); color: var(--cb-color-fg-on-danger); border: var(--cb-danger-mark-border)"
        },
        "!"
      ),
      el("strong", {}, "A field message"),
      el(
        "span",
        { class: "sp-pair-meta" },
        "danger.mark-border, bg.danger, fg.on-danger"
      )
    )
  )
}

const typography = () =>
  el(
    "div",
    { class: "sp-type" },
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Font roles"),
      ...["body", "heading", "caption", "mono"].map((role) =>
        el(
          "p",
          {
            class: "sp-font-role",
            style: `font-family: ${v(`font.family.${role}`)}`
          },
          el("span", { class: "sp-muted" }, `font.family.${role}`),
          " The quick brown fox jumps over the lazy dog 0123456789"
        )
      ),
      el(
        "p",
        {
          class: "sp-font-role sp-etherfield-only",
          style: "font-family: var(--cb-etherfield-font-logo, inherit)"
        },
        el("span", { class: "sp-muted" }, "etherfield.font.logo"),
        " ETHERFIELD"
      )
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Headings"),
      el("p", {
        class: "sp-heading sp-h1",
        style:
          "font-size: var(--cb-font-size-h1); line-height: var(--cb-font-line-height-tight); letter-spacing: var(--cb-font-letter-spacing-slight)"
      }, "Heading 1"),
      el("p", {
        class: "sp-heading",
        style:
          "font-size: var(--cb-font-size-h2); line-height: var(--cb-font-line-height-snug)"
      }, "Heading 2"),
      el("p", {
        class: "sp-heading",
        style:
          "font-size: var(--cb-font-size-h3); line-height: var(--cb-font-line-height-snug)"
      }, "Heading 3"),
      el("p", {
        class: "sp-heading",
        style:
          "font-size: var(--cb-font-size-h4); letter-spacing: var(--cb-font-letter-spacing-wide)"
      }, "Heading 4")
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Sizes (these change with density)"),
      ...["xs", "sm", "md", "lg", "xl", "2xl"].map((size) =>
        el(
          "p",
          { class: "sp-size-row" },
          el("span", { class: "sp-muted sp-size-label" }, `font.size.${size}`),
          el("span", {
            style: `font-size: ${v(`font.size.${size}`)}`,
            attrs: { "data-probe": "font-size" }
          }, "Aa Bb Cc"),
          el("span", { class: "sp-value", attrs: { "data-value": "" } })
        )
      )
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Weights"),
      ...["regular", "medium", "semibold", "bold"].map((w) =>
        el(
          "p",
          { style: `font-weight: ${v(`font.weight.${w}`)}` },
          `font.weight.${w}`
        )
      )
    )
  )

const spaceAndSize = () =>
  el(
    "div",
    { class: "sp-grid-2" },
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Space"),
      ...tokens.filter((t) => t.name.startsWith("space.")).map((t) =>
        el(
          "div",
          { class: "sp-bar-row" },
          code(t.name),
          el("span", {
            class: "sp-bar",
            style: `inline-size: ${v(t.name)}`,
            attrs: { "data-probe": "inline-size" }
          }),
          el("span", { class: "sp-value", attrs: { "data-value": "" } })
        )
      )
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Controls (switch density to compare)"),
      ...["sm", "md", "lg"].map((size) =>
        el(
          "div",
          { class: "sp-control-row" },
          el(
            "span",
            {
              class: "sp-control",
              style: `block-size: ${
                v(`size.control.${size}`)
              }; padding-inline: var(--cb-space-control-x); gap: var(--cb-space-control-gap); font-size: var(--cb-font-size-md); border-radius: var(--cb-radius-md)`,
              attrs: { "data-probe": "block-size" }
            },
            el("span", {
              class: "sp-icon",
              style:
                "inline-size: var(--cb-size-icon-md); block-size: var(--cb-size-icon-md)"
            }),
            `size.control.${size}`
          ),
          el("span", { class: "sp-value", attrs: { "data-value": "" } })
        )
      ),
      el("h3", { class: "sp-h3" }, "Icons and choices"),
      el(
        "div",
        { class: "sp-icons" },
        ...["sm", "md", "lg", "xl"].map((size) =>
          el("span", {
            class: "sp-icon",
            style: `inline-size: ${v(`size.icon.${size}`)}; block-size: ${
              v(`size.icon.${size}`)
            }`,
            attrs: { title: `size.icon.${size}` }
          })
        ),
        el("span", { class: "sp-choice", attrs: { title: "size.choice" } })
      )
    )
  )

const shape = () =>
  el(
    "div",
    { class: "sp-grid-3" },
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Radii"),
      el(
        "div",
        { class: "sp-row" },
        ...["none", "sm", "md", "lg", "pill"].map((r) =>
          el("span", {
            class: "sp-radius",
            style: `border-radius: ${v(`radius.${r}`)}`
          }, r)
        )
      )
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Borders"),
      el(
        "div",
        { class: "sp-row" },
        ...["subtle", "default", "control"].map((b) =>
          el("span", {
            class: "sp-radius",
            style: `border: var(--cb-border-width-thin) solid ${
              v(`color.border.${b}`)
            }`
          }, b)
        ),
        el("span", {
          class: "sp-radius",
          style:
            "border: var(--cb-border-width-thick) solid var(--cb-color-border-default)"
        }, "thick")
      )
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Popup shadow"),
      el("div", {
        class: "sp-popup",
        style:
          "box-shadow: var(--cb-shadow-popup); background: var(--cb-color-bg-surface); border: 1px solid var(--cb-color-border-default); border-radius: var(--cb-radius-lg)"
      }, "A popup on bg.surface")
    )
  )

const focus = () =>
  el(
    "div",
    { class: "sp-focus" },
    el(
      "p",
      {},
      "Press Tab to move through these. The default theme shows a ring; etherfield shows a red underline with a glow. In forced-colors mode both become a system Highlight outline."
    ),
    el(
      "div",
      { class: "sp-row" },
      el("button", {
        class: "cb-focusable sp-button",
        attrs: { type: "button" }
      }, "A button"),
      el(
        "a",
        { class: "cb-focusable sp-link", attrs: { href: "#focus" } },
        "A link"
      ),
      el(
        "span",
        { class: "cb-focusable-within sp-input-wrap" },
        el("input", {
          class: "sp-input",
          attrs: { "aria-label": "A field", placeholder: "A field" }
        })
      )
    ),
    el(
      "p",
      { class: "sp-muted" },
      "Tokens: ",
      code("focus.ring.width"),
      ", ",
      code("focus.ring.offset"),
      ", ",
      code("focus.underline.width"),
      ", ",
      code("focus.underline.offset"),
      ", ",
      code("color.focus.color"),
      ", ",
      code("shadow.focus-glow"),
      "."
    )
  )

const motion = () =>
  el(
    "div",
    { class: "sp-motion" },
    el(
      "p",
      {},
      "Hover or focus the track. With reduced motion (the Motion control, or your system setting), the durations are 0 and the dot jumps instead of sliding."
    ),
    ...["fast", "normal", "slow"].map((d) =>
      el(
        "div",
        { class: "sp-motion-row" },
        code(`motion.duration.${d}`),
        el("span", {
          class: "sp-track",
          attrs: { tabindex: "0", "aria-label": `Motion sample, ${d}` },
          style: `--sp-duration: ${v(`motion.duration.${d}`)}`
        }, el("span", { class: "sp-dot" })),
        el("span", {
          class: "sp-value",
          attrs: { "data-value": "" },
          style: `inline-size: ${v(`motion.duration.${d}`)}`
        })
      )
    )
  )

const supports = (
  css: string
) => (CSS.supports("color", css) ? "✓ supported" : "✗ not supported")

const relativeColors = () =>
  el(
    "div",
    { class: "sp-grid-2" },
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "color-mix() (used by the tokens today)"),
      el(
        "p",
        { class: "sp-muted" },
        "bg.tint, bg.tint-hover, bg.inverse-hover, border.subtle (etherfield), color.focus.glow and color.shadow are mixes of scale steps, so they follow the theme and color mode at runtime."
      ),
      el(
        "div",
        { class: "sp-row" },
        ...[6, 10, 20, 35, 60, 85].map((p) =>
          el("span", {
            class: "sp-swatch sp-swatch-lg",
            style:
              `background: color-mix(in oklab, var(--cb-color-gray-12) ${p}%, var(--cb-color-bg-canvas))`,
            attrs: { title: `gray.12 ${p}% over bg.canvas` }
          }, `${p}%`)
        )
      )
    ),
    el(
      "div",
      { class: "sp-card" },
      el("h3", { class: "sp-h3" }, "Relative color syntax (prototype)"),
      el(
        "p",
        { class: "sp-muted" },
        "Derived from accent.9 with oklch(from …). Not used by any token yet: these show it works on our variables, including ones that hold light-dark()."
      ),
      el(
        "ul",
        { class: "sp-list" },
        el(
          "li",
          {},
          code("oklch(from red l c h)"),
          " ",
          supports("oklch(from red l c h)")
        ),
        el(
          "li",
          {},
          code("oklch(from light-dark(red, blue) l c h)"),
          " ",
          supports("oklch(from light-dark(red, blue) l c h)")
        )
      ),
      el(
        "div",
        { class: "sp-row" },
        ...[
          [
            "lighter",
            "oklch(from var(--cb-color-accent-9) calc(l + 0.12) c h)"
          ],
          ["accent.9", "var(--cb-color-accent-9)"],
          ["darker", "oklch(from var(--cb-color-accent-9) calc(l - 0.12) c h)"],
          [
            "desaturated",
            "oklch(from var(--cb-color-accent-9) l calc(c * 0.4) h)"
          ],
          ["hue + 60", "oklch(from var(--cb-color-accent-9) l c calc(h + 60))"],
          ["50% alpha", "oklch(from var(--cb-color-accent-9) l c h / 0.5)"]
        ].map(([label, css]) =>
          el("span", {
            class: "sp-swatch sp-swatch-lg",
            style: `background: ${css}`,
            attrs: { title: css!, "data-probe": "background-color" }
          }, label!)
        )
      )
    )
  )

const fieldManual = () =>
  el(
    "div",
    {},
    el(
      "p",
      {},
      "Left: Field Manual's own value, written exactly as in etherfield-ui. Right: our etherfield token in light mode. Each pair should look identical; ",
      code("pnpm test"),
      " checks they differ by less than ΔE 0.002. Translucent values sit on paper."
    ),
    el(
      "div",
      {
        class: "sp-parity",
        attrs: { "data-cb-theme": "etherfield", "data-cb-color-mode": "light" }
      },
      el(
        "div",
        { class: "sp-parity-row sp-parity-head" },
        el("span", {}, "Field Manual"),
        el("span", {}, "Field Manual value"),
        el("span", {}, "etherfield token"),
        el("span", {}, "Token")
      ),
      ...PARITY.map((p) =>
        el(
          "div",
          { class: "sp-parity-row" },
          code(p.fieldManual),
          el(
            "span",
            { class: "sp-parity-cell" },
            el("span", {
              class: "sp-swatch sp-swatch-lg",
              style: `background: ${expressionCss(p.expression)}`,
              attrs: { title: expressionCss(p.expression) }
            })
          ),
          el(
            "span",
            { class: "sp-parity-cell" },
            el("span", {
              class: "sp-swatch sp-swatch-lg",
              style: `background: ${v(p.token)}`
            })
          ),
          code(p.token)
        )
      )
    ),
    el("h3", { class: "sp-h3" }, "Deliberate differences"),
    el(
      "ul",
      { class: "sp-list" },
      ...DIFFERENCES.map((d) => el("li", {}, code(d.fieldManual), ": ", d.why))
    )
  )

const allTokens = () =>
  el(
    "div",
    { class: "sp-table-wrap" },
    el(
      "table",
      { class: "sp-table" },
      el(
        "thead",
        {},
        el(
          "tr",
          {},
          ...[
            "Token",
            "CSS variable",
            "Layer",
            "Type",
            "Value here",
            "Description"
          ].map((h) => el("th", { attrs: { scope: "col" } }, h))
        )
      ),
      el(
        "tbody",
        {},
        ...tokens.map((t) =>
          el(
            "tr",
            {},
            el("td", {}, code(t.name)),
            el("td", {}, code(t.cssVar)),
            el("td", {}, t.layer),
            el("td", {}, t.type),
            el("td", { attrs: { "data-var": t.cssVar } }),
            el("td", { class: "sp-muted" }, t.description ?? "")
          )
        )
      )
    )
  )

// Layout ------------------------------------------------------------------------

const controls = () =>
  el(
    "form",
    { class: "sp-controls", attrs: { "aria-label": "Specimen settings" } },
    ...(Object.keys(OPTIONS) as Array<Key>).map((key) =>
      el(
        "fieldset",
        { class: "sp-fieldset" },
        el("legend", {}, LABELS[key]),
        ...(OPTIONS[key] as ReadonlyArray<string>).map((option) => {
          const input = el("input", {
            attrs: { type: "radio", name: key, value: option }
          })
          input.checked = state[key] === option
          input.disabled = key === "theme" && state.view === "compare" ||
            key === "mode" && state.view === "compare"
          return el("label", { class: "sp-option" }, input, option)
        })
      )
    )
  )

const PANES = [["default", "light"], ["default", "dark"], [
  "etherfield",
  "light"
], ["etherfield", "dark"]] as const

const comparePane = ([theme, mode]: readonly [string, string]) =>
  el(
    "div",
    {
      class: "sp-pane",
      attrs: { "data-cb-theme": theme, "data-cb-color-mode": mode }
    },
    el("h2", { class: "sp-h2" }, `${theme} · ${mode}`),
    scales(),
    onBackgrounds(),
    el(
      "div",
      { class: "sp-row" },
      el("button", {
        class: "cb-focusable sp-button",
        attrs: { type: "button" }
      }, "Focus me"),
      el(
        "span",
        { class: "cb-focusable-within sp-input-wrap" },
        el("input", {
          class: "sp-input",
          attrs: {
            "aria-label": `Field, ${theme} ${mode}`,
            placeholder: "A field"
          }
        })
      )
    ),
    el(
      "p",
      { class: "sp-heading", style: "font-size: var(--cb-font-size-h2)" },
      "Heading 2"
    ),
    el(
      "p",
      {},
      "Body text in ",
      el("span", { style: "color: var(--cb-color-fg-accent)" }, "accent"),
      " and ",
      el("span", { style: "color: var(--cb-color-fg-muted)" }, "muted"),
      "."
    )
  )

const render = () => {
  applyRoot()
  const app = document.getElementById("app")!
  app.replaceChildren(
    el(
      "header",
      { class: "sp-header" },
      el("h1", { class: "sp-h1" }, "clickboard-ui tokens"),
      el(
        "p",
        { class: "sp-muted" },
        "Phase 0.2 specimen. Every token, in both themes. Settings are kept in the URL."
      ),
      controls()
    ),
    state.view === "compare"
      ? el("main", { class: "sp-compare" }, ...PANES.map(comparePane))
      : el(
        "main",
        { class: "sp-main" },
        el(
          "nav",
          { class: "sp-toc", attrs: { "aria-label": "Sections" } },
          ...[
            ["scales", "Color scales"],
            ["semantic", "Semantic colors"],
            ["pairs", "On backgrounds"],
            ["type", "Typography"],
            ["space", "Space and size"],
            ["shape", "Radius, border, shadow"],
            ["focus", "Focus"],
            ["motion", "Motion"],
            ["relative", "Relative colors"],
            ["field-manual", "Field Manual parity"],
            ["all", "All tokens"]
          ]
            .map(([id, label]) =>
              el("a", { attrs: { href: `#${id}` } }, label!)
            )
        ),
        section(
          "scales",
          "Color scales",
          "Radix-style 12-step scales. Each step has a job: 1–2 backgrounds, 3–5 component backgrounds, 6–8 borders, 9–10 solid fills, 11–12 text. Hover a swatch for its value.",
          scales()
        ),
        section(
          "semantic",
          "Semantic colors",
          "What components use. Each points at a scale step and is the same in every color mode. These names are a draft for review.",
          semantic()
        ),
        section(
          "pairs",
          "On backgrounds",
          "Every text pair the contrast report checks, rendered. packages/tokens/reports/contrast.md has the ratios.",
          onBackgrounds()
        ),
        section(
          "type",
          "Typography",
          "Font roles, headings in Field Manual's text styles, sizes and weights.",
          typography()
        ),
        section(
          "space",
          "Space and size",
          "Density changes control heights, control padding, icon and choice sizes, and font sizes.",
          spaceAndSize()
        ),
        section(
          "shape",
          "Radius, border, shadow",
          "Etherfield uses Field Manual's 2px and 8px corners, ink borders and a hard offset shadow.",
          shape()
        ),
        section(
          "focus",
          "Focus",
          "Focus style is a token choice: a ring, an underline, or both.",
          focus()
        ),
        section(
          "motion",
          "Motion",
          "Durations and easing. Reduced motion sets the durations to 0.",
          motion()
        ),
        section(
          "relative",
          "Relative colors",
          "color-mix() is Baseline Widely available. Relative color syntax is our one exception to the browser target.",
          relativeColors()
        ),
        section(
          "field-manual",
          "Field Manual parity",
          "Etherfield must match etherfield-ui's Field Manual exactly in light mode.",
          fieldManual()
        ),
        section(
          "all",
          "All tokens",
          "Every token, with the value it has here (in the current theme and modes).",
          allTokens()
        )
      )
  )
  refreshValues()
}

const refreshValues = () =>
  requestAnimationFrame(() => {
    for (
      const probe of document.querySelectorAll<HTMLElement>("[data-probe]")
    ) {
      const prop = probe.dataset.probe!
      const value = getComputedStyle(probe).getPropertyValue(prop)
      probe.title = probe.title || value
      const target = probe.closest(
        "li, .sp-bar-row, .sp-control-row, .sp-size-row"
      )?.querySelector("[data-value]")
      if (target) target.textContent = value
    }
    for (
      const row of document.querySelectorAll<HTMLElement>(".sp-motion-row")
    ) {
      const value = row.querySelector<HTMLElement>("[data-value]")!
      value.textContent = getComputedStyle(row.querySelector(".sp-track")!)
        .getPropertyValue("--sp-duration").trim()
    }
    for (const cell of document.querySelectorAll<HTMLElement>("[data-var]")) {
      cell.textContent = getComputedStyle(cell).getPropertyValue(
        cell.dataset.var!
      ).trim()
    }
  })

document.addEventListener("change", (event) => {
  const input = event.target as HTMLInputElement
  if (input.type !== "radio") return
  state = { ...state, [input.name]: input.value }
  const params = new URLSearchParams(Object.entries(state))
  history.replaceState(null, "", `?${params}${location.hash}`)
  render()
})

matchMedia("(prefers-color-scheme: dark)").addEventListener(
  "change",
  refreshValues
)

render()
