# Supported browsers

Which browsers clickboard-ui supports, and which CSS it may use. The target itself is the `browserslist` field in this folder's `package.json`.

## The target: Baseline Widely available

`"browserslist": ["baseline widely available"]`: every feature that has worked in all major browsers for at least 30 months. In December 2026 that means:

| Browser            | Oldest supported |
| ------------------ | ---------------- |
| Chrome, Edge       | 125              |
| Firefox            | 127              |
| Safari, iOS Safari | 17.5             |

The list moves forward on its own as time passes (run `npx update-browserslist-db@latest` to refresh the data). Lightning CSS compiles our CSS for these browsers, so syntax they lack (nesting, for example) is rewritten at build time.

## The exception: color

Color features may be used once they are **Baseline Newly available**, that is, when every current major browser supports them, without waiting the 30 months. They include:

- `oklch()` and `oklab()`
- `color-mix()`
- `light-dark()`
- relative color syntax (`oklch(from var(--cb-color-accent-9) l c h / 50%)`)

**Why:** color is the core of theming. Tokens and component CSS mix colors from CSS variables, whose values are known only at runtime, so a build tool can't compute fallbacks for them. Writing fallbacks by hand would double every color rule for a few old browsers.

**What it costs:** in a browser that's inside the target but lacks a color feature, rules that use it are dropped and colors fall back to inherited or initial values. In December 2026 this affects relative color syntax only: Firefox 127 and Safari 17.5–17.6 lack it, since it needs Firefox 128 and Safari 18.

**How it's enforced:**

- `scripts/build-css.mjs` tells Lightning CSS never to rewrite color syntax (`exclude: Features.Colors`), and to rewrite everything else for the target.
- The browser checks run in Chromium, Firefox and WebKit.

## Changing this

The target and this exception are a project decision ([AGENTS.md](../../AGENTS.md): discuss first). If either changes, update `browserslist`, the `exclude` in `scripts/build-css.mjs` and this file together.
