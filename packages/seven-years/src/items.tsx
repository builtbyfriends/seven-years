// Things with a name and a line about them, such as files, and the small lists at the side of a page.
import { type Drawing, type Ink, type Node, Press, Stack, Surface, Text } from "doomed";
import type { SevenYearsIcon } from "./icons";
import { Mark, Strut } from "./marks";

export interface ItemProps {
  key?: string | number;
  icon: SevenYearsIcon;
  /** Only when the icon is a state. */
  iconColor?: Ink;
  title: string;
  detail: string;
  /** Next to the title. */
  children?: Node;
  /** Without this, it is only to read. */
  onPress?: () => void;
}

/** The tile is as high as the two lines next to it. */
export function Item({ icon, iconColor = "muted", title, detail, children, onPress }: ItemProps) {
  const row = (
    <Stack direction="row" gap="sm" minHeight={40}>
      <Surface color="control" border="none" radius="sm" padding={7}>
        <Mark name={icon} color={iconColor} />
      </Surface>
      <Stack width="fill" gap="none">
        <Stack direction="row" gap="sm">
          <Text size="sm">{title}</Text>
          {children}
        </Stack>
        <Text size="xs" color="muted" truncate>
          {detail}
        </Text>
      </Stack>
    </Stack>
  );
  if (!onPress) return row;
  return (
    <Press label={title} variant="ghost" compact radius="md" onPress={onPress}>
      {row}
    </Press>
  );
}

/** A small gray name above what it is about. */
export const SideList = ({ title, children }: { key?: string | number; title: string; children?: Node }) => (
  <Stack gap="none" label={title}>
    <Stack direction="row" gap="none" minHeight={28}>
      <Text size="xs" weight="medium" color="muted">
        {title}
      </Text>
    </Stack>
    {children}
  </Stack>
);

/** One line: a sign, words, and something short at the end. */
export const SideRow = ({ sign, end, children }: { key?: string | number; sign: Node; end?: Node; children?: Node }) => (
  <Stack direction="row" gap="sm" minHeight={32}>
    {sign}
    <Stack width="fill">{children}</Stack>
    {end}
  </Stack>
);

/** What is known about someone or something: a name at the start and its value at the end. */
export const Fact = ({ name, children }: { key?: string | number; name: string; children: string }) => (
  <Stack direction="row" gap="sm" minHeight={24}>
    <Stack width="fill">
      <Text size="xs" color="muted">
        {name}
      </Text>
    </Stack>
    <Text size="xs">{children}</Text>
  </Stack>
);

export interface PictureCardProps {
  key?: string | number;
  label: string;
  /** Below the picture. */
  caption?: string;
  selected?: boolean;
  /** The picture itself. */
  children?: Node;
  onPress?: () => void;
}

/** A picture in a message. */
export function PictureCard({ label, caption, selected, children, onPress }: PictureCardProps) {
  const card = (
    <Stack gap={6}>
      {children}
      {caption && (
        <Text size="xs" weight="medium">
          {caption}
        </Text>
      )}
    </Stack>
  );
  return (
    <Surface palette="raised" color="surfaceHigh" radius="md" padding={6} label={label} backdrop={selected ? ring : undefined}>
      {onPress ? (
        <Press label={label} variant="ghost" flush a11y={{ role: "radio", checked: selected === true }} onPress={onPress}>
          {card}
        </Press>
      ) : (
        card
      )}
    </Surface>
  );
}

/** The one that is picked has a line of ink. */
const ring = ({ width, height }: { width: number; height: number }): Drawing[] => [{ box: true, x: 0, y: 0, width, height, radius: 8, color: "surfaceHigh", border: "text", borderWidth: 1 }];

export interface PictureTileProps {
  key?: string | number;
  name: string;
}

/** A picture that isn't loaded, with its name below it. */
export const PictureTile = ({ name }: PictureTileProps) => (
  <Stack width="fill" gap="xs" label={name}>
    <Surface color="surfaceLow" radius="md" padding="none" minHeight={110}>
      <Strut />
    </Surface>
    <Text size="xs" color="muted" truncate>
      {name}
    </Text>
  </Stack>
);
