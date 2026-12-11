import { describe, expect, it } from "vitest"
import { RESOLVER } from "../src/generate.ts"
import {
  layerOf,
  loadSystem,
  merge,
  type System,
  type Token,
  validate
} from "../src/model.ts"

const system = loadSystem(RESOLVER)

const token = (
  name: string,
  type: Token["type"],
  value: unknown,
  extra: Partial<Token> = {}
): Token => ({
  name,
  type,
  value,
  description: undefined,
  extension: undefined,
  file: "test",
  ...extra
})

const set = (...tokens: ReadonlyArray<Token>) =>
  new Map(tokens.map((t) => [t.name, t]))
const red = { colorSpace: "oklch", components: [0.5, 0.2, 30] }

const fails = (changed: Partial<System>, message: RegExp) =>
  expect(() => validate({ ...system, ...changed })).toThrow(message)

describe("layers", () => {
  it("sorts tokens into layers", () => {
    expect(layerOf("color.gray.11")).toBe("scale")
    expect(layerOf("color.fg.muted")).toBe("semantic")
    expect(layerOf("size.control.md")).toBe("density")
    expect(layerOf("font.size.md")).toBe("density")
    expect(layerOf("font.family.body")).toBe("theme")
    expect(layerOf("motion.duration.fast")).toBe("motion")
  })
})

describe("validation", () => {
  it("accepts the shipped tokens", () => {
    expect(() => validate(system)).not.toThrow()
  })

  it("rejects a dark set that changes a semantic token", () => {
    fails({
      dark: merge(
        system.dark,
        set(token("color.fg.muted", "color", "{color.gray.12}"))
      )
    }, /color-mode dark: color\.fg\.muted is in the semantic layer/)
  })

  it("rejects a density set that changes a color", () => {
    fails({
      compact: merge(system.compact, set(token("color.gray.1", "color", red)))
    }, /density compact: color\.gray\.1 is in the scale layer/)
  })

  it("rejects a contrast set that changes a scale step", () => {
    fails(
      { contrastMore: set(token("color.gray.11", "color", red)) },
      /contrast more: color\.gray\.11 is in the scale layer/
    )
  })

  it("rejects a theme's contrast set that changes a scale step", () => {
    const theme = {
      name: "t",
      light: new Map(),
      dark: new Map(),
      contrastMore: set(token("color.gray.11", "color", red))
    }
    fails(
      { themes: [theme] },
      /theme t contrast more: color\.gray\.11 is in the scale layer/
    )
  })

  it("rejects a theme that changes density or motion tokens", () => {
    const theme = {
      name: "t",
      light: set(
        token("size.control.md", "dimension", { value: 3, unit: "rem" })
      ),
      dark: new Map(),
      contrastMore: new Map()
    }
    fails(
      { themes: [theme] },
      /theme t: size\.control\.md is in the density layer/
    )
  })

  it("rejects a theme with a light scale value but no dark one", () => {
    const theme = {
      name: "t",
      light: set(token("color.gray.5", "color", red)),
      dark: new Map(),
      contrastMore: new Map()
    }
    fails(
      { themes: [theme] },
      /theme t: sets light values but no dark value for color\.gray\.5/
    )
  })

  it("rejects unknown tokens outside a theme's own namespace", () => {
    const theme = {
      name: "t",
      light: set(
        token("color.bg.new", "color", "{color.gray.1}"),
        token("t.color.ok", "color", red)
      ),
      dark: new Map(),
      contrastMore: new Map()
    }
    fails({ themes: [theme] }, /theme t: color\.bg\.new isn't a base token/)
  })

  it("rejects a type change", () => {
    fails(
      { compact: set(token("size.choice", "number", 1)) },
      /size\.choice is number, but the base token is dimension/
    )
  })

  it("rejects a semantic color that holds a value instead of a reference", () => {
    fails({
      base: merge(system.base, set(token("color.fg.muted", "color", red)))
    }, /semantic color color\.fg\.muted must point at a scale step/)
  })

  it("rejects references to missing tokens and cycles", () => {
    fails({
      base: merge(
        system.base,
        set(token("color.bg.canvas", "color", "{color.nope.1}"))
      )
    }, /points at color\.nope\.1, which doesn't exist/)
    fails(
      {
        base: merge(
          system.base,
          set(
            token("color.bg.canvas", "color", "{color.bg.subtle}"),
            token("color.bg.subtle", "color", "{color.bg.canvas}")
          )
        )
      },
      /reference cycle/
    )
  })

  it("rejects a scale with a missing step", () => {
    const base = new Map(system.base)
    base.delete("color.info.7")
    fails({ base }, /color\.info is missing step 7/)
  })

  it("rejects a switch value it doesn't know", () => {
    fails({
      base: merge(
        system.base,
        set(token("danger.style", "keyword", "stripes"))
      )
    }, /danger\.style must be one of solid, hazard/)
  })

  it("rejects a keyword token that isn't a switch", () => {
    fails({
      base: merge(system.base, set(token("radius.style", "keyword", "round")))
    }, /radius\.style can't be a keyword/)
  })
})
