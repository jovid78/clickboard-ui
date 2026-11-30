# clickboard-ui: icons

Back to [PLAN.md](PLAN.md).

We ship all of Iconoir. Components ask for icons by meaning. Apps pick which icon each meaning uses in an icon config, and can bring their own icons. Nothing is built yet.

## Constraints

- **Iconoir** (`iconoir` v7.12.2, MIT) is raw SVG files plus a CSS file. It has no JS data. Its icons are 24×24 outlines with `fill="none"` and `stroke-width="1.5"` on the root `<svg>`, `stroke="currentColor"` on each path, and round caps and joins. Names are kebab-case (`xmark`, `nav-arrow-down`), and solid icons end in `-solid`.
- **Effect UI has no raw-HTML API.** It has no `innerHTML` equivalent, so icons must arrive as element data (a tag plus attributes) and be built with `h.svg` / `h.path`. There's an icon example in `effect-ui/packages/ui/src/html/Html.ts:132`. Every icon, Iconoir included, goes through a conversion step.
- **No build plugin.** Apps don't run a clickboard-ui build step, so the icon config is a value set at startup, not a config file.

## The model

### What we ship
- **All of Iconoir** as `clickboard-ui/icons/iconoir`, one ESM export per icon (`Xmark`, `NavArrowDown`, …), converted at our build time.
- **Default icons** for the meanings our components use (26 so far):

  `close`, `check`, `chevronDown`, `chevronUp`, `chevronLeft`, `chevronRight`, `chevronsUpDown`, `minus`, `plus`, `search`, `ellipsis`, `info`, `warning`, `error`, `success`, `external`, `copy`, `menu`, `calendar`, `eye`, `eyeOff`, `spinner`, `grip` (SortableList), `upload` (FileDrop), `sortAscending`, `sortDescending` (DataTable)

- **`Icon(h, data, options?)`**, which draws any icon, for the app's own UI too.
- **A converter** (CLI and function) that turns SVG files or Iconify JSON into our icon data.

### The icon config
Set once at startup as an Effect `Layer`. It lists only what the app changes. Every other meaning keeps our default.

```ts
import { Icons } from "clickboard-ui"
import { NavArrowDown } from "clickboard-ui/icons/iconoir"
import { myCheck } from "./my-icons" // made with our converter

const IconsLive = Icons.layer({
  chevronDown: NavArrowDown, // another Iconoir icon
  check: myCheck,            // the app's own
})
```

- The config takes imported icons, not names like `"lucide"`, so the bundler includes only what the app imports.
- **Per instance:** a component's `icon` prop overrides the config for that one use.
- **Other libraries:** apps convert their SVGs with the converter. Lucide already uses our data format, so its icon nodes work as they are.
- **New meanings:** when a later component needs a new meaning, it gets a default, so apps' configs keep working.

### What gets loaded
- Iconoir icons that neither our components nor the app import are never bundled.
- A component's default icons load with that component. An app that replaces a default still bundles the default it replaced, because the component imports it. That's at most the 26 defaults, a few KB gzipped. Accepted, because avoiding it would need a build step.

### Data format
Lucide's node list:

```ts
type IconData = {
  viewBox?: string
  kind?: "stroke" | "fill"
  nodes: ReadonlyArray<[tag: string, attrs: Record<string, string>]>
}
```

- Each node maps directly onto `h[tag].attrs(attrs)`, with no HTML parsing.
- When converting, move `stroke-width`, `stroke` and `fill` from child elements to the root. CSS on the `<svg>` can't override a child's attributes.
- Filled icons (`kind: "fill"`) skip the stroke styles.

### Size and stroke from tokens
- One class, `cb-icon`, with `[data-size="sm|md|lg"]` setting `--cb-icon-size` from size tokens.
- Stroke width from tokens (`--cb-icon-stroke-thin`, `-regular`, `-bold`) through `stroke-width: var(--cb-icon-stroke, var(--cb-icon-stroke-regular))`.
- `vector-effect: non-scaling-stroke` available as an option.

### Accessibility
- Decorative by default: `aria-hidden="true"` and `focusable="false"`. Icons inside components are always decorative.
- A `label` makes the icon meaningful: `role="img"` with `aria-label` (or a `<title>`).
- Icon-only buttons put the label on the button, not the icon. Dev mode warns when that label is missing.

## How other libraries do it

- **shadcn:** a fixed list of 5 libraries (`shadn-ui/packages/registry/src/icons/libraries.ts`). Components contain `<IconPlaceholder lucide="XIcon" tabler="IconX" … />`, and the CLI rewrites it at install time (`packages/registry/src/transformers/transform-icons.ts`). This needs copy-paste distribution, so it doesn't suit clickboard-ui.
- **Park UI:** hardcodes `lucide-react` imports. Ark UI ships no icons.
- **Iconify:** a shared data format (`{ prefix, icons: { name: { body } }, width, height }`). Our converter reads it.

## Compatible libraries for apps' own icons

| Set | License | Grid | Style | Works with the stroke tokens |
|---|---|---|---|---|
| Lucide | ISC | 24 | stroke 2 | yes (same data format) |
| Tabler | MIT | 24 | stroke 2 | yes |
| Heroicons (outline) | MIT | 24 | stroke 1.5 | yes |
| Hugeicons (free) | MIT | 24 | stroke 1.5 | yes |
| Mynaui | MIT | 24 | stroke 1.5 | yes |
| Phosphor, Radix, Material Symbols, Remix | MIT / Apache-2.0 | other grids | fill | no; sizes may need adjusting |

Apps that ship icons from these sets follow those licenses; ours covers only Iconoir.

## Spinner

The `spinner` icon is static. The Spinner component animates it, and it honors `prefers-reduced-motion` through the motion tokens.
