# Seven Years

The Seven Years design system in code, built with [Doomed](https://github.com/builtbyfriends/doomed).

| | |
| :--- | :--- |
| [`packages/seven-years`](packages/seven-years/) | The design (colors, type, spacing, glass) and the components |
| [`blood`](blood/) | The same components in [Blood](https://blood-lang.org), for native apps |
| [`examples/seven-years`](examples/seven-years/) | An app made of them: the project chat, its threads as a list and a board, one thread, the library, channels, direct messages, the inbox and the settings |

## Start

You need Bun 1.5 or newer.

```sh
bun run setup   # gets Doomed into vendor/, installs
bun run start   # opens the app
bun run web     # serves it for a browser
bun run test
```

`tools/setup.ts` names the commit of Doomed that is used. A change that isn't in Doomed yet can be added as a patch in `patches/`; setup applies it.

## Licenses

Inter and JetBrains Mono are under the SIL Open Font License, which is beside them in `packages/seven-years/fonts`. The bots are from [Glim](https://github.com/builtbyfriends/glim), under the MIT License, which is beside them in `packages/seven-years/bots`. The icons are our own.
