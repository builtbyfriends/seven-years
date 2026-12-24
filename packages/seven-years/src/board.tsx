// The threads of a project as cards, in a column for each state.
import { type Node, Press, Scroll, Stack, Surface, Text } from "doomed";
import { IconButton } from "./button";
import { Chip, DiffChip, PriorityChip } from "./chip";
import { Bot } from "./face";
import { type Status, StatusMark, Strut } from "./marks";
import type { Thread } from "./threads";

const COLUMN_WIDTH = 280;
const HIDDEN_WIDTH = 200;

/** Columns next to each other. They get narrower in a small window, and never wider. */
export const Board = ({ children }: { children?: Node }) => (
  <Stack direction="row" gap="sm" height="fill" label="Board">
    {children}
  </Stack>
);

export interface BoardColumnProps {
  key?: string | number;
  title: string;
  status: Status;
  count: number;
  /** Starts a thread in this state. */
  onAdd: () => void;
  seconds?: number;
  children?: Node;
}

export const BoardColumn = ({ title, status, count, onAdd, seconds, children }: BoardColumnProps) => (
  <Surface color="surfaceLow" border="none" radius="md" padding={{ x: 6, y: 4 }} width="fill" maxWidth={COLUMN_WIDTH} height="fill" label={title}>
    <Stack gap={6} height="fill">
      <Stack direction="row" gap={6} minHeight={32}>
        <Strut />
        <StatusMark status={status} seconds={seconds} />
        <Text weight="medium">{title}</Text>
        <Stack width="fill">
          <Text size="xs" color="muted">
            {String(count)}
          </Text>
        </Stack>
        <IconButton label={`New thread in ${title}`} icon="add" onPress={onAdd} />
      </Stack>
      <Scroll height="fill" gap={6} label={`${title} threads`}>
        {children}
      </Scroll>
    </Stack>
  </Surface>
);

export interface ThreadCardProps {
  key?: string | number;
  thread: Thread;
  /** The title of the thread that it belongs to. */
  parent?: string;
  onPress: (id: string) => void;
  seconds?: number;
}

export const ThreadCard = ({ thread, parent, onPress, seconds }: ThreadCardProps) => (
  <Surface palette="raised" color="surfaceHigh" radius="md" shadow="sm" padding="none">
    <Press label={`${thread.id} ${thread.title}`} variant="ghost" compact radius="md" onPress={() => onPress(thread.id)}>
      <Stack gap={6}>
        <Stack direction="row" gap={6} minHeight={20}>
          <StatusMark status={thread.status} seconds={seconds} />
          <Text size="xs" mono color="muted">
            {thread.id}
          </Text>
          <Stack width="fill">{parent ? <Text size="xs" color="muted" truncate>{`› ${parent}`}</Text> : <Strut />}</Stack>
          {thread.bot && <Bot {...thread.bot} on="surfaceHigh" />}
        </Stack>
        <Text size="sm" weight={thread.status === "done" ? "regular" : "medium"} color={thread.status === "done" ? "muted" : "text"}>
          {thread.title}
        </Text>
        <Stack direction="row" gap="xs">
          <PriorityChip priority={thread.priority ?? "none"} />
          {thread.diff && <DiffChip {...thread.diff} />}
          {thread.facts?.map((fact) => <Chip key={fact}>{fact}</Chip>)}
        </Stack>
      </Stack>
    </Press>
  </Surface>
);

/** The states without a column. A press shows one. */
export const HiddenColumns = ({ children }: { children?: Node }) => (
  <Stack width="fill" maxWidth={HIDDEN_WIDTH} gap="none" label="Hidden columns">
    <Stack direction="row" gap="none" minHeight={40}>
      <Strut width={8} />
      <Text size="xs" weight="medium" color="muted">
        Hidden columns
      </Text>
    </Stack>
    {children}
  </Stack>
);

export const HiddenColumn = ({ title, status, count, onPress }: { key?: string | number; title: string; status: Status; count: number; onPress: () => void }) => (
  <Press label={`Show ${title}, ${count}`} variant="ghost" compact radius="md" onPress={onPress}>
    <Stack direction="row" gap={6} minHeight={24}>
      <StatusMark status={status} />
      <Stack width="fill">
        <Text size="sm" color="muted">
          {title}
        </Text>
      </Stack>
      <Text size="xs" color="muted">
        {String(count)}
      </Text>
    </Stack>
  </Press>
);
