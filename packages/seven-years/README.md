# `@doomed/seven-years`

The Seven Years design system for Doomed: its colors, type and spacing as a `design`, and the components of its screens.

```tsx
// doomed.config.ts
import { sevenYears } from "@doomed/seven-years/design";

export default defineConfig({ design: sevenYears({ fonts: "../../packages/seven-years/fonts" }), ... });
```

[`examples/seven-years`](../../examples/seven-years/) is an app with the project chat, the threads and the library, made of these components.

## Design

- Everything is neutral. `accent` is ink, so a button of Doomed is also neutral.
- A hue comes from a palette: `<Surface palette="blue">`. The hues are `blue`, `purple`, `cyan`, `green`, `yellow`, `orange`, `red`, and `me`, the accent that a person picked (`accentHue`). A palette also gives its color to the focus ring.
- `warning` is orange and means that something needs the person. `info` has no color.
- Fills and lines are mixed for the surface below them. Use the palette `raised` with `color="surfaceHigh"`, and `sidebar` with `color="surfaceLow"`.
- The sidebar, panes, composer and call drawer are glass. In a Mac window, the composer and drawer are still solid. In a browser there is only the page behind them, so give it a background.

## Components

| | |
| :--- | :--- |
| Signs | `Mark`, `StatusMark`, `PriorityMark`, `Spinner`, `NewsDot`, `Branches` |
| Actions | `Button`, `Buttons`, `IconButton` |
| Faces | `Avatar`, `Avatars`, `Bot`, `ProjectTile` |
| Facts | `Chip`, `BotChip`, `PriorityChip`, `FactChip`, `DiffChip`, `DiffStat`, `Tag` |
| Sidebar | `Sidebar`, `RailTile`, `RailLine`, `RailPerson`, `SidebarTitle`, `NavGroup`, `NavRow`, `SidebarAlert` |
| Panes | `Pane`, `Bar`, `Gap`, `Crumbs`, `Tabs`, `Title`, `ViewSwitch` |
| Threads | `ThreadGroup`, `ThreadList`, `ThreadRow`, `Board`, `BoardColumn`, `ThreadCard`, `HiddenColumns`, `HiddenColumn` |
| Lists | `Item`, `PictureTile`, `SideList`, `SideRow` |
| Chat | `Conversation`, `YourMessage`, `BotMessage`, `BotLine`, `Paragraph`, `Points`, `Crew`, `Since`, `CatchUp`, `CatchUpItem`, `Question`, `Composer` |

They have no state. What is open, picked or written is in your feature.

A `Spinner` moves with `seconds`. Add to it with a timer, up to `SPINNER_LOOP`, and use it only for work that goes on now.
