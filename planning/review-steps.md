# Review steps: Phase 0.2

What needs your review in Phase 0.2, and how to review each part. [phase-0.2.md](phase-0.2.md) explains what was built.

**Status:** steps 1–6 are done. Steps 7–9 wait for the minimal kitchen sink in Phase 0.9 ([PLAN.md](PLAN.md#phases)), since colors and names are judged better on real components.

Plan on about an hour. Steps 1–3 are setup. Steps 4–9 are the review itself, in order of importance. Write down what you'd change as you go; step 10 says how to hand it back.

## 1. Run the checks

From `/Users/jose/projects/clickboard-ui`:

```sh
pnpm install
pnpm lint      # oxlint, dprint, package checks, and the token checks
pnpm check     # types
pnpm test      # 30 tests, including contrast, Field Manual parity and gamut
```

All three should pass. If one fails, stop there and report it.

## 2. Make the screenshots

```sh
pnpm specimen:screenshots
```

This builds the specimen, runs 15 checks in Chromium, and writes 24 screenshots. Every check should show ✓. Then open the gallery:

```sh
open apps/specimen/screenshots/index.html
```

The first time, Playwright may ask you to run `pnpm --filter @clickboard-ui/specimen exec playwright install chromium`.

## 3. Open the specimen

```sh
pnpm specimen
```

Open http://localhost:4178. The controls at the top switch theme, color mode, contrast, density, motion, and single or compare view. Settings stay in the URL, so you can bookmark or share a view.

## 4. Etherfield in light mode: does it look like Field Manual?

This one has to be exact, because clickboard-ui replaces etherfield-ui.

1. Specimen: **Theme etherfield, Color mode light.**
2. Go to **Field Manual parity**. Each row shows Field Manual's own value next to our token. Every pair should look identical.
3. Read `packages/tokens/reports/field-manual.md`. It lists the ΔE for each pair; all 20 should be ✓.
4. Compare with etherfield-ui's playground open side by side. Check the page color, text, red, borders, focus underline, popup shadow, fonts, heading sizes and corner radii.
5. Danger deliberately uses safety-yellow hazard marks instead of red. It's in the "Deliberate differences" list.

**You're deciding:** does anything differ from Field Manual that shouldn't?

## 5. Etherfield dark mode (draft)

Field Manual has no dark mode, so this is a first draft for you to adjust.

1. Specimen: **Theme etherfield, Color mode dark.** Also look at the **compare** view, which shows both themes side by side.
2. Look at the gray scale (ink to paper), the accent (a red lifted so it reads on the slate page), the status colors, and the solid fills with ink text.

**You're deciding:** the overall feel, the page darkness (gray 1–2), how bright the red is (accent 9), and whether solid buttons should have ink or paper text.

**Where to change it:** `packages/tokens/tokens/themes/etherfield/dark.json`. Then run `pnpm tokens`. It tells you if a change breaks contrast.

## 6. Danger: hazard in etherfield, solid in the default theme

Decided in review: etherfield's danger is safety yellow, drawn as hazard marks with ink; the default theme's is solid red. One switch, `danger.style`, picks the style (see [phase-0.2.md](phase-0.2.md#the-danger-switch)).

1. Specimen: etherfield, light, then dark. In **On backgrounds**, look at "On danger", "Text on subtle danger", "A danger alert" and "A field message".
2. Switch to the default theme: the same samples are solid red, with no stripes and no dotted edge.

**You're deciding:** does the yellow read as "danger" in both modes, and are the stripes and the dotted edge right?

**Where to change it:** the colors are `color.danger.*` in `themes/etherfield/color-scales.json` (light) and `dark.json`; the style is `danger.style` in `themes/etherfield/shape.json`.

## 7. Default theme

This is the theme every app gets by default, so it should be neutral and calm.

1. Specimen: **Theme default**, light and dark. Then the compare view.
2. Look at the gray (slightly cool), the blue accent and the four status colors.

**You're deciding:** the accent hue, how cool or warm the gray is, and whether the status colors feel right together.

**Where to change it:** `base/color-scales.json` (light) and `modes/dark.json` (dark).

## 8. Semantic token names (draft)

These names are what components and apps will use. Renaming one after release is a breaking change, so this is the time.

1. Read the table in [phase-0.2.md](phase-0.2.md#semantic-tokens-draft-names).
2. In the specimen, **Semantic colors** shows each token with its description.

**Questions to answer:**
- Are `bg`, `fg`, `border` and `focus` the right groups?
- Is `danger` the right word, or would you rather have `error`? Is `info` needed?
- `bg.tint` and `bg.tint-hover` are Field Manual's translucent washes. Keep that name?
- `border.control` is the 3:1 edge for form controls, and `border.default` is decorative. Is that split clear?
- `bg.surface` vs `bg.subtle`: is the difference clear?
- Is anything missing that you know Field Manual or your apps need? For example selected, disabled or link-visited colors.

**Where to change it:** `base/color-semantic.json` (and the etherfield file of the same name).

## 9. Modes, focus and the rest

Quick checks, each in the specimen:

| Check | How | Expected |
|---|---|---|
| More contrast | Contrast: more | Muted text turns as dark as body text; borders get darker. Also try macOS System Settings > Accessibility > Display > Increase contrast with Contrast: system. |
| Compact density | Density: compact, then **Space and size** | Controls go from 36px to 28px; body text from 16px to 14px |
| Reduced motion | Motion: reduced, then hover the tracks in **Motion** | The dot jumps instead of sliding |
| Focus | Press Tab in **Focus**, in each theme | Default: a blue ring. Etherfield: a red underline with a glow |
| Forced colors | Chrome DevTools > ⋮ > More tools > Rendering > Emulate CSS media feature forced-colors: active | Focus is a system Highlight outline. Or see `forced-colors-*.png`. |
| Relative colors | **Relative colors** section | Both "supported" checks show ✓. The derived swatches (lighter, darker, …) change with the theme. |
| Sizes, type, radii | **Typography**, **Space and size**, **Radius, border, shadow** | Etherfield's values match Field Manual: sizes, heading styles, 2px and 8px corners |
| Contrast numbers | `packages/tokens/reports/contrast.md` | All 248 checks pass |

## 10. Handing it back

Tell me what you'd change. Any of these works:
- **Edit the JSON yourself** and run `pnpm tokens`. It refuses changes that break the rules or contrast, and says why.
- **Describe the change** ("make the dark page warmer", "rename `danger` to `error`") and I'll make it.

Once the scales are approved:
- The JSON files become the source of truth.
- I delete `packages/tokens/scripts/draft-scales.ts`, so the drafts can't be regenerated over your edits by accident.
- I mark the drafts as approved in [phase-0.2.md](phase-0.2.md).

## Checklist

- [x] Checks pass (step 1)
- [x] Browser checks pass and the screenshots look right (step 2)
- [x] Etherfield light matches Field Manual (step 4)
- [x] Etherfield dark reviewed (step 5)
- [x] Danger, hazard and solid, reviewed (step 6)
- [ ] Default theme reviewed (step 7, in 0.9)
- [ ] Semantic names reviewed (step 8, in 0.9)
- [ ] Modes, focus and the rest checked (step 9, in 0.9)
