// Button: the kit's Button, drawn and styled (contributing/api-guide.md).
// A view function: no state, no key. Chain the label: Button(h, …).children("Save").
import "./button.css"
import { Schema } from "effect"
import { Button as KitButton, type ButtonElement } from "effect/ui/kit"
import { Classes, defaults, Size, Tone, Variant } from "./props.ts"

export const ButtonProps = Schema.Struct({
  /** How much it stands out. Default `solid`. */
  variant: Schema.optionalKey(Variant),
  /** What it's about. Default `neutral`. `danger` follows the theme's `danger.style`. */
  tone: Schema.optionalKey(Tone),
  /** Default `md`. */
  size: Schema.optionalKey(Size),
  /** Sends no press, and is dimmed. */
  disabled: Schema.optionalKey(Schema.Boolean),
  /** Keeps a disabled button in the tab order (`aria-disabled`), for a busy state. */
  focusableWhenDisabled: Schema.optionalKey(Schema.Boolean),
  /** The native button type. Default `button`, so it submits a form only when it says so. */
  type: Schema.optionalKey(Schema.Literals(["button", "submit", "reset"])),
  classes: Schema.optionalKey(Classes([]))
})
export type ButtonProps = typeof ButtonProps.Type

/**
 * A button. Its label is its children; an icon-only button needs an
 * `aria-label`: `Button(h, …).attr("aria-label", "Close").children(Icon(h, …))`.
 *
 * ```ts
 * Button(h, { props: { variant: "outline", tone: "danger" }, onPress: Msg.PressedDelete() })
 *   .children("Delete project")
 * ```
 */
export const Button = <Msg>(
  h: { readonly button: ButtonElement<Msg> },
  options: {
    readonly props?: ButtonProps | undefined
    /** The message a press sends: a click, Space or Enter. */
    readonly onPress?: NoInfer<Msg> | undefined
  } = {}
): ButtonElement<Msg> => {
  const props = options.props ?? {}
  return KitButton(h, {
    props: {
      disabled: props.disabled,
      focusableWhenDisabled: props.focusableWhenDisabled,
      type: props.type
    },
    onPress: options.onPress
  })
    .class("cb-button", "cb-focusable", props.classes?.root)
    .attrs({
      "data-variant": props.variant ?? defaults.variant,
      "data-tone": props.tone ?? defaults.tone,
      "data-size": props.size ?? defaults.size
    })
}
