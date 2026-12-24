// People, bots and projects: a face or an icon in the hue that is theirs.
import { Image, Stack, Surface, Text } from "doomed";
import type { BotHue, Hue } from "./design";
import { type BotState, glim } from "./glim";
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
