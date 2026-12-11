# Pitfalls

- **Effect UI is experimental.** Its API may change in a minor `effect` release, so `effect` stays on a tilde range (`pnpm lint` checks). Before moving to a new minor, read the `effect` changelog's UI entries and run every check, including `pnpm delivery`.
- **Server rendering needs `ssr.noExternal`.** Apps list `effect` and `clickboard-ui` there, or Node tries to import our `.css` files (see the package README).
- **Older Effect UI examples use `@effect/ui` and `@effect/ui-kit`.** Those packages were never published; the code moved into `effect` 4.2.0 as `effect/ui` and `effect/ui/kit`.
- **Effect 3 examples online don't apply.** Effect UI is on Effect 4.
- **Never set `font-size` on `:root` from a token.** It changes what `rem` means, so compact density shrinks rem sizes twice. Put text sizes on `body`.
- **Lightning CSS rewrites values when minifying** (`0ms` becomes `0s`, `@layer` statements are split). Compare parsed values in tests, not strings. The layer order itself is checked by `scripts/build-css.mjs`.
- **A custom property holding `var()` resolves where it's declared.** That's why alias tokens are declared on every scope element ([tokens.md](tokens.md#why-alias-tokens-are-declared-on-every-scope)).
