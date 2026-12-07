# Pitfalls

- **ui-kit is a snapshot.** `@effect/ui` and `@effect/ui-kit` must stay on the same Effect UI commit. Change them only with `pnpm bump-ui-kit`; `pnpm lint` fails if the pins differ.
- **Effect 3 examples online don't apply.** Effect UI is on Effect 4.
- **Never set `font-size` on `:root` from a token.** It changes what `rem` means, so compact density shrinks rem sizes twice. Put text sizes on `body`.
- **Lightning CSS rewrites values when minifying** (`0ms` becomes `0s`, `@layer` statements are split). Compare parsed values in tests, not strings. The layer order itself is checked by `scripts/build-css.mjs`.
- **A custom property holding `var()` resolves where it's declared.** That's why alias tokens are declared on every scope element ([tokens.md](tokens.md#why-alias-tokens-are-declared-on-every-scope)).
