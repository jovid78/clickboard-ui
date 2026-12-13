# clickboard-ui

clickboard-ui is a styled component library for Effect UI (`effect/ui`, part of the `effect` package). It wraps ui-kit's headless components (`effect/ui/kit`), draws its own markup, and styles it with plain CSS and CSS variables. It's one versioned npm package, `clickboard-ui`.

## Priorities, in order

1. Accessible, at React Spectrum's level
2. Manageable: one API shape everywhere, rules that machines enforce, small layers
3. Super themable and flexible: every themable value is a token, exposed as a CSS variable, and style choices are token switches, so very different looks share one library
4. Correct: idiomatic Effect UI and ui-kit, modern standard CSS
5. Agent-assisted development (development time only; nothing for agents ships in apps)
6. Complete: at least Fluid Functionalism's and Ariakit's catalogs combined ([planning/catalog.md](planning/catalog.md))

## Read first

1. [planning/PLAN.md](planning/PLAN.md): decisions, phases and the test matrix
2. [contributing/README.md](contributing/README.md): the repo and how we work
3. [contributing/references.md](contributing/references.md): the outside repos to read, and where their local clones are

## Rules

- **Don't rebuild ui-kit.** Where ui-kit has a component or behavior, style and compose it. Send behavior fixes upstream, to [Effect-TS/effect](https://github.com/Effect-TS/effect).
- **Controlled only**, like ui-kit: the parent owns values and popup `open` state; components emit events.
- **Plain CSS only.** No CSS-in-JS, no Panda, no second styling path. Component CSS uses tokens (`var(--cb-…)`) only; `pnpm lint` checks it. See [planning/STYLING.md](planning/STYLING.md).
- **Tokens** are DTCG JSON in `packages/tokens/tokens/`. Never edit `packages/clickboard-ui/src/generated/`; run `pnpm tokens`. See [contributing/tokens.md](contributing/tokens.md).
- **Discuss first** before changing a public API's name or shape (including class names, data attributes and CSS variables), adding a component or a dependency, or changing a principle.
- **Effect 4**: `Context.Service`, not `Context.Tag`.
- **Demo pages** (the kitchen sink, samples, later the docs site) show one color mode at a time, light or dark, with a light/dark toggle on the page. Don't put the two modes side by side. Themes may still sit side by side.
- **Commits** are conventional, with a lowercase subject.

## Commands

| Command                     | What it does                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm install`              | Install                                                                                                |
| `pnpm check`                | Type-check every package                                                                               |
| `pnpm build`                | Build every package (`tsc`, then Lightning CSS for stylesheets)                                        |
| `pnpm lint`                 | oxlint, dprint and the package checks                                                                  |
| `pnpm lint-fix`             | Fix what oxlint and dprint can                                                                         |
| `pnpm test`                 | Vitest, once (`pnpm test-watch` to watch)                                                              |
| `pnpm tokens`               | Validate the DTCG tokens and write the generated CSS, types, manifest and reports                      |
| `pnpm specimen`             | The token specimen page at http://localhost:4178                                                       |
| `pnpm specimen:screenshots` | Browser checks and screenshots of every theme and mode                                                 |
| `pnpm delivery`             | Pack the package, install it in the test apps, and check CSS delivery in 3 browsers                    |
| `pnpm kitchen-sink`         | Every component in every variant and theme, at http://localhost:4180, and a sample app at /sample.html |

## Layout

```
packages/clickboard-ui   the published package
packages/tokens          DTCG tokens and their generator (private, build time only)
apps/specimen            the token specimen (Phase 0.2 review)
apps/delivery            CSS delivery test apps and checks (Phase 0.3)
apps/kitchen-sink        every component in every variant and theme, and sample app pages (from Phase 0.6)
packages/test-utils      fixtures, checkers, contrast tools (private)
apps/                    the specimen now; docs site and playground from Phase 0.6
scripts/                 build and lint scripts
specs/accessibility      each component's accessibility spec (React Spectrum's format) and VoiceOver results
planning/                the plan
contributing/            how the repo works
```
