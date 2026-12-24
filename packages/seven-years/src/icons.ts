// The line icons of Seven Years, from the design canvas: a 24 by 24 grid with one weight.
import { registerIcon } from "doomed";
import { circle, linesOf, rect } from "./path";

const STROKE = 1.6;
/** Doomed's icons have a grid of 16. */
const SCALE = 16 / 24;

/** `line` is drawn with the stroke, and `solid` is filled. */
interface Paths {
  line: string;
  solid?: string;
}

/** The queued ring is 8 dashes. */
const dashes = Array.from({ length: 8 }, (_, index) => {
  const [from, to] = [index, index + 0.52].map((at) => (at * Math.PI) / 4) as [number, number];
  const point = (angle: number) => `${(12 + 8 * Math.cos(angle)).toFixed(3)} ${(12 + 8 * Math.sin(angle)).toFixed(3)}`;
  return `M${point(from)}A8 8 0 0 1 ${point(to)}`;
}).join("");

const PATHS = {
  add: { line: "M12 5v14M5 12h14" },
  back: { line: "M19 12H5M11 6l-6 6 6 6" },
  board: { line: `${rect(3, 4, 18, 16, 2)}M9 4v16M15 4v16` },
  bot: { line: `${rect(4, 8, 16, 12, 2)}M12 4v4M9 13v2M15 13v2` },
  channel: { line: "M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" },
  check: { line: "m5 12.5 4.5 4.5L19 7.5" },
  "chevron-down": { line: "m6 9 6 6 6-6" },
  "chevron-left": { line: "m15 6-6 6 6 6" },
  "chevron-right": { line: "m9 6 6 6-6 6" },
  clock: { line: `${circle(12, 12, 9)}M12 7v5l3 2` },
  close: { line: "M6 6l12 12M18 6 6 18" },
  "hang-up": { line: "M3 14.5c0-1 .3-2 1-2.7C6 9.8 8.9 8.8 12 8.8s6 1 8 3c.7.7 1 1.7 1 2.7 0 .8-.7 1.5-1.5 1.4l-3-.5c-.7-.1-1.2-.7-1.2-1.4v-1.6a11 11 0 0 0-6.6 0V14c0 .7-.5 1.3-1.2 1.4l-3 .5C3.7 16 3 15.3 3 14.5z" },
  file: { line: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM14 3v6h6" },
  filter: { line: "M4 6h16M7 12h10M10 18h4" },
  headphones: { line: `M4 15v-3a8 8 0 0 1 16 0v3${rect(3, 14, 4, 6, 1.5)}${rect(17, 14, 4, 6, 1.5)}` },
  "headphones-off": { line: `M4 15v-3a8 8 0 0 1 16 0v3${rect(3, 14, 4, 6, 1.5)}${rect(17, 14, 4, 6, 1.5)}M4 4l16 16` },
  inbox: { line: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Z" },
  link: { line: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" },
  list: { line: "M8 6h12M8 12h12M8 18h12", solid: circle(4, 6, 0.9) + circle(4, 12, 0.9) + circle(4, 18, 0.9) },
  message: { line: "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A1.5 1.5 0 0 1 4 15.5z" },
  mic: { line: `${rect(9, 3, 6, 11, 3)}M5 11a7 7 0 0 0 14 0M12 18v3` },
  "mic-off": { line: "M15 9.5V6a3 3 0 0 0-5.7-1.3M9 9v2a3 3 0 0 0 5 2.2M5 11a7 7 0 0 0 11.5 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3M4 4l16 16" },
  more: { line: "", solid: circle(5, 12, 1.4) + circle(12, 12, 1.4) + circle(19, 12, 1.4) },
  "new-chat": { line: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" },
  "pull-request": { line: `${circle(6, 6, 2)}${circle(6, 18, 2)}${circle(18, 18, 2)}M6 8v8M18 16V9a3 3 0 0 0-3-3h-3` },
  search: { line: `${circle(11, 11, 7)}M20 20l-3.5-3.5` },
  send: { line: "M12 19V5M5 12l7-7 7 7" },
  settings: { line: `${circle(12, 12, 3)}M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4` },
  sidebar: { line: `${rect(3, 4, 18, 16, 2)}M9 4v16` },
  "side-panel": { line: `${rect(3, 4, 18, 16, 2)}M15 4v16` },
  stop: { line: "", solid: rect(7, 7, 10, 10, 2) },
  voice: { line: "M11 5 6 9H3v6h3l5 4ZM15.5 8.5a5 5 0 0 1 0 7" },
  "status-needs": { line: circle(12, 12, 8), solid: circle(12, 12, 3) },
  "status-working": { line: circle(12, 12, 8), solid: "M12 8a4 4 0 0 1 0 8z" },
  "status-queued": { line: dashes },
  "status-done": { line: `${circle(12, 12, 8)}M8.5 12l2.5 2.5 4.5-5` },
  "status-failed": { line: `${circle(12, 12, 8)}M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6` },
} satisfies Record<string, Paths>;

export type SevenYearsIcon = keyof typeof PATHS;
export const iconNames = Object.keys(PATHS) as SevenYearsIcon[];

/** The name in Doomed, which has icons of its own with some of the same names. */
export const icon = (name: SevenYearsIcon): string => `sy-${name}`;

const scaled = (path: string) => linesOf(path).map((line) => line.map((value) => value * SCALE));
for (const [name, { line, solid = "" }] of Object.entries(PATHS) as [SevenYearsIcon, Paths][]) {
  registerIcon(icon(name), [
    ...scaled(line).map((points) => ({ kind: "line" as const, points, stroke: STROKE * SCALE })),
    ...scaled(solid).map((points) => ({ kind: "line" as const, points, stroke: 0.2, fill: true })),
  ]);
}
