// Facts about something, in a few words.
import { type Node, Stack, Surface, Text } from "doomed";
import type { Hue } from "./design";
import { Bot } from "./face";
import { Strut } from "./marks";

const Pill = ({ children, label }: { children?: Node; label?: string }) => (
  <Surface color="control" border="none" radius="full" padding="xs" label={label}>
    <Stack direction="row" gap="none" align="center">
      <Strut width={1} height={20} />
      {children}
      <Strut width={1} />
    </Stack>
  </Surface>
);

const Words = ({ children }: { children?: Node }) => (
  <Text size="xs" color="muted">
    {children}
  </Text>
);

export const Chip = ({ children }: { key?: string | number; children: string }) => (
  <Pill>
    <Words>{children}</Words>
  </Pill>
);

/** Which bot has it. */
export const BotChip = ({ name, hue }: { key?: string | number; name: string; hue: Hue }) => (
  <Pill label={name}>
    <Bot name="" hue={hue} on="control" />
    <Strut width={4} />
    <Words>{name}</Words>
  </Pill>
);

/** Lines added and removed. */
export const DiffChip = ({ added, removed }: { key?: string | number; added: number; removed: number }) => (
  <Pill>
    <Text size="xs" color="success">{`+${added}`}</Text>
    <Strut width={4} />
    <Text size="xs" color="danger">{`-${removed}`}</Text>
  </Pill>
);

/** What someone is, next to the name. */
export const Tag = ({ children }: { key?: string | number; children: string }) => (
  <Surface color="control" border="none" radius="sm" padding="none">
    <Stack direction="row" gap="none" align="center">
      <Strut width={4} height={18} />
      <Text size="xs" color="muted" weight="medium">
        {children}
      </Text>
      <Strut width={4} />
    </Stack>
  </Surface>
);
