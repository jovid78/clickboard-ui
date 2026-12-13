# API guide

The one shape every clickboard-ui component follows. Agreed in Phase 0.4 ([planning/phase-0.4.md](../planning/phase-0.4.md)). A change to anything here changes public API: discuss it first (AGENTS.md).

**In one line:** a clickboard-ui component is called exactly like the ui-kit component it wraps, but it draws and styles its own markup, so an app writes `Button(h, { props: { tone: "danger" }, onPress })` and gets a finished button.

## 1. Two kinds of component, as in the kit

| Kind                             | When                                      | How it's called                          | Example                                                    |
| -------------------------------- | ----------------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| **View function**                | No state of its own                       | `Name(h, { props, on<Event> })`          | `Button`, `DialogTrigger`, `Switch`, `Badge`, `ThemeScope` |
| **Component** (`Html.component`) | Owns state, or a frame with content holes | `Name(h, { key, props, onEmit, slots })` | `Dialog`, `Select`, `Tabs`                                 |

A clickboard-ui component is the same kind as the kit component it wraps. One that composes several kit parts and draws a frame (a dialog shell, a card with a header) is a component with slots. Effect UI's own guide draws the same line: slots when the child owns the frame and the parent fills holes.

`h` is passed in, not imported, because it carries the caller's message type (`Html.H<Msg>`): the messages a component's events produce are the caller's. It also lets the same function render in the browser, on the server and in tests.

## 2. The call shape

| Field       | Holds                                                                              | Rule                                                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `props`     | All data: values, `open`, `variant`, `tone`, `size`, `disabled`, labels, `classes` | Schema-typed, so it serializes for server rendering and stories. Never functions or markup.                                                |
| `on<Event>` | A view function's events, one field each                                           | Like the kit: a message value when the event carries nothing (`onPress: Msg`), a function when it does (`onToggle: ({ checked }) => Msg`). |
| `onEmit`    | A component's events, in one record                                                | Event name to message, like the kit: `onEmit: { Picked: ({ value }) => Msg }`.                                                             |
| `slots`     | A component's content holes                                                        | Markup the caller writes with its own `h`, so its messages are the caller's: `slots: { body: [...], footer: [...] }`.                      |
| `key`       | Components only                                                                    | A stable name, never a list index (Effect UI's rule).                                                                                      |
| children    | View functions that are one element                                                | Chained on the result: `Button(h, …).children("Save")`.                                                                                    |

Nothing else goes at the top level: no flat props (`Button(h, { variant, onPress })`). View functions have no `onEmit`, `slots` or `key`; components have no `on<Event>`. Components also take Effect UI's own `onFailure` and `fallback`, which every component call has. Each component's tests check this with `ExtraViewFields` or `ExtraComponentFields` from `@clickboard-ui/test-utils/contract`.

## 3. Controlled only, and event names

- The parent owns every value and every popup's `open`. Components only emit events.
- **Events keep the kit's names** when they pass through unchanged: `RequestedOpen`, `RequestedClose`, `Picked`, `Settled`, `Toggled`. An app that knows the kit knows ours.
- Our own events follow Effect UI's message rule: a past-tense verb first (`Dismissed`, `PressedAction`).
- No seed props, except `initial*` where a component really keeps local state.

## 4. Markup and parts

- Each component's docs open with an **anatomy table**, like the kit's: part, element, what it's for. Every component has a `root` part.
- **Part names are the kit's** where the kit has the part (`trigger`, `popup`, `title`, `close`), so docs and DOM line up.
- **Classes:** the root gets `cb-<component>`, and each part `cb-<component>-<part>`, in kebab case: `cb-button`, `cb-dialog-popup`, `cb-dialog-title`, `cb-select-item`. These classes are public API (semver). A component's stylesheet styles only its own classes (`pnpm lint` checks it).
- **State** comes only from the kit's data attributes (`data-open`, `data-disabled`, `data-checked`, `data-highlighted`, …) and ARIA. Never a second attribute for a state the kit already writes.
- **Icons:** a component draws its icons with `Icon`, imported by meaning from `clickboard-ui/icon-set` (never from the defaults module directly), so an app's icon set replaces them ([ICONS.md](../planning/ICONS.md)). A new meaning goes in `IconSet` and the defaults.
- **Focus:** an element that takes focus gets `cb-focusable`, and a wrapper around an input gets `cb-focusable-within` (from `base.css`). They draw the theme's focus style. They're public, so an app's own controls can use them too.

## 5. Variants, tones and sizes

Three props, with the same names and values on every component that has them, written to data attributes on the root. The values are in `src/props.ts` (`Variant`, `Tone`, `Size`, `defaults`):

| Prop      | Attribute      | Values                              | Default   | Means                                                                       |
| --------- | -------------- | ----------------------------------- | --------- | --------------------------------------------------------------------------- |
| `variant` | `data-variant` | `solid`, `soft`, `outline`, `ghost` | `solid`   | How much it stands out                                                      |
| `tone`    | `data-tone`    | `neutral`, `accent`, `danger`       | `neutral` | What it's about                                                             |
| `size`    | `data-size`    | `sm`, `md`, `lg`                    | `md`      | Control height and text size, from the size tokens; density scales them all |

- `variant` × `tone` gives 12 combinations without 12 names. A destructive action is `tone: "danger"`, and the theme's `danger.style` switch decides whether that's solid red or yellow hazard.
- Each component lists the values it supports. A component's docs may change a default.
- More tones (like `success`) are added to `props.ts` only when a component needs them. That's a public API change.
- The attributes are unprefixed, like the kit's own (`data-open`). Our CSS always reads them together with our class (`.cb-button[data-variant="outline"]`), so they can't clash. The `data-cb-` prefix is for the theme and mode attributes, which apps set on their own elements.
- `pnpm lint` checks that component CSS selects only these values.

## 6. Component tokens

- Named `--cb-<component>-<property>`, with a state or variant suffix when needed: `--cb-button-radius`, `--cb-button-height-md`, `--cb-dialog-width`.
- They live in the DTCG source, in the component tier, and point at semantic tokens. Themes change them there.
- **Only when a theme needs one.** A component token is added when a theme wants to change something the semantic tokens don't cover (etherfield's square buttons, for example). Otherwise component CSS uses semantic tokens directly. Its default is the semantic token it replaces, so adding one later changes nothing for anyone.
- Component CSS never uses scale steps (`--cb-color-gray-7`), only semantic and component tokens. `pnpm lint` checks it.

## 7. Changing one instance

| Need                            | How                                                                                                                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A class on the root or any part | `props.classes: { root: "wide", popup: "narrow", title: "sr-only" }`, keyed by the part names in the anatomy table. The same field on every component. It adds to our classes, never replaces them. The schema is `Classes([...parts])` from `src/props.ts`. |
| A token for one subtree         | Set the variable on any element, in app CSS: `.checkout { --cb-button-radius: 0 }`. Variables cascade, so only that subtree changes.                                                                                                                         |
| A theme or mode for one subtree | `ThemeScope(h, { props: { theme: "etherfield", colorMode: "dark", density: "compact" } }).children(…)`. On `<html>`, which is outside the view, set the `data-cb-*` attributes directly.                                                                     |
| Anything else                   | App CSS on our classes and attributes. App CSS outside a layer beats all of clickboard-ui ([STYLING.md](../planning/STYLING.md)).                                                                                                                            |

View functions return an element builder, so Effect UI also lets callers chain `.class(…)` on them. That works, but the docs teach `props.classes`, so components and view functions read the same.

## 8. Worked examples (the Phase 0.6 pilots)

**Button**, a view function:

```ts
Button(h, {
  props: { variant: "outline", tone: "danger" },
  onPress: Msg.PressedDelete()
})
  .children("Delete project")
// <button class="cb-button cb-focusable" data-variant="outline" data-tone="danger" data-size="md">
```

**Dialog**, a component with slots, and **DialogTrigger**, a view function. As in the kit, they're two pieces: the dialog opens from `open` in the model and draws no trigger of its own. clickboard-ui draws the backdrop, popup, title and close button; the caller fills the holes:

```ts
DialogTrigger(h, { props: { open: model.renaming, popupId: "rename" }, onPress: Msg.RequestedRename({ open: true }) })
  .children("Rename")

Dialog(h, {
  key: "rename",
  props: { id: "rename", open: model.renaming, title: "Rename note", description: "Names show in the sidebar." },
  onEmit: {
    RequestedOpen: () => Msg.RequestedRename({ open: true }),
    RequestedClose: () => Msg.RequestedRename({ open: false }),
    Settled: () => undefined
  },
  slots: {
    body: [TextField(h, { … })],
    footer: [Button(h, { props: { tone: "accent" }, onPress: Msg.SubmittedRename() }).children("Save")]
  }
})
```

- **Dialog props:** `open`, `title`, and optionally `id`, `description`, `closeLabel` (default `Close`), `hideClose` (no close button; Escape still asks to close, so put the way out in `footer`), `modal`, `disablePointerDismissal`, `openMethod` and `classes`. The events are the kit's, passed on unchanged: `RequestedOpen`, `RequestedClose` (with its `reason`) and `Settled`. Slots: `body` and `footer`.
- **DialogTrigger props:** `open` (for `aria-expanded`, which the kit requires) and `popupId`, plus Button's `variant`, `tone`, `size`, `disabled` and `classes`. `onPress` is a message or a function of the press; store `press.method` and pass it as the dialog's `openMethod`, so a touch open doesn't raise the on-screen keyboard.
- **Any control, anywhere:** a `DialogTrigger` whose `popupId` is the dialog's `id` gets `aria-expanded`, and focus returns to it on close (the kit's wiring).
- **Opened by code, with no trigger:** set `open: true`. On close, focus returns to whatever had focus before it opened (the kit does this).
- **Several dialogs:** the kit stacks them. A dialog opened inside another is nested, two side by side stack by open order, and only the top one hears Escape and outside presses.
- Dialog parts: `root`, `backdrop`, `viewport`, `popup`, `header`, `title`, `description`, `body`, `footer`, `close`, with classes `cb-dialog-*`. DialogTrigger is a Button with the kit's trigger wiring, so it renders `cb-button cb-dialog-trigger` and takes Button's `variant`, `tone` and `size`.
- Which dialogs are open, queueing and "confirm, then continue" flows are app state. The DialogManager in Phase 4 helps with them.

**Select**, a component with data-driven items:

```ts
Select(h, {
  key: "theme",
  props: {
    label: "Theme",
    value: model.theme,
    open: model.themeOpen,
    items: [{ value: "light", label: "Light" }, {
      value: "dark",
      label: "Dark"
    }]
  },
  onEmit: {
    RequestedOpen: () => Msg.RequestedThemeMenu({ open: true }),
    RequestedClose: () => Msg.RequestedThemeMenu({ open: false }),
    Picked: ({ value }) => Msg.PickedTheme({ theme: String(value) }),
    Settled: () => undefined
  }
})
```

- **Select props:** `label` (required: it names the trigger), `open`, `items` (`{ value, label, disabled? }`, in the order drawn), and optionally `value`, `placeholder`, `size`, `hideLabel` and `classes`. The kit's own, passed through under its names: `multiple`, `disabled`, `readOnly`, `required`, `name`, `form`, `autoComplete`, `id`, `modal`, `dismissLabel`, `alignItemWithTrigger`, and the positioning fields (`side`, `align`, offsets, collisions). The events are the kit's, passed on unchanged: `RequestedOpen` and `RequestedClose` (with the `reason`), `Picked` (the whole new value) and `Settled`. A pick is followed by `RequestedClose` with reason `item-press`, except in a `multiple` select.
- **`hideLabel`** hides the label on screen only. Screen readers and voice control still name the trigger by it. Use it where the context makes the meaning clear, such as a toolbar.
- Select parts: `root`, `label`, `trigger`, `value`, `icon`, `positioner`, `popup`, `item`, `item-text`, `item-indicator`, `scroll-up-arrow`, `scroll-down-arrow`, with classes `cb-select-*`. The popup is always drawn, as a closed popover while the select is closed. By default it opens over the trigger, the selected item over the trigger's text; it falls back to below the trigger when there isn't room.
- Not yet: groups and separators (to come, without breaking changes), and help and error text, which belong to the Field component.

## 9. What machines check

| Rule                                                                           | Check                                                                                                                     |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| A stylesheet styles only its component's classes                               | `scripts/check-css.mjs` (`pnpm lint`). The component is the file's first path segment under `src/`; `base.css` is exempt. |
| No scale tokens in component CSS                                               | `scripts/check-css.mjs`                                                                                                   |
| `data-variant`, `data-tone`, `data-size` select only the shared values         | `scripts/check-css.mjs`, reading `src/props.ts`                                                                           |
| The shared values and `classes` shape                                          | `packages/clickboard-ui/test/props.test.ts`                                                                               |
| Options have only the call-shape fields                                        | Each component's tests, with `ExtraViewFields` / `ExtraComponentFields` (`pnpm check` type-checks them)                   |
| The root has `cb-<component>` and the prop attributes; each part has its class | Each component's tests, from Phase 0.7                                                                                    |
