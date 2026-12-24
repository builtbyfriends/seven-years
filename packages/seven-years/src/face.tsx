// People, bots and projects: a face or an icon in the hue that is theirs.
import { Canvas, type Drawing, Stack, Surface, type SurfaceTone, Text } from "doomed";
import type { Hue } from "./design";
import { Mark, Strut } from "./marks";

export interface AvatarProps {
  key?: string | number;
  name: string;
  hue: Hue;
  /** 64 is for a page about the person. */
  size?: 24 | 32 | 64;
  /** A line in its hue, for when what is below it is also a tint. */
  hasLine?: boolean;
}

/** A person: the first letter in a round tint. */
export const Avatar = ({ name, hue, size = 24, hasLine }: AvatarProps) => {
  const line = size === 64 ? 28 : 18;
  return (
    <Surface palette={hue} color="accent" border={hasLine ? "default" : "none"} radius="full" padding="none" label={name}>
      <Stack gap="none" align="center">
        <Strut width={size} height={(size - line) / 2} />
        <Text size={size === 64 ? "xl" : "xs"} weight="medium">
          {name.slice(0, 1).toUpperCase()}
        </Text>
        <Strut width={size} height={size - line + 1 - (size - line) / 2} />
      </Stack>
    </Surface>
  );
};

export const Avatars = ({ people, ...look }: { people: readonly { name: string; hue: Hue }[] } & Pick<AvatarProps, "size" | "hasLine">) => (
  <Stack direction="row" gap="xs" align="center" label={people.map(({ name }) => name).join(", ")}>
    {people.map((person) => (
      <Avatar key={person.name} {...person} {...look} />
    ))}
  </Stack>
);

/** The robot on a grid of 12, until the new bots are there: x, y, width, height, and what it is. */
const ROBOT = [
  [5, 0, 2, 1, "body"],
  [5.5, 0, 1, 2, "body"],
  [1, 4, 1, 2, "side"],
  [10, 4, 1, 2, "side"],
  [2, 2, 8, 6, "body"],
  [3, 3, 6, 4, "visor"],
  [4, 4, 1, 2, "body"],
  [7, 4, 1, 2, "body"],
  [5, 8, 2, 1, "side"],
  [3, 9, 6, 3, "body"],
] as const;

export interface BotProps {
  key?: string | number;
  name: string;
  hue: Hue;
  /** 16 is the face alone, for a row of text. Larger ones have a tile. */
  size?: 16 | 24 | 32;
  /** What it is on. Only the face alone needs this. */
  on?: SurfaceTone | "control";
  /** It hasn't started. */
  isWaiting?: boolean;
}

export function Bot({ name, hue, size = 16, on = "surface", isWaiting }: BotProps) {
  const face = size === 16 ? 14 : size * 0.6;
  const start = (size - face) / 2;
  const shapes = ROBOT.map(([x, y, width, height, part]): Drawing => ({
    box: true,
    x: start + (x / 12) * face,
    y: start + (y / 12) * face,
    width: (width / 12) * face,
    height: (height / 12) * face,
    color: part === "visor" ? 0x16181c : "accent",
    alpha: (part === "side" ? 0.65 : 1) * (isWaiting ? 0.5 : 1),
  }));
  return (
    <Surface palette={hue} color={size === 16 ? on : "accent"} border="none" radius={size === 16 ? "none" : "sm"} padding="none">
      <Canvas plain label={name} width={size} height={size} shapes={shapes} />
    </Surface>
  );
}

/** A project's icon in its tile. */
export const ProjectTile = ({ hue }: { key?: string | number; hue: Hue }) => (
  <Surface palette={hue} color="accent" border="none" radius="sm" padding="none">
    <Stack direction="row" gap="none">
      <Strut width={4} height={24} />
      <Stack gap="none">
        <Strut height={4} />
        <Mark name="board" color="accent" />
      </Stack>
      <Strut width={4} height={24} />
    </Stack>
  </Surface>
);
