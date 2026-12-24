// Facts about something, in a few words.
import { type Node, Stack, Surface, Text } from "doomed";
import { type BotHue, lineAdded, lineRemoved } from "./design";
import { Bot } from "./face";
import { type Priority, PriorityMark } from "./marks";

const Pill = ({ children, label }: { children?: Node; label?: string }) => (
  <Surface color="control" border="none" radius="full" padding={{ x: 9, y: 2 }} label={label}>
    <Stack direction="row" gap="xs" minHeight={20}>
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

/** How much it matters, without words. */
export const PriorityChip = ({ priority }: { key?: string | number; priority: Priority }) => (
  <Surface color="control" border="none" radius="full" padding={{ x: "xs", y: 2 }}>
    <Stack direction="row" gap="none" minHeight={20}>
      <PriorityMark priority={priority} />
    </Stack>
  </Surface>
);

/** A fact with a sign in front, on a line instead of a fill. */
export const FactChip = ({ sign, children }: { key?: string | number; sign?: Node; children: string }) => (
  <Surface color="surface" radius="full" padding={{ x: "sm", y: 3 }}>
    <Stack direction="row" gap={6} minHeight={20}>
      {sign}
      <Words>{children}</Words>
    </Stack>
  </Surface>
);

/** Which bot has it. */
export const BotChip = ({ name, hue }: { key?: string | number; name: string; hue: BotHue }) => (
  <Pill label={name}>
    <Bot name="" hue={hue} />
    <Words>{name}</Words>
  </Pill>
);

/** Lines added and removed. */
export const DiffChip = ({ added, removed }: { key?: string | number; added: number; removed: number }) => (
  <Pill>
    <DiffStat added={added} removed={removed} />
  </Pill>
);

/** The same without a chip around it. */
export const DiffStat = ({ added, removed }: { key?: string | number; added: number; removed: number }) => (
  <Stack direction="row" gap="xs" label={`${added} lines added, ${removed} removed`}>
    <Text size="xs" color={lineAdded}>{`+${added}`}</Text>
    {removed > 0 && <Text size="xs" color={lineRemoved}>{`−${removed}`}</Text>}
  </Stack>
);

/** What someone is, next to the name. */
export const Tag = ({ children }: { key?: string | number; children: string }) => (
  <Surface color="control" border="none" radius="sm" padding={{ x: "xs", y: "none" }}>
    <Stack direction="row" gap="none" minHeight={18}>
      <Text size="xs" color="muted" weight="medium">
        {children}
      </Text>
    </Stack>
  </Surface>
);
