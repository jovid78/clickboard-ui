// clickboard-ui's default icon for each meaning, from Iconoir 7.12.2
// (xmark, nav-arrow-down, check), converted to icon data. "clickboard-ui/icon-set"
// points here unless an app aliases it (planning/ICONS.md, and the package README).
//
// Iconoir: MIT License, Copyright (c) 2021 Luca Burgio.
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions: The above copyright
// notice and this permission notice shall be included in all copies or
// substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS",
// WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
// TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
// NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
// FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
// TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
// THE USE OR OTHER DEALINGS IN THE SOFTWARE.
import type { IconData } from "../icon.ts"

/** Iconoir `xmark`. */
export const close: IconData = {
  nodes: [["path", {
    d: "M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"
  }]]
}

/** Iconoir `nav-arrow-down`. */
export const chevronDown: IconData = {
  nodes: [["path", { d: "M6 9L12 15L18 9" }]]
}

/** Iconoir `check`. */
export const check: IconData = { nodes: [["path", { d: "M5 13L9 17L19 7" }]] }
