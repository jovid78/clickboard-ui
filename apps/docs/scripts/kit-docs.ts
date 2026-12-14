// Descriptions for what comes from ui-kit and carries no description there:
// the positioning props a popup spreads in (`Positioning.PositionerFields`),
// the kit's events, and the data attributes our stylesheets select. Taken
// from the kit's module docs. They belong upstream, on the kit's schemas;
// until they're there, the docs read them from here.

/** The positioning props, by name (the kit's `PositionerFields`). */
export const positionerDocs: Readonly<Record<string, string>> = {
  side:
    "The side of the trigger the popup shows on. The component picks the default.",
  align:
    "How the popup lines up with the trigger along that side. Default `center`.",
  sideOffset: "The gap between the trigger and the popup, in pixels.",
  alignOffset:
    "Pixels the popup moves along the side: toward the trigger's other end when aligned to the start or the end, right or down when centered.",
  collisionAvoidance:
    "What happens when the popup doesn't fit. It replaces the component's default as a whole.",
  collisionBoundary: "The area the popup keeps inside. Default: the viewport.",
  collisionPadding: "Pixels kept from the boundary's edges. Default `5`.",
  sticky: "The popup stays in view when the trigger scrolls out of it.",
  arrowPadding:
    "Pixels kept between an arrow and the popup's corners. Default `5`.",
  positionMethod:
    "The CSS position the popup is placed with. Default `absolute`.",
  disableAnchorTracking:
    "Place the popup only when it opens, the window resizes or its own size changes, not when the page scrolls or the trigger moves.",
  anchor:
    "The id of an element, or a rectangle in the viewport, to place the popup against instead of the trigger.",
  topLayer:
    "`false` draws the popup in place instead of in the top layer, so its ancestors' overflow and stacking apply. Default `true`."
}

/** The kit's events, by tag. */
export const eventDocs: Readonly<Record<string, string>> = {
  RequestedOpen: "The user asked to open it. Set `open: true` to open it.",
  RequestedClose: "The user asked to close it. Set `open: false` to close it.",
  Picked:
    "The user picked an item. `value` is the whole new value: one value, or every selected value with `multiple`. A press on an item is followed by `RequestedClose`.",
  Settled: "Its open or close transition ended. `open` says which."
}

/**
 * What each `reason` means, by component, from the kit's docs
 * (`SelectChangeReason`, `DialogDismissReason`). The same value can mean
 * different things: `close-press` is Select's hidden dismiss button but
 * Dialog's close button.
 */
export const reasonDocs: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  Select: {
    "trigger-press": "A press, or Enter or Space, on the trigger.",
    "list-navigation": "ArrowDown or ArrowUp on the closed trigger.",
    "item-press": "An item was picked.",
    "outside-press":
      "A press outside the trigger and the popup, other than on a scrollbar.",
    "escape-key": "Escape in the popup or on the open trigger.",
    "focus-out":
      "Focus left the trigger and the popup, or Shift+Tab in the popup.",
    "close-press":
      "The visually hidden dismiss button a `modal` popup gives screen readers.",
    "cancel-open":
      "The press that opened it was released away from the trigger and the popup.",
    "window-resize": "The window resized while the popup covered the trigger.",
    "none":
      "Typeahead on the closed trigger, autofill, or focus coming back to the trigger while the popup covers it."
  },
  Dialog: {
    "trigger-press": "A press on its open trigger.",
    "outside-press": "A press outside the popup.",
    "escape-key": "Escape.",
    "close-press": "A press on the close button.",
    "focus-out": "Focus left a dialog with `modal: false`.",
    "close-watcher":
      "A close request from the browser, such as Android's back gesture."
  }
}

/** The data attributes our stylesheets select, by name. */
export const attributeDocs: Readonly<Record<string, string>> = {
  "data-variant": "The `variant` prop.",
  "data-tone": "The `tone` prop.",
  "data-size": "The `size` prop.",
  "data-label-hidden": "Present with `hideLabel`.",
  "data-disabled": "Present while disabled.",
  "data-readonly": "Present with `readOnly`.",
  "data-placeholder":
    "Present while nothing is selected and the placeholder shows.",
  "data-popup-open": "Present while the popup is open.",
  "data-highlighted": "Present on the item the keyboard or pointer is on.",
  "data-selected": "Present on selected items.",
  "data-starting-style":
    "Present for the first frame after opening, to animate from.",
  "data-ending-style": "Present while closing, to animate to."
}
