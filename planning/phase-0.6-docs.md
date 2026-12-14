# Phase 0.6: Docs pages, agent-readable Markdown and navigation components

The docs part of Phase 0.6: one docs page per pilot, the Markdown agents read, the docs site that shows them, and the two navigation components the site needs. Back to [PLAN.md](PLAN.md#phases).

## In one paragraph

Each component's docs page is one Markdown file, written by hand, with islands (`::Example{…}`, `::Props{…}`) where generated parts go. A deterministic script, `pnpm generate-docs`, reads the components' schemas and writes the tables, then writes two outputs: Markdown for agents, shipped in the package with an `LLMS.md` index, and the data the docs site renders. The site is an Effect UI app that renders the same Markdown with Effect UI's own Markdown pipeline (`effect/ui/html/Markdown`, `MarkdownVite`), runs the examples live, and prerenders to static files for Cloudflare. `SideNav` and `OnThisPage` are built to the library's full standard but start in the site; they move into the package once two apps have used them.

## Decisions

| # | Decision | Rather than |
|---|---|---|
| 1 | Pages are plain Markdown, with Effect UI's island directives for generated parts and live examples | MDX (means JSX and React) |
| 2 | Examples are real `.ts` files next to the page, numbered and opening with a `@title` comment, as in Effect's `ai-docs`. `pnpm check` type-checks them. | Code blocks typed into the page, which go stale |
| 3 | Props, events, classes, data attributes and tokens tables come from the code. Props, types and events from the components' schemas, loaded at runtime; descriptions from the JSDoc on each schema field, which editors also show on hover; parts from `classes`; data attributes and tokens from the component's stylesheet. ui-kit's own fields and events have no descriptions yet, so `apps/docs/scripts/kit-docs.ts` holds them, copied from the kit's module docs, until they're added upstream. A prop, event, reason or attribute without a description fails the check. | Tables written by hand; Schema `description` annotations (editors don't show them, and every JSDoc would move); TypeScript 7's checker API (marked unstable) |
| 4 | `pnpm generate-docs` (not `pnpm docs`, which is a pnpm command) is deterministic, with no inference. Its output is committed, and `pnpm lint` runs `pnpm generate-docs --check`, which fails when the committed docs differ from what the code generates. Packing regenerates them, so the tarball always matches its code. | Generating at build time only, uncommitted |
| 5 | The package ships `docs/LLMS.md` (setup, rules, one line per component) and `docs/components/<name>.md`. The name follows Effect's `LLMS.md`. | `llms.txt` (UI SDK's name) |
| 6 | Our own small generator, following `ai-docgen`'s conventions | Depending on `@effect/ai-docgen`, which is private |
| 7 | The site is an Effect UI app in `apps/docs`, using `effect/ui/html/Markdown` and `MarkdownVite` (in effect 4.2.1), with server rendering to prerender static pages. No new dependency. | Foldkit: it now points new projects to Effect UI, and its packages need effect 4.1 |
| 8 | Static files deployed to Cloudflare Workers as static assets, from CI. Not in this phase's first pass: the deploy waits for a go-ahead. | Cloudflare Pages |
| 9 | Every page has one outline, checked by the generator: title and description, live demo, import, usage, anatomy, props, events, examples, styling, accessibility | Free-form pages |
| 10 | `SideNav` and `OnThisPage` are library components, built to the full standard (api-guide shape, `cb-` classes, tokens only, tests, accessibility spec, kitchen sink) but kept in `apps/docs/src/components/` until they graduate | Building them into the package at once (fixes the API before use), or as site code with a lower bar (a rewrite later) |
| 11 | Graduation: both components are used by the docs site and a sample app page with no workarounds, match the api-guide and pass VoiceOver. Then they move to the package, its exports, budgets and delivery checks, after a yes on the final API. | |
| 12 | The sidebar is a `<nav>` of nested link lists with collapsible sections (`NavigationLinks` and `Collapsible` from the kit), not an ARIA tree | `role="tree"`, which is for app widgets like file explorers |
| 13 | Header, footer and page frame stay site code | Library components now (the Phase 4 AppShell covers them) |
| 14 | Anatomy tables have a Class column, which the generator fills from the code; Styling has no separate Classes table | A Classes table that repeats the part list |
| 15 | One styling guide (`content/guides/styling.md`, shipped as `docs/guides/styling.md`) says how to customize, in order: tokens, themes, `classes`, part classes. Its token reference is generated from the token manifest. Component pages link it, and so do `LLMS.md`, the README and the JSDoc of `classes` and `ThemeScope`. | The same explanation repeated on every component page; `planning/STYLING.md`, which is for contributors |

## The two navigation components

| Component | Call | Props | Events | Built on |
|---|---|---|---|---|
| `SideNav` | `SideNav(h, { props, onToggle })` | `label` (the landmark's name), `sections: { id, title, items: { href, label }[] }[]`, `current` (an `href`), `open` (section ids), `classes` | `onToggle: ({ id, open }) => Msg` | `NavigationLinks`, `Collapsible` |
| `OnThisPage` | `OnThisPage(h, { props })` | `label` (default "On this page"), `items: { id, label, level }[]`, `current` (a heading id), `classes` | None: the links are `#id` links | `NavigationLinks`; the current item gets `aria-current="location"` |

Both are controlled. A `Mount` helper next to `OnThisPage` watches the page's headings and sends the parent the id of the one being read, so the parent can pass `current`. It graduates with the component. `SideNav` is not the catalog's Sidebar (an app sidebar with a workspace header and a user footer), which stays in Phase 4.

## Deliverables

| # | Deliverable | Where | Status |
|---|---|---|---|
| 1 | This plan | `planning/phase-0.6-docs.md` | Done |
| 2 | The generator and its check | `apps/docs/scripts/`, `pnpm generate-docs`, `--check` in `pnpm lint`, regenerated on `prepack` | Done |
| 3 | Prop and event descriptions | JSDoc in `button.ts`, `dialog.ts`, `select.ts`; ui-kit's in `apps/docs/scripts/kit-docs.ts` | Done |
| 4 | The three pilot pages and their examples; a test renders every example and plays each usage example | `apps/docs/content/components/`, `apps/docs/test/examples.test.ts` | Done |
| 5 | Agent Markdown in the package | `packages/clickboard-ui/docs/LLMS.md`, `docs/components/*.md`; `pnpm delivery` checks the tarball has them | Done |
| 5b | The styling guide, with its generated token reference; descriptions for the 13 semantic tokens that had none | `apps/docs/content/guides/styling.md`, `packages/clickboard-ui/docs/guides/styling.md` | Done |
| 6 | `SideNav` and `OnThisPage`, with tests, specs and kitchen-sink entries | `apps/docs/src/components/`, `specs/accessibility/` | |
| 7 | The docs site: header, footer, page frame, the three pages, light/dark toggle, prerendering | `apps/docs` | |
| 8 | A sample app page that uses both components | `apps/kitchen-sink` | |
| 9 | The graduation check | | |
| 10 | Cloudflare deploy | CI | Waits for a go-ahead |

## Open items

1. **Popups inside a `ThemeScope`.** If ui-kit moves a popup (the select list, the dialog) out of the subtree, the popup doesn't get the scope's theme or the CSS scoped to it. ThemeScope is rarely needed, so this doesn't block 0.6. Check it before the Phase 4 ThemeProvider.
2. **README links on npm.** The package has no `repository` field, so npm can't resolve the README's relative links (`BROWSERS.md`, `docs/guides/styling.md`). Add it when the repository is public.
