// The app's icon set: clickboard-ui's defaults, with "close" replaced.
// vite.config.ts aliases clickboard-ui/icon-set to this module.
import type { IconData, IconSet } from "clickboard-ui/icon"
// Imports itself, only to type-check the whole module below.
// oxlint-disable-next-line import/no-self-import
import * as icons from "./icons.ts"

export * from "clickboard-ui/icons/defaults"

export const close: IconData = {
  nodes: [["path", { d: "M4 4L20 20M20 4L4 20" }]]
}

// Type-checks that this set has every meaning.
icons satisfies IconSet
