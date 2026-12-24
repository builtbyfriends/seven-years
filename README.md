# Seven Years

The Seven Years design system in code, built with [Doomed](https://github.com/builtbyfriends/doomed).

| | |
| :--- | :--- |
| [`packages/seven-years`](packages/seven-years/) | The design (colors, type, spacing, glass) and the components |
| [`examples/seven-years`](examples/seven-years/) | The Project chat screen, made of these components |
| `patches/` | Our changes to Doomed that aren't in its main branch yet: the line between two glass panes in a browser ([PR 16](https://github.com/builtbyfriends/doomed/pull/16)) |

## Start

You need Bun 1.5 or newer.

```sh
bun run setup   # gets Doomed into vendor/, adds the patches, installs
bun run start   # opens the app
bun run web     # serves it for a browser
bun run test
```

`tools/setup.ts` names the commit of Doomed that is used. When a patch is merged there, move to that commit and delete the patch.

## Licenses

Inter and JetBrains Mono are under the SIL Open Font License, which is beside them in `packages/seven-years/fonts`. The `inbox` and `new-chat` icons follow [Feather](https://github.com/feathericons/feather) (MIT, © 2013-2023 Cole Bemis).
