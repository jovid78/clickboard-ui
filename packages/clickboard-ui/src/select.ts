// Select: the kit's Select, drawn and styled (contributing/api-guide.md).
// A component with data-driven items and no slots: it draws the label, the
// trigger (the selected label and a chevron) and a popup with one item per
// option, the selected ones checked. The parent owns `open` and `value`.
import "./select.css"
import { check, chevronDown } from "clickboard-ui/icon-set"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import {
  Positioning,
  Select as KitSelect,
  SelectEvents,
  SelectItem,
  SelectValue
} from "effect/ui/kit"
import { Icon } from "./icon.ts"
import { Classes, defaults, Size } from "./props.ts"

const parts = [
  "label",
  "trigger",
  "value",
  "icon",
  "positioner",
  "popup",
  "item",
  "item-text",
  "item-indicator",
  "scroll-up-arrow",
  "scroll-down-arrow"
] as const

export const SelectProps = Schema.Struct({
  /** The label that names the trigger. Always required, so a select is never nameless. */
  label: Schema.String,
  /** Hide the label on screen. Screen readers and voice control still use it. */
  hideLabel: Schema.optionalKey(Schema.Boolean),
  /** Whether the popup shows. The parent owns it and stores what the events ask for. */
  open: Schema.Boolean,
  /** Every option, `{ value, label, disabled? }`, in the order they're drawn. */
  items: Schema.Array(SelectItem),
  /** The selected value, or values with `multiple`. `null` or left out: none. */
  value: Schema.optionalKey(SelectValue),
  /** The trigger's text while nothing is selected. */
  placeholder: Schema.optionalKey(Schema.String),
  /** As Button's. Default `md`. */
  size: Schema.optionalKey(Size),
  /** More than one item can be selected; picking one leaves the popup open. */
  multiple: Schema.optionalKey(Schema.Boolean),
  /** Doesn't open or take focus, and is dimmed. */
  disabled: Schema.optionalKey(Schema.Boolean),
  /** Opens and can be browsed, but not changed. */
  readOnly: Schema.optionalKey(Schema.Boolean),
  /** A form can't be submitted while nothing is selected. */
  required: Schema.optionalKey(Schema.Boolean),
  /** The form field's name: the value is submitted with the form. */
  name: Schema.optionalKey(Schema.String),
  /** The `id` of the form the value belongs to, when the select is drawn outside it. */
  form: Schema.optionalKey(Schema.String),
  /** The browser's autofill hint, such as `country`. */
  autoComplete: Schema.optionalKey(Schema.String),
  /** The trigger's `id`. Generated when left out. */
  id: Schema.optionalKey(Schema.String),
  /** `true` (default): while open, the page doesn't scroll and screen readers see only the select. */
  modal: Schema.optionalKey(Schema.Boolean),
  /** The name of the hidden dismiss button a modal popup gives screen readers. Default `Dismiss`. */
  dismissLabel: Schema.optionalKey(Schema.String),
  /** `true` (default): the popup covers the trigger, the selected item over its text. */
  alignItemWithTrigger: Schema.optionalKey(Schema.Boolean),
  // Where the popup goes when it isn't aligned with the trigger: side, align,
  // offsets and collisions, as in the kit.
  ...Positioning.PositionerFields,
  classes: Schema.optionalKey(Classes(parts))
})
export type SelectProps = typeof SelectProps.Type

/**
 * A select. Its events are the kit's: `RequestedOpen` and `RequestedClose`
 * (with the reason), `Picked` (the whole new value) and `Settled`.
 *
 * ```ts
 * Select(h, {
 *   key: "theme",
 *   props: { label: "Theme", open: model.themeOpen, value: model.theme, items: themes },
 *   onEmit: {
 *     RequestedOpen: () => Msg.ThemeMenu({ open: true }),
 *     RequestedClose: () => Msg.ThemeMenu({ open: false }),
 *     Picked: ({ value }) => Msg.PickedTheme({ theme: String(value) }),
 *     Settled: () => undefined
 *   }
 * })
 * ```
 */
export const Select = Html.component({
  name: "Select",
  props: SelectProps,
  model: Schema.Null,
  message: SelectEvents,
  events: SelectEvents
}).make({
  init: () => null,
  // Pass the kit's events on to the parent, unchanged.
  update: ($, event) => $.emit(event),
  view: (h) => {
    const { label, hideLabel, size, classes = {}, ...kitProps } = h.props
    return KitSelect(h, {
      props: kitProps,
      onEmit: (event) => event,
      view: (select) =>
        h.div
          .class("cb-select", classes.root)
          .attr("data-size", size ?? defaults.size)
          .attr("data-label-hidden", hideLabel === true ? "" : undefined)
          .children(
            select.label(h.div.class("cb-select-label", classes.label))
              .children(label),
            select.trigger(
              h.button.class(
                "cb-select-trigger",
                "cb-focusable",
                classes.trigger
              )
            ).children(
              select.value(h.span.class("cb-select-value", classes.value)),
              select.icon(h.span.class("cb-select-icon", classes.icon))
                .children(Icon(h, { props: { icon: chevronDown } }))
            ),
            select.positioner(
              h.div.class("cb-select-positioner", classes.positioner)
            ).children(
              select.popup(h.div.class("cb-select-popup", classes.popup))
                .children(
                  select.scrollUpArrow({
                    element: h.div.class(
                      "cb-select-scroll-up-arrow",
                      classes["scroll-up-arrow"]
                    )
                  })?.children(Icon(h, { props: { icon: chevronDown } })),
                  ...kitProps.items.map(({ label, value }) =>
                    select.item({
                      element: h.div.class("cb-select-item", classes.item),
                      value
                    }).children(
                      select.itemText(
                        h.div.class("cb-select-item-text", classes["item-text"])
                      ).children(label),
                      select.itemIndicator({
                        element: h.span.class(
                          "cb-select-item-indicator",
                          classes["item-indicator"]
                        ),
                        value
                      })?.children(Icon(h, { props: { icon: check } }))
                    )
                  ),
                  select.scrollDownArrow({
                    element: h.div.class(
                      "cb-select-scroll-down-arrow",
                      classes["scroll-down-arrow"]
                    )
                  })?.children(Icon(h, { props: { icon: chevronDown } }))
                )
            )
          )
    })
  }
})
