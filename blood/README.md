# Seven Years in Blood

The components of Seven Years for apps that Blood's [`ui`](https://github.com/anomalyco/blood) draws.

| | |
| :--- | :--- |
| `seven` | The library. `base` has the look, the type and the icons. `controls`, `talk`, `threads`, `bots` and `phone` have the components. |
| `gallery` | A window with every component, to look at next to the canvas |
| `fonts` | Inter and JetBrains Mono, under the SIL Open Font License that is beside them |
| `pictures` | The gallery and the phone screens, in light and dark |

## Use it

```blood
Dep { name: "seven", source: .Path { path: "../seven" } }
```

```blood
let look = seven.Look.new(dark, 300.0) // the hue of the accent that the person picked

seven.dialog(mut v, look, "invite", 520.0, .Close) { v =>
    seven.dialog_title(mut v, look, "Invite people")
    seven.panel(mut v, look, "body") { v => … }
    seven.dialog_actions(mut v) { v =>
        seven.button(mut v, look, look.base, "send", "Send invite", seven.Button { kind: .Solid }, .Some(.Send))
    }
}
```

Most components take the `Ground` they lie on, such as `look.page`, `look.tray` or `look.base`. It has the colors that can be
read there.

Four things are up to the app. `gallery/main.blood` does them all.

- Call `seven.load_fonts` once, with the folder of the fonts.
- After each step, put `seven.Live.read(scene, seconds)` in `look.live`, and draw again when it `differs`. The focus ring needs it.
- Count `seconds` up while something works, and start again at `seven.SPINNER_LOOP`. The spinners need it.
- When `menu_keys` or `model_menu` sends the row to focus, give it to `ui.Cmds.focus`.

Draw `dialog`, `confirm`, `float_over` and `float_above` last, in a stack that fills the window.

The library has no logos of other companies, because they aren't ours to share. An app gives its own as a `seven.Logo`:
`logo_pixels` turns a picture into one ink for light and for dark, and the app uploads both. Without one, the plain icon shows.

## On a phone

Set `phone: true` in the `Look`. Messages, the composer, the sidebar, thread groups and the bots' costs then have the sizes for a
finger. `seven/phone` has what only a phone has: `phone_bar`, `phone_sidebar`, `inbox_row`, `board_row`, `bot_row` and
`message_sheet`. Trays that fold, schedules, a bot's costs and the page of a call fit every size, but only their phone pages have
been compared with the design. The app keeps the bars of the phone free, and opens the sheet, because `ui` doesn't tell a long press yet.

`ui` has hosts for iOS and Android. These screens have only been drawn at 390 × 844 on Linux, and never on a phone.

## Run the gallery

The package is made for Blood 0.0.23.

```sh
cd gallery
blood run gallery.main -- --fonts ../fonts
```

This has not been tried on a Mac yet. On Linux, a package outside Blood's own repository can't link `ui` yet. There, copy `seven` and `gallery` into `pkg/` of a
checkout of Blood, and the folders `character`, `sim` and `glass` of Glorb into `pkg/glorb`. Take the `source` of each
dependency out, and move the grants to `workspace.blood`.

A picture instead of a window:

```sh
gallery --page Comments --dark --fonts ../fonts --headless-render comments.png --frames 3
```

`--phone Chat` opens a window as large as a phone. The other screens are `Sheet`, `Board`, `Card`, `Library`, `Bots`, `Bot`,
`MakeBot`, `Schedules`, `Schedule`, `Sidebar`, `Inbox`, `Direct`, `Call` and `Settings`.
`--tab 3` presses Tab three times. `--at 100,40` puts the pointer there, `--hold` presses it and `--click` clicks.

## What `ui` can't do yet

- Glass: only what floats can blur what is behind it, only on a Mac, and at most eight at a time. Elsewhere it is nearly solid.
- A box has one shadow, so the two of the design are one here.
- Text in a message can't be selected.
- On Linux, a text of several lines is drawn closer together than its line height. `prose` places each line itself, so it isn't.
- On Linux, emoji in reactions come out as empty boxes.
