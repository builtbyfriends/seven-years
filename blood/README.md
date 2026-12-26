# Seven Years in Blood

The components of Seven Years for apps that Blood's [`ui`](https://github.com/anomalyco/blood) draws.

| | |
| :--- | :--- |
| `seven` | The library. `base` has the look, the type and the icons. `controls`, `talk`, `threads`, `bots` and `phone` have the components. |
| `gallery` | A window with every component, to look at next to the canvas |
| `examples/phone` | An app on a phone, made of the components: 17 screens that open each other |
| `examples/cast` | The bots, servers and logos that the gallery and the example show |
| `fonts` | Inter and JetBrains Mono, under the SIL Open Font License that is beside them |
| `pictures` | The gallery and the phone screens, in light and dark |

Seven Years is a component system and not an app. `seven` has no pages, no data and keeps nothing: an app gives a component what
it shows, and gets a message back. What only one app needs stays in that app.

## Use it

```blood
Dep { name: "seven", source: .Path { path: "../seven" } }
```

From another repository, use the address of this one with a `rev`, the `path` `blood/seven`, and `allow_ffi: true`, which
`load_fonts` needs.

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

Seven things are up to the app. `gallery/main.blood` does them all.

- Call `seven.load_fonts` once, with the folder of the fonts.
- After each step, put `look.live.next(scene)` in `look.live`, and draw again when it `differs`. The focus ring needs it.
- Count `look.live.seconds` up while something works, and start again at `seven.SPINNER_LOOP`. The spinners need it.
- For glass on a Mac, behind the sidebar and in what floats: call `look.on_glass()` when the look is made, and `seven.sidebar_glass(mut window, look, width)`
  before each `present`, with 0 while the sidebar is hidden. Without both the sidebar is one flat color. Give a composer that lies over a chat `behind: .Words`, and `.Covered` while a menu or a dialog is open. Put a `composer_edge` below it.
- For a `lines_field`, such as a `composer_field`: put `seven.Writing.read(scene)` in `look.writing` after each step, let it
  `follow` the field, and move the clipboard for `Copy`, `Cut` and `Paste`.
- For a `code_field`: put `seven.Writing.read(scene)` in `look.writing` too, for the box that is next, and give each change to `edit_code`.
- When `menu_keys`, `model_menu`, `filter_menu` or a `question` sends the row to focus, give it to `ui.Cmds.focus`.

Draw `dialog`, `confirm`, `float_over` and `float_above` last, in a stack that fills the window.

The library has no logos of other companies, because they aren't ours to share. An app gives its own as a `seven.Logo`:
`logo_pixels` turns a picture into one ink for light and for dark, and the app uploads both. Without one, the plain icon shows.

## On a phone

Set `phone: true` in the `Look`. Messages, the composer, the sidebar, thread groups and the bots' costs then have the sizes for a
finger. `seven/phone` has what only a phone has: `phone_bar`, `phone_sidebar`, `board_row`, `bot_row` and
`message_sheet`. Trays that fold, schedules, a bot's costs and the page of a call fit every size, but only their phone pages have
been compared with the design. The app keeps the bars of the phone free, and opens the sheet, because `ui` doesn't tell a long press yet.

`ui` has hosts for iOS and Android. These screens have only been drawn at 390 × 844 on Linux, and never on a phone.

## Run the gallery

Everything here is one workspace, made for Blood 0.0.23. Glorb, which draws the bots, needs access to its repository.

```sh
blood run gallery.main -- --fonts fonts
```

On Linux, a package outside Blood's own repository can't link `ui` yet. There, copy `seven`,
`gallery`, `examples/cast` and `examples/phone` into `pkg/` of a checkout of Blood, and the folders `character`, `sim` and `glass`
of Glorb into `pkg/glorb`. Take the `source` of each dependency out, and copy the grant to the `workspace.blood` there.

A picture instead of a window:

```sh
gallery --page Comments --dark --fonts fonts --headless-render comments.png --frames 3
```

`--tab 3` presses Tab three times. `--at 100,40` puts the pointer there, `--hold` presses it and `--click` clicks.

## Run the example

```sh
blood run phone.main -- --fonts fonts --screen Board
```

The other screens are `Chat`, `Sheet`, `Card`, `Library`, `Bots`, `Bot`, `MakeBot`, `Schedules`, `Schedule`, `Sidebar`, `Inbox`, `Direct`,
`Call` and `Settings`. A picture works as in the gallery.

## What `ui` can't do yet

- Glass: only on a Mac. The sidebar shows the desktop, and only what floats can blur the page behind it, at most eight at a time. `ui` decides how far it blurs (about 25, where the canvas has 48) and how gray it makes it. What floats can't blur something else that floats, so a composer with `behind: .Covered` is solid.
  Elsewhere it is nearly solid.
- On a Mac, `ui` mixes light and macOS then mixes color values, so what lies on the sidebar's glass goes through `glazed`.
- A box has one shadow, so the two of the design are one here.
- Text in a message can't be selected.
- On Linux, a text of several lines is drawn closer together than its line height. `prose` places each line itself, so it isn't.
- On Linux, emoji in reactions come out as empty boxes.
