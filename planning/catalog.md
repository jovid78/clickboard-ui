# Catalog target

clickboard-ui aims for at least every component that [Fluid Functionalism](https://github.com/timhanlon/fluid-functionalism-foldkit) (its `registry/effect-ui`) and [Ariakit](https://github.com/ariakit/ariakit) (`@ariakit/react` and the styled `@ariakit/ui`) have, combined. Local clones: see [references.md](../contributing/references.md). The phases in [PLAN.md](PLAN.md) add more on top, such as Alert, Pagination and Tree.

Taken from the clones on 2026-12-07. When either catalog grows, add the new components here.

## Components

✓ means that catalog has it. A name in the column is that catalog's own name, where it differs.

| Component | Fluid Functionalism | Ariakit |
|---|---|---|
| **Actions** | | |
| Button | ✓ | ✓ |
| Copy button | ✓ | ✓ |
| Toolbar | | ✓ |
| **Forms** | | |
| Field (label, description, message) | field, input-field, input-message | form |
| Input | ✓ | ✓ |
| Input group | ✓ | |
| Input with copy | input-copy | |
| Textarea | ✓ | |
| Checkbox | ✓ | ✓ |
| Checkbox group | ✓ | |
| Radio group | ✓ | radio |
| Switch | ✓ | |
| Slider | ✓ | ✓ |
| Select | ✓ | ✓ |
| Combobox | ✓ | ✓ |
| Tag input | | tag |
| Color picker | ✓ | |
| Calendar | ✓ | |
| Date picker | ✓ | |
| **Overlays** | | |
| Dialog | ✓ | ✓ |
| Confirmation dialog | confirmation | |
| Settings dialog | ✓ | |
| Mobile drawer | ✓ | |
| Popover | popup | ✓ |
| Hovercard | | ✓ |
| Tooltip | ✓ | ✓ |
| Menu | dropdown | menu |
| Context menu | ✓ | |
| Menubar | | ✓ |
| Command menu | ✓ | |
| **Navigation** | | |
| Tabs | ✓ | tab |
| Breadcrumb | ✓ | ✓ |
| Link | | ✓ |
| Nav | | ✓ |
| Table of contents | | toc |
| Sidebar (menu, search field, workspace header, user footer, inset top bar) | sidebar-* | |
| App shell | sidebar-app | shell |
| **Display** | | |
| Accordion and disclosure | accordion | disclosure |
| Card | ✓ | |
| Elevated surface | elevated | |
| Avatar | | ✓ |
| Badge | ✓ | ✓ |
| Banner | ✓ | |
| Filter chips | ✓ | |
| Kbd | key-cap | kbd |
| Progress | | ✓ |
| Skeleton | | ✓ |
| Separator | | ✓ |
| List | | ✓ |
| Table | ✓ | ✓ |
| Data table | ✓ | |
| Carousel | carousel-dots | carousel |
| Scroll area | ✓ | |
| File thumbnail | ✓ | |
| Drag and drop | ✓ | |
| Icons | ✓ | |
| **Text** | | |
| Heading | | ✓ |
| Text and truncated text | | text, truncated-text |
| Prose | | ✓ |
| Code | | ✓ |
| Code block | ✓ | ✓ |
| Visually hidden | | ✓ |
| **Chat and agents** | | |
| Chat message | ✓ | |
| Message scroller | ✓ | |
| Ask-user questions | ask-user-questions | |
| Queued stack | ✓ | |
| Thinking indicator | ✓ | |
| Thinking steps | ✓ | |

## Not components

These are building blocks, not components to ship. ui-kit covers the behavior ones; the rest are internal to their library.

- Ariakit: collection, composite, command (button behavior on any element), focusable, focus-trap, group, portal, role, store; and in `@ariakit/ui` frame, slot-frame, text-frame, layer, glider and option.
- Fluid Functionalism: dom-mount, svg and playground-controls.
