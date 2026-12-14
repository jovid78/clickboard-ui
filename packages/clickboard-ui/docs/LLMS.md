# clickboard-ui

A styled, accessible component library for Effect UI (`effect/ui`). It wraps ui-kit's headless components (`effect/ui/kit`), draws their markup, and styles it with plain CSS and CSS variables. It needs `effect` `~4.2.1`.

These docs ship with the package, so they match the installed version. Read this file first, then only the pages of the components you use. Don't read the compiled JavaScript in `dist/`: these pages and the `.d.ts` types are the API.

## Setup

Import the tokens and the base styles once, in the app's entry, and any theme you offer. Each component imports its own stylesheet, so the bundler includes CSS only for the components you use.

```ts
import "clickboard-ui/tokens.css"
import "clickboard-ui/base.css"
import "clickboard-ui/themes/etherfield.css" // only the themes you offer
```

With Effect UI server rendering (`effect/ui/html/HtmlServerVite`), also bundle clickboard-ui into the server build: `ssr: { noExternal: ["effect", "clickboard-ui"] }` in `vite.config.ts`.

Themes and modes are attributes on `<html>`: `data-cb-theme`, `data-cb-color-mode` (`light` or `dark`) and `data-cb-density`. Set them once there. `ThemeScope` (`clickboard-ui/theme-scope`) gives part of a page its own theme, which is rarely needed.

## Rules

- **Import each component from its own path:** `import { Select } from "clickboard-ui/select"`. The package root exports only the token helpers (`vars`, `themes`).
- **Controlled only.** The parent owns every value and every popup's `open`, in its model. Components emit events that ask for a change; the parent stores it and passes it back.
- **Two call shapes, as in ui-kit.** A view function (no state of its own): `Button(h, { props, onPress })`, with children chained: `.children("Save")`. A component: `Select(h, { key, props, onEmit, slots })`, where `key` is a stable name and `onEmit` maps each event to a message.
- **All data goes in `props`.** Props are Schema-typed: values, `open`, `variant`, `tone`, `size`, labels, `classes`. Never functions or markup; markup goes in `slots`.
- **Events keep ui-kit's names:** `RequestedOpen`, `RequestedClose` (with a `reason`), `Picked`, `Settled`.
- **Shared props:** `variant` (`solid`, `soft`, `outline`, `ghost`), `tone` (`neutral`, `accent`, `danger`) and `size` (`sm`, `md`, `lg`) mean the same on every component that has them.
- **Restyling, in this order:** tokens (`--cb-…` variables, on `:root` or on any element), then `props.classes` for one instance, then CSS for the `cb-` part classes for every instance. Use `var(--cb-…)` values and no `!important`. Read [the styling guide](guides/styling.md) before writing CSS.
- **Every control has a name.** A select always has a `label` (`hideLabel` hides it on screen only); an icon-only button needs an `aria-label`.

## Guides

- [Styling](guides/styling.md): How to change how components look: tokens first, then themes, then classes, and which tokens there are.

## Components

- [Button](components/button.md): Run an action with a press.
- [Dialog, DialogTrigger](components/dialog.md): A window over the page that asks for the user's attention, such as a form or a confirmation.
- [Select](components/select.md): Choose one option, or several, from a popup list.
