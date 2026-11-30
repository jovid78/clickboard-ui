# clickboard-ui

clickboard-ui is a styled component library for Effect UI (`@effect/ui`). It wraps `@effect/ui-kit`'s headless components, draws its own markup, and styles it with plain CSS and CSS variables. It's one versioned npm package, `clickboard-ui`.

## Priorities, in order

1. Accessible, at React Spectrum's level
2. Manageable: one API shape everywhere, rules that machines enforce, small layers
3. Super themable: every themable value is a token, exposed as a CSS variable
4. Correct: idiomatic Effect UI and ui-kit, modern standard CSS
5. Agent-assisted development (development time only; nothing for agents ships in apps)
6. Complete: at least shadcn's catalog

## Read first

1. [planning/PLAN.md](planning/PLAN.md): decisions, phases and the test matrix
2. [contributing/README.md](contributing/README.md): the repo and how we work

## Rules

- **Don't rebuild ui-kit.** Where ui-kit has a component or behavior, style and compose it. Send behavior fixes upstream.
- **Controlled only**, like ui-kit: the parent owns values and popup `open` state; components emit events.
- **Plain CSS only.** No CSS-in-JS, no Panda, no second styling path. Component CSS uses tokens (`var(--cb-…)`) only. See [planning/STYLING.md](planning/STYLING.md).
- **Discuss first** before changing a public API's name or shape (including class names, data attributes and CSS variables), adding a component or a dependency, or changing a principle.
- **Effect 4**: `Context.Service`, not `Context.Tag`.
- **Commits** are conventional, with a lowercase subject.

## Commands

| Command                     | What it does                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `pnpm install`              | Install. ui-kit comes from a pinned pkg.pr.new snapshot.                             |
| `pnpm check`                | Type-check every package                                                             |
| `pnpm build`                | Build every package (`tsc`, then Lightning CSS for stylesheets)                      |
| `pnpm lint`                 | oxlint, dprint and the package checks                                                |
| `pnpm lint-fix`             | Fix what oxlint and dprint can                                                       |
| `pnpm test`                 | Vitest, once (`pnpm test-watch` to watch)                                            |
| `pnpm bump-ui-kit [commit]` | Move `@effect/ui` and `@effect/ui-kit` to another Effect UI commit and run the suite |

## Layout

```
packages/clickboard-ui   the published package
packages/tokens          DTCG tokens and their generator (private, build time only)
packages/test-utils      fixtures, checkers, contrast tools (private)
apps/                    docs site and playground (from Phase 0.6)
scripts/                 build and lint scripts
planning/                the plan
contributing/            how the repo works
```
