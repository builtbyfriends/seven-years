// Bots and people with what they do: rows in a list, and the bar of the page about one of them.
import { type Node, Press, Stack, Surface, Text } from "doomed";
import type { BotHue, Hue } from "./design";
import { Avatar, Bot } from "./face";
import type { BotState } from "./glim";
import type { SevenYearsIcon } from "./icons";
import { Mark, Strut } from "./marks";

export type Who = { name: string } & ({ hue: Hue; isPerson: true } | { hue: BotHue; state?: BotState; isPerson?: false });

export const Face = ({ size = 32, ...who }: Who & { size?: 24 | 32 }) => (who.isPerson ? <Avatar name={who.name} hue={who.hue} size={size} /> : <Bot name={who.name} hue={who.hue} state={who.state} size={size} />);

export interface DoingRowProps {
  key?: string | number;
  who: Who;
  /** Goes on after the name, such as "sorts new threads". */
  does: string;
  /** In front of the detail: an icon, or something like it. */
  sign: Node;
  detail: string;
  /** When, at the end. */
  end: string;
  selected?: boolean;
  onPress: () => void;
}

/** Someone and what they do, and below it how that goes now. The face is as high as the two lines. */
export const DoingRow = ({ who, does, sign, detail, end, selected, onPress }: DoingRowProps) => (
  <Press label={`${who.name} ${does}`} variant="ghost" compact radius="md" selected={selected} onPress={onPress}>
    <Stack direction="row" gap="sm" minHeight={44}>
      <Strut />
      <Face {...who} />
      <Stack width="fill" gap="none">
        <Text size="sm" color="muted" truncate>
          <Text color="text" weight="medium">
            {who.name}
          </Text>
          {` ${does}`}
        </Text>
        <Stack direction="row" gap={6} minHeight={18}>
          {sign}
          <Stack width="fill">
            <Text size="xs" color="muted" truncate>
              {detail}
            </Text>
          </Stack>
        </Stack>
      </Stack>
      <Text size="xs" color="muted">
        {end}
      </Text>
      <Strut />
    </Stack>
  </Press>
);

export interface AboutProps {
  who: Who;
  /** When it isn't the name. */
  title?: string;
  detail: string;
  /** Next to the title. */
  children?: Node;
}

/** The start of the bar of a page about someone. What follows it is at the end. */
export const About = ({ who, title = who.name, detail, children }: AboutProps) => (
  <Stack direction="row" gap="sm" width="fill" minHeight={52}>
    <Face {...who} />
    <Stack width="fill" gap="none">
      <Stack direction="row" gap={6}>
        <Text size="lg" weight="medium" role="heading">
          {title}
        </Text>
        {children}
      </Stack>
      <Text size="xs" color="muted" truncate>
        {detail}
      </Text>
    </Stack>
  </Stack>
);

/** A name at the start of the row, and its value, chips or a control at the end. */
export const Detail = ({ name, children }: { key?: string | number; name: string; children?: Node }) => (
  <Stack direction="row" gap="xs" minHeight={32} label={name}>
    <Strut width={3} />
    <Stack width="fill">
      <Text size="sm" color="muted">
        {name}
      </Text>
    </Stack>
    {typeof children === "string" ? <Text size="sm">{children}</Text> : children}
    <Strut width={3} />
  </Stack>
);

/** One thing that happened: an icon, what, and when. */
export const EventRow = ({ icon, color = "muted", when, children }: { key?: string | number; icon: SevenYearsIcon; color?: "muted" | "success" | "danger"; when: string; children: string }) => (
  <Stack direction="row" gap="sm" minHeight={34}>
    <Strut width={8} />
    <Mark name={icon} color={color} />
    <Stack width="fill">
      <Text size="sm" color="muted" truncate>
        {children}
      </Text>
    </Stack>
    <Text size="xs" color="muted">
      {when}
    </Text>
    <Strut width={8} />
  </Stack>
);

/** Words that something will say or do, to read. */
export const Quote = ({ children }: { children: string }) => (
  <Surface color="surfaceLow" border="none" radius="md" padding={12}>
    <Text size="sm" color="muted">
      {children}
    </Text>
  </Surface>
);
