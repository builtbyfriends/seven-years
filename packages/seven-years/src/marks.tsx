// Small signs: icons, dots, the state of a thread, and the spinner.
import { Canvas, type CanvasColor, type Drawing, Icon, type Ink, type Node, Stack } from "doomed";
import { icon, type SevenYearsIcon } from "./icons";

export interface MarkProps {
  key?: string | number;
  name: SevenYearsIcon;
  size?: 12 | 16 | 20;
  color?: Ink;
  /** Only for an icon that stands alone. */
  label?: string;
}

export const Mark = ({ name, ...props }: MarkProps) => <Icon name={icon(name)} {...props} />;

/** Holds a row open to an exact height, or keeps a small space in a row. It shows nothing. */
export const Strut = ({ width = 1, height = 1 }: { key?: string | number; width?: number; height?: number }) => (
  <Canvas plain label="" width={width} height={height} shapes={[]} />
);

export interface BranchesProps {
  /** How high each row is. */
  rows: readonly number[];
  children?: Node;
}

/** Rows that belong to what is above them, each on an arm of one line. */
export const Branches = ({ rows, children }: BranchesProps) => (
  <Stack direction="row" gap="none" backdrop={() => branches(rows)}>
    <Strut width={24} />
    <Stack width="fill" gap="none">
      {children}
    </Stack>
  </Stack>
);

const [TRUNK, ARM, CORNER] = [15.5, 8, 6];
function branches(rows: readonly number[]): Drawing[] {
  let top = 0;
  const arms = rows.map((height): Drawing => {
    const middle = Math.round(top + height / 2) + 0.5;
    top += height;
    const turn = [0, 0.25, 0.5, 0.75, 1].flatMap((part) => {
      const angle = (part * Math.PI) / 2;
      return [TRUNK + CORNER * (1 - Math.cos(angle)), middle - CORNER * (1 - Math.sin(angle))];
    });
    return { points: [...turn, TRUNK + ARM, middle], stroke: 1, color: "borderStrong" };
  });
  const last = top - (rows.at(-1) ?? 0) / 2 - CORNER;
  return [{ points: [TRUNK, 0, TRUNK, last], stroke: 1, color: "borderStrong" }, ...arms];
}

export type News = "unread" | "needs";
export const newsColor = { unread: "muted", needs: "warning" } as const satisfies Record<News, CanvasColor>;
export const newsLabel: Record<News, string> = { unread: "Unread", needs: "Needs you" };

/** Something new, without a number. Orange only when it waits for the person. */
export const NewsDot = ({ news }: { key?: string | number; news: News }) => (
  <Canvas plain label={newsLabel[news]} width={6} height={16} shapes={[{ circle: true, x: 3, y: 8, radius: 3, color: newsColor[news] }]} />
);

export type Status = "needs" | "working" | "queued" | "done" | "failed";
export const statusLabel: Record<Status, string> = { needs: "Needs you", working: "Working", queued: "Queued", done: "Done", failed: "Failed" };
const STATUS_COLOR: Record<Status, Ink> = { needs: "warning", working: "muted", queued: "muted", done: "success", failed: "danger" };

/** The state of a group, or of one thread. One thread that works has the `Spinner`, when there is a `seconds`. */
export const StatusMark = ({ status, seconds }: { key?: string | number; status: Status; seconds?: number }) =>
  status === "working" && seconds !== undefined ? <Spinner seconds={seconds} /> : <Mark name={`status-${status}`} color={STATUS_COLOR[status]} label={statusLabel[status]} />;

export type Priority = "none" | "low" | "medium" | "high" | "urgent";
export const priorityLabel: Record<Priority, string> = { none: "No priority", low: "Low", medium: "Medium", high: "High", urgent: "Urgent" };
const BARS: readonly { x: number; height: number }[] = [
  { x: 1.5, height: 5 },
  { x: 6.5, height: 8.5 },
  { x: 11.5, height: 12 },
];
const BARS_ON: Record<Exclude<Priority, "none" | "urgent">, number> = { low: 1, medium: 2, high: 3 };

/** Three bars, or an orange tile when it is urgent. */
export function PriorityMark({ priority }: { key?: string | number; priority: Priority }) {
  const bar = (x: number, y: number, height: number, alpha = 1): Drawing => ({ box: true, x, y, width: 3, height, radius: Math.min(1, height / 2), color: "muted", alpha });
  const shapes: Drawing[] =
    priority === "urgent"
      ? [
          { box: true, x: 1, y: 1, width: 14, height: 14, radius: 4, color: "warning" },
          { box: true, x: 7.1, y: 4, width: 1.8, height: 5.2, radius: 0.9, color: 0xffffff },
          { circle: true, x: 8, y: 11.4, radius: 1.05, color: 0xffffff },
        ]
      : BARS.map(({ x, height }, index) => (priority === "none" ? bar(x, 7.25, 1.5) : bar(x, 14 - height, height, index < BARS_ON[priority] ? 1 : 0.2)));
  return <Canvas plain label={priorityLabel[priority]} width={16} height={16} shapes={shapes} />;
}

/** The spinner's pattern comes back after this many seconds. */
export const SPINNER_LOOP = 4.8;
const TILES = 8;
/** Four soft drops that drift through each other: turns in x and y, where they start, and their size. */
const DROPS = [
  [1, 2, 0, 0.2, 0.42],
  [2, 1, 0.35, 0.6, 0.36],
  [1, 3, 0.7, 0.1, 0.3],
  [3, 2, 0.5, 0.85, 0.26],
] as const;

/** How bright each tile is, from 0 to 1, by row. Tiles outside the round shape aren't there. */
export function spinnerTiles(seconds: number): { column: number; row: number; light: number }[] {
  const turn = (((seconds % SPINNER_LOOP) + SPINNER_LOOP) % SPINNER_LOOP) / SPINNER_LOOP;
  const drops = DROPS.map(([across, down, startX, startY, size]) => ({
    x: 0.62 * Math.cos(2 * Math.PI * (across * turn + startX)),
    y: 0.62 * Math.sin(2 * Math.PI * (down * turn + startY)),
    size,
  }));
  const tiles: { column: number; row: number; light: number }[] = [];
  for (let row = 0; row < TILES; row++) {
    for (let column = 0; column < TILES; column++) {
      const [x, y] = [((column + 0.5) / TILES) * 2 - 1, ((row + 0.5) / TILES) * 2 - 1];
      if (Math.hypot(x, y) > 1 + 0.35 / TILES) continue;
      const field = drops.reduce((sum, drop) => sum + drop.size ** 2 / ((x - drop.x) ** 2 + (y - drop.y) ** 2 + 0.02), 0);
      const amount = Math.min(1, Math.max(0, (field - 0.35) / 1.15));
      tiles.push({ column, row, light: amount * amount * (3 - 2 * amount) });
    }
  }
  return tiles;
}

export interface SpinnerProps {
  key?: string | number;
  /** The time, from a timer. See `SPINNER_LOOP`. */
  seconds: number;
  /** Gray, unless it is in a colored button. Then it has the color of the button's text. */
  color?: CanvasColor;
  label?: string;
}

/** Pixels of glass that drift. For work that goes on now, and for nothing else. */
export function Spinner({ seconds, color = "muted", label = "Working" }: SpinnerProps) {
  const shapes = spinnerTiles(seconds).map(({ column, row, light }): Drawing => ({
    box: true,
    x: column * 2,
    y: row * 2,
    width: 1.5,
    height: 1.5,
    color,
    alpha: 0.13 + 0.87 * light,
  }));
  return <Canvas plain label={label} width={16} height={16} shapes={shapes} />;
}
