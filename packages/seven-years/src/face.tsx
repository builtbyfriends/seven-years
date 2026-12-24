// People, bots and projects: a face or an icon in the hue that is theirs.
import { Canvas, Image, Stack, Surface } from "doomed";
import type { BotHue, Hue } from "./design";
import { type BotState, glim } from "./glim";
import { Mark } from "./marks";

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
export const Avatar = ({ name, hue, size = 24, hasLine }: AvatarProps) => (
  <Surface palette={hue} color="accent" border={hasLine ? "default" : "none"} radius="full" padding="none" label={name}>
    <Canvas plain label="" width={size} height={size} shapes={[{ x: size / 2, y: (size - LETTER[size]) / 2 - 1, text: name.slice(0, 1).toUpperCase(), size: size === 64 ? "xl" : "xs", bold: true, align: "center" }]} />
  </Surface>
);
/** How high the letter is in each size. */
const LETTER = { 24: 14, 32: 14, 64: 24 } as const;

export const Avatars = ({ people, ...look }: { people: readonly { name: string; hue: Hue }[] } & Pick<AvatarProps, "size" | "hasLine">) => (
  <Stack direction="row" gap="xs" align="center" label={people.map(({ name }) => name).join(", ")}>
    {people.map((person) => (
      <Avatar key={person.name} {...person} {...look} />
    ))}
  </Stack>
);

export interface BotProps {
  key?: string | number;
  name: string;
  hue: BotHue;
  size?: 16 | 24 | 32;
  state?: BotState;
}

/** A bot: a character that takes another shape for what it does. */
export const Bot = ({ name, hue, size = 16, state = "idle" }: BotProps) => <Image label={name} src={glim[hue][state]} width={size} height={size} fit="contain" />;

/** A project's icon in its tile. */
export const ProjectTile = ({ hue }: { key?: string | number; hue: Hue }) => (
  <Surface palette={hue} color="accent" border="none" radius="sm" padding="none">
    <Stack padding="xs">
      <Mark name="board" color="accent" />
    </Stack>
  </Surface>
);
