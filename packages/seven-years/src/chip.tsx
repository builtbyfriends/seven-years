// Facts about something, in a few words.
import { type Node, Stack, Surface, Text } from "doomed";
import type { Hue } from "./design";
import { Bot } from "./face";

const Pill = ({ children, label }: { children?: Node; label?: string }) => (
  <Surface color="control" border="none" radius="full" padding={{ x: 9, y: 2 }} label={label}>
    <Stack direction="row" gap={4} minHeight={20}>
      {children}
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
    <Words>{name}</Words>
  </Pill>
);

/** Lines added and removed. */
export const DiffChip = ({ added, removed }: { key?: string | number; added: number; removed: number }) => (
  <Pill>
    <Text size="xs" color="success">{`+${added}`}</Text>
    <Text size="xs" color="danger">{`-${removed}`}</Text>
  </Pill>
);

/** What someone is, next to the name. */
export const Tag = ({ children }: { key?: string | number; children: string }) => (
  <Surface color="control" border="none" radius="sm" padding={{ x: 4, y: 0 }}>
    <Stack direction="row" gap="none" minHeight={18}>
      <Text size="xs" color="muted" weight="medium">
        {children}
      </Text>
    </Stack>
  </Surface>
);
