// The sidebar: a rail with direct messages, the inbox and the servers, and next to it what is in the open one.
import { Canvas, type Drawing, iconDrawing, type Node, Press, Scroll, Stack, Surface, Text } from "doomed";
import type { Hue } from "./design";
import { Avatar } from "./face";
import { icon, type SevenYearsIcon } from "./icons";
import { Mark, type News, NewsDot, newsColor, newsLabel, Strut } from "./marks";
import { Bar, Gap } from "./pane";

export interface SidebarProps {
  /** Buttons at the end of the bar. The start is for the buttons of the window. */
  bar?: Node;
  rail: Node;
  /** What stays at the bottom of the rail. */
  railEnd?: Node;
  /** With rows of two lines it needs more room, 300. */
  isWide?: boolean;
  /** Stays at the bottom of the list. */
  footer?: Node;
  children?: Node;
}

export const Sidebar = ({ bar, rail, railEnd, isWide, footer, children }: SidebarProps) => (
  <Surface glass palette="sidebar" width="sidebar" maxWidth={isWide ? 300 : undefined} height="fill" color="surfaceLow" padding="none" label="Sidebar">
    <Stack gap="none" height="fill">
      <Bar>
        <Gap />
        {bar}
        <Strut width={4} />
      </Bar>
      <Stack direction="row" gap="none" divided height="fill">
        <Stack width="fill" maxWidth={48} height="fill" align="center" gap="xs" label="Places" end={railEnd && [railEnd, <Strut key="below" height={4} />]}>
          {rail}
        </Stack>
        <Stack width="fill" height="fill" gap="none">
          <Scroll height="fill" gap="none" label="In this place">
            <Inset>{children}</Inset>
          </Scroll>
          {footer && <Inset>{footer}</Inset>}
        </Stack>
      </Stack>
    </Stack>
  </Surface>
);

const Inset = ({ children }: { children?: Node }) => (
  <Stack direction="row" gap="none">
    <Strut width={8} />
    <Stack width="fill" gap="none">
      {children}
    </Stack>
    <Strut width={8} />
  </Stack>
);

export interface RailTileProps {
  key?: string | number;
  label: string;
  /** An icon, or else the first letters of the server's name. */
  icon?: SevenYearsIcon;
  news?: News;
  selected?: boolean;
  onPress: () => void;
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word.slice(0, 1))
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** It has no ring around it, because the sidebar is see-through. */
const dot = (x: number, y: number, news: News | undefined): Drawing[] => (news ? [{ circle: true, x, y, radius: 3, color: newsColor[news] }] : []);

export function RailTile({ label, icon: name, news, selected, onPress }: RailTileProps) {
  const shapes: Drawing[] = name
    ? iconDrawing(icon(name), 0, 4, 16, selected ? "text" : "muted")
    : [{ x: 8, y: 5, text: initials(label), size: "xs", bold: true, align: "center", color: selected ? "text" : "muted" }];
  const tile = (
    <Press label={news ? `${label}, ${newsLabel[news]}` : label} variant={name || selected ? "ghost" : "line"} compact radius="md" selected={selected} onPress={onPress}>
      <Canvas plain label="" width={16} height={24} shapes={name ? [...shapes, ...dot(13, 4, news)] : shapes} />
    </Press>
  );
  // The dot of a server is on the corner of its border.
  return name || !news ? tile : <Stack backdrop={() => dot(29, 4, news)}>{tile}</Stack>;
}

export const RailLine = () => (
  <Stack align="center" gap="none">
    <Strut height={6} />
    <Canvas plain label="" width={20} height={1} shapes={[{ box: true, x: 0, y: 0, width: 20, height: 1, color: "borderStrong" }]} />
    <Strut height={6} />
  </Stack>
);

export const RailPerson = ({ name, hue, onPress }: { name: string; hue: Hue; onPress: () => void }) => (
  <Press label={name} variant="ghost" compact radius="full" flush onPress={onPress}>
    <Avatar name={name} hue={hue} />
  </Press>
);

/** The name of the server, and what starts something new in it. */
export const SidebarTitle = ({ title, children }: { title: string; children?: Node }) => (
  <Bar height={40}>
    <Strut width={3} />
    <Stack width="fill">
      <Text weight="medium" role="heading" truncate>
        {title}
      </Text>
    </Stack>
    {children}
  </Bar>
);

export interface NavRowProps {
  key?: string | number;
  label: string;
  /** A person has none, and shows the first letter of the name. */
  icon?: SevenYearsIcon;
  /** The project's own color. It shows while the project is open. */
  hue?: Hue;
  selected?: boolean;
  /** A page inside it is open, so it keeps its color. */
  holdsPlace?: boolean;
  news?: News;
  /** A word at the end, such as "In call". */
  note?: string;
  /** Below a project. */
  isNested?: boolean;
  onPress: () => void;
}

export function NavRow({ label, icon: name, hue, selected, holdsPlace, news, note, isNested, onPress }: NavRowProps) {
  const isColored = Boolean(hue && (selected || holdsPlace));
  const ink = isColored ? undefined : selected || news === "unread" ? "text" : "muted";
  const row = (
    <Press label={label} variant="ghost" compact selected={selected} color={isColored ? "accent" : undefined} onPress={onPress}>
      <Stack direction="row" gap="sm" align="center">
        {isNested && <Strut width={8} />}
        {name ? <Mark name={name} color={isColored ? "accent" : ink} /> : <Initial name={label} />}
        <Stack width="fill">
          <Text truncate weight={selected || news === "unread" ? "medium" : "regular"} color={isColored ? "accent" : ink}>
            {label}
          </Text>
        </Stack>
        {note && (
          <Text size="xs" color="muted">
            {note}
          </Text>
        )}
        {news && <NewsDot news={news} />}
      </Stack>
    </Press>
  );
  if (!isColored) return row;
  return (
    <Surface glass palette={hue} color="surfaceLow" border="none" radius="none" padding="none">
      {row}
    </Surface>
  );
}

/** A person in gray, as small as an icon. */
const Initial = ({ name }: { name: string }) => (
  <Canvas
    plain
    label=""
    width={16}
    height={16}
    shapes={[
      { circle: true, x: 8, y: 8, radius: 8, color: "text", alpha: 0.12 },
      { x: 8, y: 1, text: name.slice(0, 1).toUpperCase(), size: "xs", bold: true, align: "center", color: "muted" },
    ]}
  />
);

export interface NewsRowProps {
  key?: string | number;
  title: string;
  detail: string;
  /** What it is, or else the person that it's from. */
  icon?: SevenYearsIcon;
  person?: string;
  news?: News;
  selected?: boolean;
  onPress: () => void;
}

const NEWS_TILE = 30;

/** One thing in the inbox. Its tile is as high as its two lines. */
export const NewsRow = ({ title, detail, icon: name, person = "", news, selected, onPress }: NewsRowProps) => (
  <Press label={title} variant="ghost" compact radius="md" selected={selected} onPress={onPress}>
    <Stack direction="row" gap="sm" minHeight={38}>
      <Canvas
        plain
        label=""
        width={NEWS_TILE}
        height={NEWS_TILE}
        shapes={
          name
            ? [{ box: true, x: 0, y: 0, width: NEWS_TILE, height: NEWS_TILE, radius: 8, color: "text", alpha: 0.08 }, ...iconDrawing(icon(name), 7, 7, 16, name === "status-needs" ? "warning" : "muted")]
            : [
                { circle: true, x: NEWS_TILE / 2, y: NEWS_TILE / 2, radius: NEWS_TILE / 2, color: "text", alpha: 0.08 },
                { x: NEWS_TILE / 2, y: 8, text: person.slice(0, 1).toUpperCase(), size: "xs", bold: true, align: "center", color: "muted" },
              ]
        }
      />
      <Stack width="fill" gap="none">
        <Text size="sm" weight="medium" truncate>
          {title}
        </Text>
        <Text size="xs" color="muted" truncate>
          {detail}
        </Text>
      </Stack>
      {news && <NewsDot news={news} />}
    </Stack>
  </Press>
);

export interface NavGroupProps {
  key?: string | number;
  label: string;
  open: boolean;
  onToggle: () => void;
  children?: Node;
}

/** Rows below a small gray name that folds them away. */
export const NavGroup = ({ label, open, onToggle, children }: NavGroupProps) => (
  <Stack gap="none" label={label}>
    <Strut height={8} />
    <Press label={label} variant="ghost" compact a11y={{ role: "button", expanded: open }} onPress={onToggle}>
      <Stack direction="row" gap="xs" align="center">
        <Strut height={18} />
        <Text size="xs" weight="medium" color="muted">
          {label}
        </Text>
        <Mark name={open ? "chevron-down" : "chevron-right"} size={12} color="muted" />
      </Stack>
    </Press>
    {open && children}
  </Stack>
);

/** Something is wrong for everyone in the server. It is a tint without a border and without an icon. */
export const SidebarAlert = ({ title, detail, onPress }: { title: string; detail: string; onPress: () => void }) => (
  <Stack gap="none">
    <Surface color="danger" border="none" radius="md" padding="sm">
      <Press label={`${title}. ${detail}`} variant="ghost" color="danger" flush onPress={onPress}>
        <Stack gap="none">
          <Text weight="medium" color="danger" truncate>
            {title}
          </Text>
          <Text size="xs" color="danger" truncate>
            {detail}
          </Text>
        </Stack>
      </Press>
    </Surface>
    <Strut height={8} />
  </Stack>
);
