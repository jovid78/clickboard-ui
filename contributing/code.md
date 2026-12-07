# Code rules

## TypeScript

- Effect UI's style, formatted by dprint (`dprint.json`) and linted by oxlint (`.oxlintrc.json`, Effect UI's rules without its private plugin).
- Strict settings from `tsconfig.base.json`, including `exactOptionalPropertyTypes`.
- Effect 4 APIs (`Context.Service`, not `Context.Tag`).
- Arrays are typed `Array<T>` / `ReadonlyArray<T>`.
- Type-only imports use inline `type`.

## CSS

Tokens only (`var(--cb-…)`), one file per component, and every file starts with the full `@layer` order. See [planning/STYLING.md](../planning/STYLING.md#rules) and [tokens.md](tokens.md).
