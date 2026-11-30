# Pitfalls

- **ui-kit is a snapshot.** `@effect/ui` and `@effect/ui-kit` must stay on the same Effect UI commit. Change them only with `pnpm bump-ui-kit`; `pnpm lint` fails if the pins differ.
- **Effect 3 examples online don't apply.** Effect UI is on Effect 4.
