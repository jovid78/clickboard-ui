// Type checks for the call shape in contributing/api-guide.md, for each
// component's tests: `expectTypeOf<ExtraViewFields<ButtonOptions>>().toBeNever()`.

/** Fields a view function's options may have: `props` and `on<Event>`. */
type ViewField = "props" | `on${Uppercase<string>}${string}`

/**
 * Fields a component's options may have: ours, plus `onFailure` and
 * `fallback`, which Effect UI gives every component call.
 */
type ComponentField =
  | "key"
  | "props"
  | "onEmit"
  | "slots"
  | "onFailure"
  | "fallback"

/** The fields of a view function's options that the contract doesn't allow (`never` when there are none). */
export type ExtraViewFields<Options> =
  | Exclude<keyof Options, ViewField>
  | Extract<keyof Options, "onEmit">

/** The fields of a component's options that the contract doesn't allow (`never` when there are none). */
export type ExtraComponentFields<Options> = Exclude<
  keyof Options,
  ComponentField
>
