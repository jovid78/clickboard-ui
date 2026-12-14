# clickboard-ui

A styled, accessible component library for [Effect UI](https://effect.website) (`effect/ui`), built on its headless kit (`effect/ui/kit`) and styled with plain CSS. It needs `effect` 4.2 (`~4.2.1`): Effect UI is experimental and may change in minor releases, so each minor version is adopted deliberately.

Not released yet.

## Loading the CSS

Apps use a bundler: package paths like `clickboard-ui/tokens.css` resolve through the package's exports, not to files at those paths. Every page needs the tokens and the base styles. Components bring their own CSS.

**With Vite, or a framework built on it** (the default): import the tokens, the base styles and any theme once, in your entry. Each component imports its own stylesheet, so the bundler includes CSS only for the components you use, and splits it per route along with the JavaScript.

```ts
import "clickboard-ui/tokens.css"
import "clickboard-ui/base.css"
import "clickboard-ui/themes/etherfield.css" // only the themes you offer
```

**Server rendering with Effect UI** (`effect/ui/html/HtmlServerVite`): the same imports, plus one line in `vite.config.ts`, because Node can't import `.css` files itself. Bundle clickboard-ui into the server build, with `effect` so both share one copy:

```ts
export default defineConfig({
  plugins: [plugin({ entry: "/src/entry.server.ts" })],
  ssr: { noExternal: ["effect", "clickboard-ui"] }
})
```

Prerendered pages link the CSS and arrive styled before any JavaScript runs.

**Loading the CSS yourself** (a CSS bundler such as Lightning CSS, or `<link>` tags): import the modules from `clickboard-ui/no-css/…`, which don't import stylesheets, and load either everything or one file per component:

```css
/* everything */
@import "clickboard-ui/styles.css";
@import "clickboard-ui/themes/etherfield.css";

/* or only what you use */
@import "clickboard-ui/tokens.css";
@import "clickboard-ui/base.css";
@import "clickboard-ui/css/<component>.css";
```

**Themes and modes:** set `data-cb-theme`, `data-cb-color-mode` (`light` or `dark`) or `data-cb-density` on `<html>`. Rarely, part of a page needs its own theme, such as a preview pane. For that, use `ThemeScope`:

```ts
import { ThemeScope } from "clickboard-ui/theme-scope"

ThemeScope(h, { props: { theme: "etherfield", colorMode: "dark" } }).children(
  Hero(h)
)
```

Contrast (`data-cb-contrast`) and motion (`data-cb-motion`) apply to the whole page, so they go on `<html>` only.

**Customizing:** change tokens first, then themes, then classes. [The styling guide](docs/guides/styling.md) explains each, and lists every token and attribute. It ships in the package too, at `node_modules/clickboard-ui/docs/guides/styling.md`.

**Supported browsers:** [BROWSERS.md](BROWSERS.md).

## Icons

Components draw icons by meaning (`close`, `chevronDown`, `check`, …), from the module `clickboard-ui/icon-set`. The defaults are [Iconoir](https://iconoir.com) icons. To use other icons, point that module at your own in your bundler's config. Your module starts from the defaults and replaces what you want:

```ts
// src/icons.ts
import type { IconData, IconSet } from "clickboard-ui/icon"
import * as icons from "./icons.ts"

export * from "clickboard-ui/icons/defaults"
export const close: IconData = {
  nodes: [["path", { d: "M4 4L20 20M20 4L4 20" }]]
}

icons satisfies IconSet // checks that every meaning is there
```

```ts
// vite.config.ts (Vitest and server rendering use it too)
export default defineConfig({
  resolve: {
    alias: [{ find: /^clickboard-ui\/icon-set$/, replacement: "/src/icons.ts" }]
  }
})
```

Other bundlers have the same setting (`resolve.alias` in webpack and Rspack, `alias` in esbuild). The icons you replace aren't bundled. Without the alias, components draw the defaults.

`Icon` draws an icon in your own UI too. It's decorative unless you give it a `label`:

```ts
import { Icon } from "clickboard-ui/icon"
import { check } from "clickboard-ui/icon-set"

Icon(h, { props: { icon: check, size: "sm" } })
```
