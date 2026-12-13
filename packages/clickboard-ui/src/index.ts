// The package root: the token helpers only. Components are imported from
// their own paths (clickboard-ui/button, clickboard-ui/dialog, …), never from
// here, so the root isn't a barrel of every component.
export {
  type ThemeName,
  themes,
  type TokenName,
  vars
} from "./generated/vars.ts"
