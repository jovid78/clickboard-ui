# Code rules

## TypeScript

- Effect UI's style, formatted by dprint (`dprint.json`) and linted by oxlint (`.oxlintrc.json`, Effect UI's rules without its private plugin).
- Strict settings from `tsconfig.base.json`, including `exactOptionalPropertyTypes`.
- Effect 4 APIs (`Context.Service`, not `Context.Tag`).
- Arrays are typed `Array<T>` / `ReadonlyArray<T>`.
- Type-only imports use inline `type`.

## CSS

_Phase 0.2–0.3._ Tokens only, one file per component, cascade layers. See [planning/STYLING.md](../planning/STYLING.md#rules).
