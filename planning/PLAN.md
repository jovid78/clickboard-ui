# clickboard-ui: plan

A styled component library for [Effect UI](https://github.com/Effect-TS/ui) built on `@effect/ui-kit`, styled with plain CSS and CSS variables.

Status: Phase 0.1 (repo and tooling) is set up. See the [repo README](../README.md).

## Goals, in priority order

1. **Accessible:** as accessible as React Spectrum.
2. **Manageable:** one API shape everywhere, rules that machines enforce, small layers.
3. **Super themable:** as themable as shadcn/ui or more. Every themable value is a token, and every token is also exposed as a CSS variable that apps can read.
4. **Correct:** idiomatic Effect UI and ui-kit, and modern standard CSS.
5. **Agent-assisted development:** tooling like vercel-labs/ui (UI SDK) has, so agents can build clickboard-ui, and build apps and primitives with it. This covers development time only. See [Non-goals](#non-goals).
6. **Complete:** at least shadcn's catalog.

## Decisions so far

| Topic | Decision |
|---|---|
| Name | `clickboard-ui` |
| Underlying components | `@effect/ui-kit`. Wrap it and pin a snapshot; send behavior fixes upstream. Don't rebuild what ui-kit already ships. |
| Markup | clickboard-ui components draw their own markup and styles. They're finished web components for apps, not ui-kit's model where the caller draws the markup. |
| Distribution | A proper component library: a semver package, not shadcn-style copy-paste. It can include higher-level parts like an `AppShell`. |
| Styling | Plain CSS: one stylesheet per component, CSS variables for every token, cascade layers. Apps need no styling tool or build plugin. Chosen over Panda, StyleX and vanilla-extract (see [STYLING.md](STYLING.md)). |
| State ownership | Controlled-only, like ui-kit: the parent owns values and popup `open` state, and components emit events (`Requested*`, `Picked`, `Toggled`, `Moved`, `Committed`, …). Seed props, if any, are named `initial*`. |
| Token format | W3C Design Tokens (DTCG) JSON is the source. It generates `tokens.css` (CSS variables) and TypeScript types. |
| Package | One package, `clickboard-ui` (not scoped). Everything in it is UI. CSS prefix `cb-` / `--cb-`. |
| Release | Nothing is published to npm until `@effect/ui-kit` is. Until then, development uses pinned ui-kit snapshots. |
| Browser support | [Baseline](https://web.dev/baseline) Widely available. `color-mix()`, `@layer`, nesting and `light-dark()` all qualify (`light-dark()` reached it in November 2026). |
| Default theme | Designed by the project owner. Until then, a deliberately plain placeholder theme. |
| Icons | [Iconoir](https://iconoir.com/) (MIT), all of it, one export per icon. Apps pick icons per meaning (`close`, `chevronDown`, …) in an icon config set once at startup. See [ICONS.md](ICONS.md). |
| Docs site | Built with Effect UI and clickboard-ui itself, from Phase 0.6 |
| One styling solution | Plain CSS only. No optional Panda preset or other parallel styling path. |
| Forms | ui-kit's behavior: after a submit, focus moves to the first invalid field. Validation timing uses Effect UI's `Validation` modes (`onSubmit` by default, `onChange`, `onBlur`). |
| Toasts | ui-kit's `Toast` and `Toaster`, styled. No queue of our own. |
| Manual screen-reader testing | VoiceOver on macOS |
| Terminal rendering (OpenTUI) | Out of scope |
| License | MIT. Ideas and patterns from any reference are free to use. Code copied or adapted from Apache-2.0 references (React Spectrum, UI SDK) keeps its Apache-2.0 header and gets a "modified" note. Their license and NOTICE text go in `THIRD_PARTY_LICENSES`, along with the license of every icon set we ship (Iconoir's included). |

## Open decisions

None right now.

## Non-goals

- **Agents operating the UI at runtime.** clickboard-ui ships nothing that runs in a user's app for agents: no agent bridge (`snapshot`, `query`, `act`), no guard marks, no page-level component registry, no MCP server connected to a live page. Agent tooling is for development only: building the library, and building apps and primitives with it.
- **Terminal rendering** (Effect UI's OpenTUI host).
- **Copy-paste distribution.** clickboard-ui is a versioned package, not a shadcn-style registry.
- **Rebuilding ui-kit features.** Where ui-kit has a component or behavior (`Toaster`, `Form`, `Validation`, `DirectionProvider`, …), clickboard-ui styles and composes it.

## References

All cloned into a local references folder, outside this repo.

| Reference | Use it for |
|---|---|
| `effect-ui` (`packages/ui-kit`, `ai-docs`, `packages/ui-devtools`, `packages/tools/ai-docgen`) | The base layer. The source of truth for idioms, testing (`TestHost`, `HtmlPlay`) and state ownership (`ai-docs/src/10_ui/27_state-ownership.ts`). |
| `react-spectrum` | Accessibility ground truth: written specs (`specs/accessibility`), `@react-aria` hooks, hard widgets (date, color, table, tree, drag and drop), i18n, forced-colors visual tests, per-component testers |
| `vercel-labs-ui` (UI SDK) | Agent tooling, the test matrix and CI tiers, the primitive-authoring model, the contributing docs layout |
| `ariakit` | Composable primitives (store, composite, collection), focus edge cases (regression sandboxes), `@ariakit/test`, relative color tokens (`@ariakit/tailwind`) |
| `shadn-ui` | Catalog and composition of styled parts, token vocabulary, styles and themes |
| `park-ui` | A styled catalog on a headless layer: how each component splits into parts and which tokens it needs. Inactive since 2026-02. |
| `ark-ui` | The headless layer under Park UI: its component APIs and Zag.js state machines |
| `base-ui` | ui-kit models many behaviors on it, so its docs explain many ui-kit choices |
| `foldkit` | `devtools-mcp`, as a model for an agent MCP server |

## Architecture

```
tokens (DTCG JSON)                            build time only
  └─ tokens.css + TS types (generated)        shipped
       └─ components (styled ui-kit wrappers, one .css file each)
            └─ composites (AppShell, Sidebar, DialogManager, ThemeProvider)
dev tooling (skills, agent-readable docs, checkers): development time only, nothing in the shipped runtime
test-utils (shared fixtures, checkers, contrast tools)
```

The published package holds the components, their compiled CSS, `tokens.css`, the shipped themes and the token types. The `tokens` workspace package (DTCG source and generator) feeds its build and isn't published separately. Whether anything else is published separately is an [open decision](#open-decisions).

### Theming layers
1. **Primitive tokens:** raw palette, spacing, radii, type scale, motion
2. **Semantic tokens:** `--cb-color-surface`, `--cb-color-fg-muted`, `--cb-color-border-focus`, …, varying by condition
3. **Component tokens:** `--cb-button-bg-hover`, `--cb-dialog-radius`, …
4. **Component CSS:** apps' own CSS on our classes and data attributes, which beats our cascade layers
5. **Per-instance overrides:** `class` and `style` on a component, or a class for one part

The CSS variables are the main theming API, so their names are covered by semver.

Conditions: light and dark (`light-dark()`), `forced-colors`, `prefers-contrast`, `prefers-reduced-motion`, RTL (logical properties) and density (`data-cb-density`). Switch themes at runtime with `data-cb-theme`. Evaluate relative colors and radii, so that changing one brand color rebalances every surface.

### How styles reach the app
Each component module imports its own stylesheet, so the app's bundler includes only the CSS of components it uses. Apps that don't import CSS from JS use `styles.css` or per-component files. Themes, loading, overrides and open points are in [STYLING.md](STYLING.md).

## Icons

We ship all of Iconoir, one export per icon. Components ask for icons by meaning (`close`, `chevronDown`, …). Apps change any of them in an icon config set once at startup, or per instance with an `icon` prop, and bring their own icons through a converter. Size and stroke width come from tokens. Details are in [ICONS.md](ICONS.md).

## Forms

Styled fields show errors correctly in every case: `aria-invalid`, `aria-describedby` and live announcements. They build on ui-kit's `Field`, `Fieldset` and `Form` and Effect UI's `Validation`:
- After a submit, focus moves to the first invalid field (ui-kit `Form`).
- Errors show on submit by default. Fields can use `onChange` or `onBlur` instead (`Validation` modes).

- Server errors (for example "email already taken") come back keyed by field name and go into the same error state as `Validation`'s. Each field shows its own error, and focus moves to the first invalid field, as for client errors. Errors that belong to no field show in a message for the whole form.

## Test matrix

Every component gets every kind of test that's required in its phase. A coverage lint fails CI if one is missing, and it follows the "Required from" column.

| Kind | Tool | Required from | Notes |
|---|---|---|---|
| Behavior | ui-kit `TestHost` / `HtmlPlay`, Vitest | Phase 0 | |
| Browser | Playwright | Phase 0 | Chromium on each PR. WebKit and Firefox on touched specs and nightly. |
| Accessibility | axe, ARIA snapshots, APG pattern checks | Phase 0 | |
| Screen reader (automated) | [`@guidepup/virtual-screen-reader`](https://github.com/guidepup/virtual-screen-reader), as UI SDK uses | Phase 0 | The spoken phrase log is compared per component |
| Screen reader (manual) | VoiceOver on macOS | Phase 0 | Results recorded in each component's accessibility spec |
| Right to left | Playwright | Phase 0 | |
| Server rendering and hydration | Playwright | Phase 0 | Hydration matches, no unstyled or wrong-theme flash, theme applies before first paint |
| Visual regression | Playwright screenshots | Phase 0 | theme × light/dark × LTR/RTL × forced colors |
| Theme contrast | contrast checker in a browser | Phase 0 | Reads computed styles, because `color-mix()` values exist only at runtime. Every shipped theme × light/dark. WCAG 2.x, with APCA as a guide. A version users can run on their own themes ships in 5.3. |
| Focus and target size | custom checks | Phase 0 | focus-visible is always visible; WCAG 2.2 target size |
| Leaks | heap checks (CDP) | Phase 6 | Especially for Effect subscriptions |
| Render counts | count gates | Phase 6 | |
| Bundle size | size budget per component | Phase 6 | |

## Phases

### Phase 0: Prove the foundations
The goal is to show that every system works end to end before adding more components.

**0.1 Repo and tooling**
- A pnpm monorepo with changesets. oxlint and dprint for lint and format, with Effect UI's settings.
- Pin `@effect/ui` and `@effect/ui-kit` to one Effect UI commit's pkg.pr.new snapshot, with a script to bump both and run the whole suite (`pnpm bump-ui-kit`).
- AGENTS.md and `contributing/` (architecture, API rules, code rules, pitfalls), in UI SDK's shape.
- Workspace packages: the published package, `tokens` (DTCG source and generator, build time only), and `test-utils`. See [Architecture](#architecture).

**0.2 Token architecture**
- DTCG JSON in three tiers: primitive, semantic, component.
- Generate `tokens.css`, TypeScript types and a JSON manifest (Style Dictionary or a custom script).
- Define the conditions (color mode, theme, contrast, forced colors, motion, density) and the cascade layer order.
- Prototype relative colors.

**0.3 CSS delivery**
- Minimal apps (Vite, webpack, a server-rendered one, one with no bundler) that install the package and switch themes.
- Measure the CSS size and set a budget. Agree the browser baseline.
- The lints: tokens only in component CSS, no undeclared `--cb-` variables.
- Prove the open points in [STYLING.md](STYLING.md#still-to-prove-phase-03), and document the app setup.

**0.4 The API contract**
- How components take ui-kit's props and emit its events (controlled-only), while drawing their own markup.
- Class names, part names, variant data attributes, component tokens and per-instance overrides: the public styling API each component exposes.
- This is the "one shape everywhere" rule. Every later component copies it.

**0.5 Minimal supporting pieces the pilots need**
- **Icon:** a first version of the icon model in [ICONS.md](ICONS.md), with the icons the pilots use (`close`, `chevronDown`, `check`).
- **Theme attribute:** a small helper that sets `data-cb-theme` and the color mode, including during server rendering. The full ThemeProvider (saving the choice, switching) comes in Phase 4 and builds on it.

**0.6 Three pilot components: Button, Dialog, Select**
Each covers one hard case: a simple element, a popup with focus trapping, and a collection with a listbox. Each ships with:
- a written accessibility spec (React Spectrum's format)
- every test the [test matrix](#test-matrix) requires from Phase 0, including the manual VoiceOver pass
- a docs page and its agent-readable Markdown
- a kitchen-sink page

**0.7 The test harness**
Every kind of test required from Phase 0, plus the coverage lint.

**0.8 Agent conventions v0**
- Internal `write-component` and `review` skills.
- Expert personas: Effect UI, CSS, accessibility.

**Exit criteria:** the three pilots pass every Phase 0 test in CI and the manual VoiceOver pass. A user can install the package and change the theme without touching its source. A new agent session can build a fourth component from the docs alone.

### Phase 1: Style every ui-kit component (~50)
- **1.1 Simple form and display components:** Checkbox, CheckboxGroup, Switch, RadioGroup, Toggle, ToggleGroup, Input, Field, Fieldset, Form, Separator, Progress, Meter, Avatar. They settle the styling conventions.
- **1.2 Popups:** Popover, Tooltip, PreviewCard, Menu, ContextMenu, Menubar, Drawer, AlertDialog, NavigationMenu. They test positioning, the top layer, nesting and dismissal.
- **1.3 Collections and composites:** Combobox, Autocomplete, Tabs, Accordion, Collapsible, Toolbar, ScrollArea, VirtualList, SortableList, NavigationLinks.
- **1.4 Date and number:** Calendar, RangeCalendar, DateField, DatePicker, NumberField, OTPField, Slider. React Spectrum is the reference for i18n and RTL.
- **1.5 Others:** Toast and Toaster, FileDrop, DirectionProvider.
- **1.6 Manual VoiceOver pass** for each group.

Keep a running list of ui-kit gaps and bugs, and send fixes upstream.

**Exit criteria:** every ui-kit component is styled, passes every Phase 0 test kind, and has passed a manual VoiceOver pass.

### Phase 2: Components that are only styling
Card, Badge, Alert, Skeleton, Spinner, Kbd, Empty, Item, ButtonGroup, InputGroup, AspectRatio, Table (static), Link, Heading and Text (typography), and the rest of the icons. Each gets every Phase 0 test kind that applies (at least visual, contrast, axe and focus).

### Phase 3: Missing behavior
New primitives written in ui-kit's style, proposed upstream first.
- **3.1 Medium:** Breadcrumb, Pagination, Resizable, Carousel, Command palette.
- **3.2 Large:** DataTable and Grid (sorting, selection, column resize, virtualization), Tree, ColorPicker, TagGroup and TokenField. The references are React Spectrum and UI SDK.
- **3.3 Charts:** pick a library and theme it with clickboard-ui's tokens.

**Exit criteria:** clickboard-ui matches shadcn's catalog.

### Phase 4: Higher-level components
These compose and style what ui-kit and Effect UI already have.
- **Form helper:** wires Effect Schema validation (`Validation`) into the styled fields and ui-kit `Form`.
- **AppShell, Sidebar, DialogManager:** stacking, plus confirm and prompt helpers.
- **ThemeProvider:** switching themes and saving the choice, built on the Phase 0.5 theme helper, with no flash under server rendering.

### Phase 5: Development tooling for agents
Development time only (see [Non-goals](#non-goals)).
- **5.1 Shipped skill:** teaches people's agents to use the library and build primitives in its style. Install with `npx skills add`.
- **5.2 Agent-readable docs:** a Markdown version of every docs page, plus `LLMS.md`. Build on Effect UI's `ai-docgen`.
- **5.3 Shipped checkers:** APG pattern, direction and contrast checks that users run in their own tests.
- **5.4 Build benchmark (optional):** agents build the same screen with clickboard-ui and with two other libraries. Measure tool calls, tokens, cost and whether the result passes the checkers. This adapts UI SDK's benchmark, which measures agents operating a screen at runtime.

5.1–5.3 can start alongside Phase 1, once the conventions settle.

### Phase 6: Hardening and 1.0
- Run only the specs a change can affect, with test slots for parallel agent sessions (`affected-specs`, `test-slot`).
- Leak specs, render-count gates, size budgets, published performance numbers.
- A theme builder on the docs site that exports DTCG tokens (a Figma sync could come later).
- An API stability policy and migration guide, then release 1.0.

## UI SDK tooling to adopt

| Tool | Where in vercel-labs-ui | Phase |
|---|---|---|
| Agent benchmark (adapted to measure building, not operating) | `benchmarks/agent/` | 5.4 |
| Shipped skill | `packages/core/skills/ui-sdk`, `skills.sh.json` | 5.1 |
| Internal skills (write-code, write-docs, unslop, expert-review) | `.agents/skills/` | 0.8 |
| Expert personas | `.agents/experts/<fw>/`, `.claude/agents/` | 0.8 |
| Shipped checkers (`checkPattern`, `checkDirection`, `checkServer`) | `packages/core/src/testing/` | 0.7, 5.3 |
| Agent-readable Markdown docs | `apps/docs` | 0.6, 5.2 |
| `affected-specs.mjs`, `test-slot.sh` | `scripts/` | 6 |
| Count gates, leak specs, size budget, perf docs | `tests/specs/*.counts.spec.ts`, `tests/perf/`, `size-budget.json` | 6 |
| Kitchen sinks and playground fixtures | `apps/playground/src/fixtures` | 0.6 |
| Lint scripts (comments, coverage, packages, public exports) | `scripts/check-*.mjs` | 0.1, 0.7 |

## Risks

- **`@effect/ui-kit` is version `0.0.0`.** It isn't on npm and changes daily, and our release waits for it. Mitigations: pin snapshots, run the full suite on every bump, and send fixes upstream.
- **Themability vs. accessibility:** custom themes can break contrast and focus visibility. Mitigation: browser-based contrast and focus checks in CI, and a version for users.
- **CSS imports from a package:** loading per component depends on the app's bundler handling `import "./x.css"`, and server rendering needs setup. Mitigations: a `styles.css` fallback and test apps for each setup in Phase 0.3.
- **The styling API is public:** class names, data attributes and CSS variables are covered by semver, so renaming one is a breaking change. Mitigations: lints on names and a public-styling-API snapshot in CI.
- **Scope:** the targets together are years of work. The phase exit criteria keep each phase shippable.
