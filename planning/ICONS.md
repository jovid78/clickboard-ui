# clickboard-ui: icons

Back to [PLAN.md](PLAN.md).

We ship all of Iconoir. Components ask for icons by meaning. Apps pick which icon each meaning uses in an icon set, chosen at build time, and can bring their own icons. Phase 0.5 built the first version: `Icon`, the icon set with the three meanings the pilots use, and the build-time alias ([phase-0.5.md](phase-0.5.md)).

## Constraints

- **Iconoir** (`iconoir` v7.12.2, MIT) is raw SVG files plus a CSS file. It has no JS data. Its icons are 24×24 outlines with `fill="none"` and `stroke-width="1.5"` on the root `<svg>`, `stroke="currentColor"` on each path, and round caps and joins. Names are kebab-case (`xmark`, `nav-arrow-down`), and solid icons end in `-solid`.
- **Effect UI has no raw-HTML API.** It has no `innerHTML` equivalent, so icons must arrive as element data (a tag plus attributes) and be built with `h.svg` / `h.path`. There's an icon example in the effect repo's `ai-docs/src/90_ui/07_browser/40_svg.ts`. Every icon, Iconoir included, goes through a conversion step.
- **No build plugin.** Apps don't run a clickboard-ui build step. They do use a bundler (Phase 0.3), so the icon set is chosen with a bundler alias, which is config, not a plugin.
- **View functions can't read services.** In Effect UI only components (`Html.component`) read services or shared values, and most components that draw icons (Button) are view functions. So an icon config can't be an Effect `Layer`.
- **Icons don't change while an app runs**, so choosing them at build time costs nothing.

## The model

### What we ship
- **All of Iconoir** as `clickboard-ui/icons/iconoir`, one ESM export per icon (`Xmark`, `NavArrowDown`, …), converted at our build time.
- **Default icons** for the meanings our components use (26 so far):

  `close`, `check`, `chevronDown`, `chevronUp`, `chevronLeft`, `chevronRight`, `chevronsUpDown`, `minus`, `plus`, `search`, `ellipsis`, `info`, `warning`, `error`, `success`, `external`, `copy`, `menu`, `calendar`, `eye`, `eyeOff`, `spinner`, `grip` (SortableList), `upload` (FileDrop), `sortAscending`, `sortDescending` (DataTable)

- **`Icon(h, { props: { icon, label, size, classes } })`** (`clickboard-ui/icon`), which draws any icon, for the app's own UI too. It follows the call shape in [api-guide.md](../contributing/api-guide.md).
- **A converter** (CLI and function) that turns SVG files or Iconify JSON into our icon data.

### The icon set
Components import their icons by meaning from one module, `clickboard-ui/icon-set`:

```ts
import { close } from "clickboard-ui/icon-set"
Icon(h, { props: { icon: close } })
```

By default that module is our defaults (`clickboard-ui/icons/defaults`, the same file under a second export). An app that wants other icons aliases it to its own module in its bundler config, at build time. That module starts from the defaults and replaces what it wants:

```ts
// src/icons.ts
import type { IconData, IconSet } from "clickboard-ui/icon"
import * as icons from "./icons.ts"
import { NavArrowDown } from "clickboard-ui/icons/iconoir" // from Phase 1

export * from "clickboard-ui/icons/defaults"
export const chevronDown = NavArrowDown // another Iconoir icon
export const check: IconData = myCheck  // the app's own, made with the converter

icons satisfies IconSet // every meaning is there

// vite.config.ts
resolve: { alias: [{ find: /^clickboard-ui\/icon-set$/, replacement: "/src/icons.ts" }] }
```

- The app's module imports icons, not names like `"lucide"`, so the bundler includes only what it imports.
- `IconSet` (in `clickboard-ui/icon`) lists every meaning. `satisfies IconSet` in the app's module catches a missing one.
- One alias covers the client build, server rendering and Vitest, since Vite shares the config. Without the alias, components draw the defaults.
- **Per instance:** a component's `icon` prop overrides the set for that one use.
- **Other libraries:** apps convert their SVGs with the converter. Lucide already uses our data format, so its icon nodes work as they are.
- **New meanings:** when a later component needs a new meaning, it's added to `IconSet` and the defaults. An app's module gets it through `export *`, so it keeps working.

### What gets loaded
- Iconoir icons that neither our components nor the app import are never bundled.
- A component's icons load with that component, from the icon set. A default the app replaces is never bundled, because nothing imports it any more. `pnpm delivery` checks this.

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
- One class, `cb-icon`, with `data-size` (`sm`, `md`, `lg`, default `md`) choosing `--cb-size-icon-sm|md|lg`, which density scales.
- One stroke width token, `--cb-icon-stroke-width` (1.5, Iconoir's own), which themes may change. Thin and bold variants only when a design needs them (the component-token rule).
- `data-kind="fill"` icons are filled with the text color and take no stroke.
- Later, if needed: `vector-effect: non-scaling-stroke` as an option.

### Accessibility
- Decorative by default: `aria-hidden="true"`. Icons inside components are always decorative. (No `focusable="false"`: only old Internet Explorer needed it, and Effect UI doesn't accept it.)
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
