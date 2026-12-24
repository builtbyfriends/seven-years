// The Seven Years tokens as a Doomed design. The values come from the design canvas, in OKLCH.
import { contrast, type Color, type Colors, type Design, defineColor, defineColors, oklch, oklchOver, overrideColor } from "doomed";

/** The hues that a project, a bot or a person can have. `me` is the accent that a person picked. */
export const hues = ["blue", "purple", "cyan", "green", "yellow", "orange", "red", "me"] as const;
export type Hue = (typeof hues)[number];

/** Every gray has this hue and this little chroma, so that it is slightly cool and never blue. */
const [GRAY_HUE, GRAY_CHROMA] = [258, 0.003];
const gray = (light: number, dark: number): Color => ({ light: oklch(light, GRAY_CHROMA, GRAY_HUE), dark: oklch(dark, GRAY_CHROMA, GRAY_HUE) });
const flat = (light: number, dark: number): Color => ({ light: oklch(light, 0, 0), dark: oklch(dark, 0, 0) });

const content = flat(0.985, 0.185);
/** Cards and the composer. In dark mode they are close to the page. */
const card = flat(0.991, 0.23);
/** What floats above the page. */
const raised = flat(0.991, 0.284);
const sidebar = flat(0.954, 0.23);

/**
 * The fills and the lines let what is below them through. Doomed's colors are solid, so they are mixed for each surface.
 * The quiet ones are for the content. The sidebar and what floats have stronger ones.
 */
const linesOver = (below: Color, isQuiet = false) => {
  const over = (light: number, dark: number): Color => ({
    light: oklchOver(0.121, GRAY_CHROMA, GRAY_HUE, light, below.light),
    dark: oklchOver(0.93, GRAY_CHROMA, GRAY_HUE, dark, below.dark),
  });
  return isQuiet
    ? { surface: below, surfaceLow: over(0.025, 0.028), control: over(0.045, 0.06), border: over(0.06, 0.06), borderStrong: over(0.1, 0.1) }
    : { surface: below, control: over(0.08, 0.1), border: over(0.07, 0.08), borderStrong: over(0.15, 0.15) };
};

/** The drawer of a call. It lets more through than the composer in it. */
const drawer = flat(1, 0.225);
/** How much of the color of the call row shows. */
export const CALL_TINT = 0.26;
/** The color that has another strength in each theme at that one alpha. */
const tintOf = ([l, c, h]: readonly number[], light: number, [dl, dc, dh]: readonly number[], dark: number): Color => ({
  light: oklchOver(l!, c!, h!, light / CALL_TINT, drawer.light),
  dark: oklchOver(dl!, dc!, dh!, dark / CALL_TINT, drawer.dark),
});
/** The color of the call row. Every state of the call has its own. */
export const callTint = defineColor("callTint", tintOf([0.2, 0, 0], 0.05, [1, 0, 0], 0.03));
const callOf = (tint: Color, accent = ink): Colors => ({ ...linesOver(card, true), ...colored(accent), control: drawer, custom: [overrideColor(callTint, tint)] });

const ink: Color = { light: oklch(0.28, 0.004, GRAY_HUE), dark: oklch(0.99, GRAY_CHROMA, GRAY_HUE) };
const secondary: Color = {
  light: oklchOver(0.28, 0.004, GRAY_HUE, 0.72, content.light),
  dark: oklchOver(0.99, GRAY_CHROMA, GRAY_HUE, 0.72, content.dark),
};

const soft = {
  blue: { light: oklch(0.589, 0.136, 255.49), dark: oklch(0.619, 0.134, 255.51) },
  purple: { light: oklch(0.549, 0.148, 294.32), dark: oklch(0.594, 0.159, 294.11) },
  cyan: { light: oklch(0.631, 0.081, 180.66), dark: oklch(0.68, 0.087, 180.52) },
  green: { light: oklch(0.632, 0.112, 154.34), dark: oklch(0.66, 0.116, 154.62) },
  yellow: { light: oklch(0.8, 0.104, 90), dark: oklch(0.83, 0.11, 90) },
  orange: { light: oklch(0.645, 0.133, 43.83), dark: oklch(0.67, 0.138, 43.73) },
  red: { light: oklch(0.584, 0.153, 23.74), dark: oklch(0.635, 0.157, 23.73) },
} satisfies Record<Exclude<Hue, "me">, Color>;

/** Lines of code. Small text needs a darker step than an icon. */
export const lineAdded = defineColor("lineAdded", { light: oklch(0.542, 0.088, 154.34), dark: soft.green.dark });
export const lineRemoved = defineColor("lineRemoved", { light: oklch(0.559, 0.147, 23.74), dark: soft.red.dark });

/** The hues for drawings, which can have more than one on the same surface. */
export const paints = defineColors(soft);
/** A bot has one of the fixed hues. Only a person can have the accent. */
export type BotHue = keyof typeof paints;

/** Any hue at one lightness and chroma, so that every accent is equally soft. */
const accentOf = (hue: number): Color => ({ light: oklch(0.62, 0.19, hue), dark: oklch(0.68, 0.19, hue) });

/** The hue of the accent goes from 0 to 360, and every one of them is as soft. */
export const accentStrip = (hue: number): number => oklch(0.66, 0.17, hue);

const mix = (from: number, to: number, part: number): number =>
  [16, 8, 0].reduce((rgb, shift) => rgb | (Math.round(((from >> shift) & 255) * (1 - part) + ((to >> shift) & 255) * part) << shift), 0);

/** A bit more than the 3:1 of the design, for what is behind the tint. */
const LETTER_CONTRAST = 3.2;
/** The color, closer to black or white until a letter in it reads well on its own tint. */
function letterIn(color: number, surface: number, tint: number, towards: number): number {
  const fill = mix(surface, color, tint);
  let part = 0;
  while (part < 1 && contrast(mix(color, towards, part), fill) < LETTER_CONTRAST) part += 0.02;
  return mix(color, towards, part);
}

/** What is in a palette takes its color and its focus ring from it. Its text is for a letter on its tint. */
const colored = (accent: Color) => ({
  accent,
  focusRing: accent,
  text: { light: letterIn(accent.light, 0xf0f0f0, 0.14, 0x000000), dark: letterIn(accent.dark, 0x2a2a2a, 0.18, 0xffffff) },
});

/** The palette `me` for another hue. With `ui.setPalette("me", accentPalette(hue))` it changes while the app runs. */
export const accentPalette = (hue: number): Colors => colored(accentOf(hue));

export interface SevenYearsOptions {
  /** The folder with the fonts of this package, from the folder of `doomed.config.ts`. Without it, text has the computer's font. */
  fonts?: string;
  /** The hue that the person picked, from 0 to 360. It only colors what is theirs. */
  accentHue?: number;
}

/** The accent is ink, so everything is neutral until a palette, or a status, gives it a color. */
export function sevenYears({ fonts, accentHue = 300 }: SevenYearsOptions = {}): Design {
  return {
    theme: "system",
    page: 0,
    // Colored text on its own tint is 3:1.
    minContrast: 3,
    color: {
      background: gray(0.97, 0.177),
      surfaceLow: sidebar,
      surfaceHigh: raised,
      ...linesOver(content),
      text: ink,
      muted: secondary,
      contrast: ink,
      accent: ink,
      focusRing: ink,
      info: secondary,
      warning: soft.orange,
      danger: soft.red,
      success: soft.green,
    },
    customColors: { callTint, lineAdded, lineRemoved, ...paints },
    palettes: {
      ...Object.fromEntries(Object.entries(soft).map(([name, color]) => [name, colored(color)])),
      content: linesOver(content, true),
      card: { ...linesOver(card, true), surfaceHigh: card },
      floating: linesOver(raised),
      sidebar: linesOver(sidebar),
      call: callOf(callTint),
      callMuted: callOf(tintOf([0.8, 0.104, 90], 0.26, [0.83, 0.11, 90], 0.15), soft.yellow),
      callDeafened: callOf(tintOf([0.584, 0.153, 23.74], 0.2, [0.635, 0.157, 23.73], 0.2), soft.red),
      me: accentPalette(accentHue),
    },
    // What floats is frosted, the sidebar shows the desktop, and the content is almost solid.
    glass: {
      surface: { opacity: 0.96, blur: 60, saturate: { light: 0.7, dark: 0.8 } },
      surfaceLow: { opacity: { light: 0.56, dark: 0.5 }, blur: 60, saturate: { light: 0.15, dark: 0.4 }, contrast: { light: 0.55, dark: 1 }, brightness: { light: 1.45, dark: 1 } },
      surfaceHigh: { opacity: 0.85, blur: 48, saturate: { light: 0.7, dark: 0.8 } },
      control: { opacity: { light: 0.72, dark: 0.74 }, blur: 48, saturate: { light: 0.7, dark: 0.8 } },
    },
    space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
    text: { xs: 12, sm: 13, md: 14, lg: 15, xl: 22 },
    radius: { sm: 6, md: 8, lg: 24, full: 999 },
    layout: { sidebar: 248 },
    controls: { focusRing: { glow: 10, opacity: 0.18 } },
    motion: { fast: 100, normal: 200, slow: 300 },
    ...(fonts !== undefined && {
      fonts: {
        sans: { regular: `${fonts}/Inter-Regular.ttf`, bold: `${fonts}/Inter-Medium.ttf` },
        mono: { regular: `${fonts}/JetBrainsMono-Regular.ttf` },
      },
    }),
  };
}
