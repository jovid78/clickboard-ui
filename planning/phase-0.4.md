# Phase 0.4: the API contract

What Phase 0.4 agreed and built. The contract itself is [contributing/api-guide.md](../contributing/api-guide.md). Back to [PLAN.md](PLAN.md#phases).

## In one paragraph

Every clickboard-ui component is called like the ui-kit component it wraps (`props`, `on<Event>` for view functions, `onEmit` and `slots` for components), draws its own markup with `cb-<component>` and `cb-<component>-<part>` classes, and shares one set of `variant`, `tone` and `size` values. Per-instance classes go in `props.classes`, keyed by part. Lints and type tests enforce it, so the pilots in Phase 0.6 start from checks that already run.

**Sources:** Effect UI's guides in the `effect` repo (`ai-docs/src/90_ui`: basics, composition and slots, headless, the kit, and "styling the kit once"), the kit's Button, Dialog and Select, and how Fluid Functionalism wraps the kit. Fluid uses a different call shape per component (flat props for Button, `props` plus `onPick` for Select, flat props plus messages for Dialog). That's what this contract prevents.

## Decisions

| # | Decision | Rather than |
|---|---|---|
| 1 | The kit's call shape: `props`, `on<Event>`, `onEmit`, `slots`, `key` | Flat props, like Fluid Functionalism's Button |
| 2 | Two props, `variant` (`solid`, `soft`, `outline`, `ghost`) and `tone` (`neutral`, `accent`, `danger`), plus `size` (`sm`, `md`, `lg`) | One `variant` with names like `primary` and `destructive` |
| 3 | Unprefixed `data-variant`, `data-tone`, `data-size`: our CSS reads them together with our class | `data-cb-variant`, … |
| 4 | One `props.classes` field, keyed by part, with `root` as a part | A separate `class` or `rootClass`, or app CSS only |
| 5 | Component tokens only when a theme needs one | One token for every themable property up front |
| 6 | `Dialog` (opened from `open`) and `DialogTrigger` (a styled button linked by id), as in the kit. The kit already returns focus and stacks dialogs. | A Dialog that draws its own trigger |
| 7 | A dialog manager (which dialogs are open, queueing, confirm flows) is app state: PLAN.md's DialogManager, Phase 4 | Building it now |
| 8 | `ThemeScope`, a view function that sets the theme and mode attributes on a subtree: PLAN.md's Phase 0.5 theme helper | Raw `data-cb-*` attributes only |
| 9 | `cb-focusable` and `cb-focusable-within` are public | Keeping them internal |

## Deliverables

| # | Deliverable | Where | Status |
|---|---|---|---|
| 1 | The contract | [contributing/api-guide.md](../contributing/api-guide.md) | Done |
| 2 | Shared prop values and the `classes` schema | `packages/clickboard-ui/src/props.ts`, tested in `packages/clickboard-ui/test/props.test.ts` | Done |
| 3 | CSS lint: own classes only, no scale tokens, shared variant values only | `scripts/check-css.mjs` (in `pnpm lint`) | Done |
| 4 | Call-shape type checks for each component's tests | `packages/test-utils/src/contract.ts`, tested in `packages/test-utils/test/contract.test.ts` | Done |
| 5 | Public focus classes | `packages/clickboard-ui/src/base.css` | Done |
| 6 | PLAN.md's browser row points at BROWSERS.md | [PLAN.md](PLAN.md#decisions-so-far) | Done |
