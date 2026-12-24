// Charts in ink. The first series is the darkest, and the others are lighter steps of it.
import { type Drawing, type Node, Press, Stack, Surface, Text } from "doomed";
import { Strut } from "./marks";

export interface Series {
  name: string;
  values: readonly number[];
}

const STEPS = [0.9, 0.55, 0.32, 0.18] as const;
const stepOf = (index: number) => STEPS[Math.min(index, STEPS.length - 1)]!;

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
/** What each series starts on: everything below it, for each place. */
const below = (series: readonly Series[], index: number, at: number) => sum(series.slice(0, index).map(({ values }) => values[at] ?? 0));
const totals = (series: readonly Series[]) => (series[0]?.values ?? []).map((_, at) => below(series, series.length, at));

export interface ChartProps {
  /** What it shows, for people who can't see it. */
  label: string;
  series: readonly Series[];
  height?: number;
  /** A line across it, such as the average or a limit. Bars would be over its label, so there the legend has it. */
  line?: { value: number; label?: string };
}

const TEXT_ROOM = 22;

/** One bar for each label. */
export const BarChart = ({ label, series, labels, line, height = 170 }: ChartProps & { labels: readonly string[] }) => (
  <Stack gap="none" label={label} backdrop={({ width }) => bars(series, labels, line, width, height)}>
    <Strut height={height} />
  </Stack>
);

const SHORTEST_LABEL = 56;
function bars(series: readonly Series[], labels: readonly string[], line: ChartProps["line"], width: number, height: number): Drawing[] {
  const floor = height - TEXT_ROOM;
  const scale = (floor - 16) / Math.max(...totals(series), line?.value ?? 0, 0.0001);
  const room = width / labels.length;
  const bar = Math.min(48, Math.max(2, room * 0.7));
  const every = Math.ceil(SHORTEST_LABEL / room);
  return [
    ...labels.flatMap((_, at) =>
      series.map(({ values }, index): Drawing => {
        const tall = Math.max(1, (values[at] ?? 0) * scale - (index > 0 ? 1 : 0));
        return { box: true, x: at * room + (room - bar) / 2, y: floor - below(series, index, at) * scale - tall - (index > 0 ? 1 : 0), width: bar, height: tall, radius: Math.min(3, bar / 3, tall / 2), color: "text", alpha: stepOf(index) };
      }),
    ),
    ...labels.flatMap((text, at): Drawing[] => (at % every === 0 ? [{ x: Math.min(width - SHORTEST_LABEL / 2, Math.max(SHORTEST_LABEL / 2, at * room + room / 2)), y: floor + 6, text, size: "xs", align: "center", color: "muted" }] : [])),
    ...(line ? lineAcross(line.label, floor - line.value * scale, width, true) : []),
  ];
}

const DASH = 3;
function lineAcross(text: string | undefined, y: number, width: number, isDashed: boolean): Drawing[] {
  const at = Math.round(y) + 0.5;
  const dashes = Array.from({ length: Math.ceil(width / (DASH * 2)) }, (_, index): Drawing => ({ points: [index * DASH * 2, at, index * DASH * 2 + DASH, at], stroke: 1, color: "muted" }));
  return [...(isDashed ? dashes : [{ points: [0, at, width, at], stroke: 1, color: "muted" } as const]), ...(text ? [{ x: 0, y: at - 18, text, size: "xs", color: "muted" } as const] : [])];
}

/** How something went over time, from edge to edge. */
export const AreaChart = ({ label, series, line, height = 110 }: ChartProps) => (
  <Stack gap="none" label={label} backdrop={({ width }) => areas(series, line, width, height)}>
    <Strut height={height} />
  </Stack>
);

const PARTS = 10;
/** The values with a soft curve between them. */
const curve = (values: readonly number[]): number[] =>
  values.flatMap((value, at) => {
    const next = values[at + 1];
    if (next === undefined) return [value];
    return Array.from({ length: PARTS }, (_, part) => value + (next - value) * ((1 - Math.cos((part / PARTS) * Math.PI)) / 2));
  });

function areas(series: readonly Series[], line: ChartProps["line"], width: number, height: number): Drawing[] {
  const scale = (height - 20) / Math.max(...totals(series), line?.value ?? 0, 0.0001);
  /** The upper edge of each series, from the bottom one up. */
  const edges = series.map((_, index) => curve((series[0]?.values ?? []).map((_, at) => height - below(series, index + 1, at) * scale)));
  const points = (edge: readonly number[]) => edge.flatMap((y, at) => [(at / (edge.length - 1)) * width, y]);
  const top = edges.at(-1) ?? [];
  // Thin columns, because an area has to be convex and these aren't. On whole pixels, so that there is no seam between them.
  const columns = edges.flatMap((edge, index) =>
    edge.slice(1).map((y, at): Drawing => {
      const [x, until] = [at, at + 1].map((place) => Math.round((place / (edge.length - 1)) * width)) as [number, number];
      const [low, lowUntil] = index === 0 ? [height, height] : [edges[index - 1]![at]!, edges[index - 1]![at + 1]!];
      return { points: [x, edge[at]!, until, y, until, lowUntil, x, low], fill: "text", stroke: 0, alpha: stepOf(index) * 0.6 };
    }),
  );
  return [...columns, { points: points(top), stroke: 1.5, color: "text" }, ...(line ? lineAcross(line.label, height - line.value * scale, width, false) : [])];
}

const DOT = 8;
const Dot = ({ index }: { index: number }) => (
  <Stack gap="none" backdrop={() => [{ circle: true, x: DOT / 2, y: DOT / 2, radius: DOT / 2, color: "text", alpha: stepOf(index) }]}>
    <Strut width={DOT} height={DOT} />
  </Stack>
);

export const Legend = ({ names, line }: { names: readonly string[]; line?: string }) => (
  <Stack direction="row" gap="md" minHeight={24}>
    {names.map((name, index) => (
      <Stack key={name} direction="row" gap={6}>
        <Dot index={index} />
        <Text size="xs" color="muted">
          {name}
        </Text>
      </Stack>
    ))}
    {line && (
      <Stack key="line" direction="row" gap={6}>
        <Stack gap="none" backdrop={() => lineAcross(undefined, 4, 16, true)}>
          <Strut width={16} height={8} />
        </Stack>
        <Text size="xs" color="muted">
          {line}
        </Text>
      </Stack>
    )}
  </Stack>
);

export interface SharesProps {
  label: string;
  parts: readonly { name: string; value: number; text: string }[];
}

/** One bar with the part of each, and below it what each part is. */
export function Shares({ label, parts }: SharesProps) {
  const total = sum(parts.map(({ value }) => value));
  return (
    <Stack gap="sm" label={label}>
      <Stack gap="none" backdrop={({ width }) => shares(parts.map(({ value }) => value / total), width)}>
        <Strut height={8} />
      </Stack>
      <Stack direction="row" gap="sm">
        {parts.map(({ name, value, text }, index) => (
          <Stack key={name} width="fill" gap="none">
            <Stack direction="row" gap={6} minHeight={18}>
              <Dot index={index} />
              <Text size="xs" color="muted" truncate>
                {name}
              </Text>
            </Stack>
            <Text size="sm" weight="medium">
              {text}
            </Text>
            <Text size="xs" color="muted">
              {`${Math.round((value / total) * 100)}%`}
            </Text>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

function shares(parts: readonly number[], width: number): Drawing[] {
  let x = 0;
  return parts.map((part, index): Drawing => {
    const start = x;
    x += part * width;
    return { box: true, x: start, y: 0, width: Math.max(2, part * width - 2), height: 8, radius: 3, color: "text", alpha: stepOf(index) };
  });
}

export interface FiguresProps<Id extends string> {
  label: string;
  value: Id;
  figures: readonly { id: Id; name: string; value: string; detail: string }[];
  onChange: (id: Id) => void;
}

/** Numbers next to each other. The chart below them shows the one with a line under it. */
export const Figures = <Id extends string>({ label, value, figures, onChange }: FiguresProps<Id>) => (
  <Surface color="surface" radius="md" padding="none" label={label}>
    <Stack direction="row" gap="none" divided>
      {figures.map((figure) => (
        <Stack key={figure.id} width="fill" gap="none" backdrop={({ width, height }) => (figure.id === value ? [{ box: true, x: 0, y: height - 2, width, height: 2, color: "text" }] : [])}>
          <Press label={`${figure.name}, ${figure.value}`} variant="ghost" compact radius="none" a11y={{ role: "radio", checked: figure.id === value }} onPress={() => onChange(figure.id)}>
            <Stack gap="none" padding="xs">
              <Text size="xs" color="muted">
                {figure.name}
              </Text>
              <Text size="lg" weight="medium" color={figure.id === value ? "text" : "muted"}>
                {figure.value}
              </Text>
              <Text size="xs" color="muted" truncate>
                {figure.detail}
              </Text>
            </Stack>
          </Press>
        </Stack>
      ))}
    </Stack>
  </Surface>
);

/** Numbers in rows, with the same names as in the chart. */
export const FigureTable = ({ label, columns, rows, footer }: { label: string; columns: readonly string[]; rows: readonly (readonly string[])[]; footer: readonly string[] }) => (
  <Surface color="surface" radius="md" padding="none" label={label}>
    <Stack gap="none" divided>
      {[columns, ...rows, footer].map((cells, row, all) => (
        <Stack key={row} direction="row" gap="sm" minHeight={32}>
          <Strut width={4} />
          {cells.map((cell, column) => (
            <Stack key={column} width="fill" align={column === 0 ? "start" : "end"}>
              <Text size="xs" weight={row === 0 || row === all.length - 1 ? "medium" : "regular"} color={column === 0 || row === all.length - 1 ? "text" : "muted"}>
                {cell}
              </Text>
            </Stack>
          ))}
          <Strut width={4} />
        </Stack>
      ))}
    </Stack>
  </Surface>
);

/** A line of words and numbers above a chart. */
export const ChartTitle = ({ title, value, detail }: { title: string; value: string; detail: string }): Node => (
  <Stack direction="row" gap={6} minHeight={32}>
    <Stack width="fill">
      <Text size="sm" weight="medium">
        {title}
      </Text>
    </Stack>
    <Text size="sm" weight="medium">
      {value}
    </Text>
    <Text size="xs" color="muted">
      {detail}
    </Text>
  </Stack>
);
