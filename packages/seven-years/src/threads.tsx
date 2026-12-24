// The threads of a project, in groups by what they wait for.
import { type Node, Press, Stack, Surface, Text } from "doomed";
import { BotChip, Chip } from "./chip";
import type { BotHue } from "./design";
import { Branches, Mark, type Priority, type Status, StatusMark, Strut } from "./marks";

export interface Thread {
  id: string;
  title: string;
  status: Status;
  priority?: Priority;
  /** Short facts, such as the pull request. */
  facts?: readonly string[];
  /** Lines of code. Its card on the board shows them. */
  diff?: { added: number; removed: number };
  bot?: { name: string; hue: BotHue };
  /** The id of the thread that it belongs to, when it isn't in the `children` of that one. */
  parent?: string;
  children?: readonly Thread[];
}

export interface ThreadGroupProps {
  key?: string | number;
  title: string;
  /** What the threads wait for. Its icon is above the icons of the rows. A group without one has an arrow. */
  status?: Status;
  count: number;
  open: boolean;
  onToggle: () => void;
  children?: Node;
}

/** The button in it has 4 pixels and a line at the top and the bottom. */
const BAR_HEIGHT = 32;

export const ThreadGroup = ({ title, status, count, open, onToggle, children }: ThreadGroupProps) => (
  <Stack gap="none" label={title}>
    <Surface color="surfaceLow" border="none" radius="md" padding="none">
      <Press label={`${title}, ${count}`} variant="ghost" compact radius="md" a11y={{ role: "button", expanded: open }} onPress={onToggle}>
        <Stack direction="row" gap="sm" align="center" minHeight={BAR_HEIGHT - 10}>
          {status ? <StatusMark status={status} /> : <Mark name={open ? "chevron-down" : "chevron-right"} color="muted" />}
          <Text weight="medium">{title}</Text>
          <Text size="sm" color="muted">
            {String(count)}
          </Text>
        </Stack>
      </Press>
    </Surface>
    {open && children}
    <Strut height={8} />
  </Stack>
);

export interface ThreadRowProps {
  key?: string | number;
  thread: Thread;
  selected?: boolean;
  onPress: (id: string) => void;
  /** The time, for the spinner of a thread that works. */
  seconds?: number;
}

/** The ids are below each other, so the titles are too. */
const ID_WIDTH = 46;
const ROW_HEIGHT = 40;

export const ThreadRow = ({ thread, selected, onPress, seconds }: ThreadRowProps) => (
  <Press label={`${thread.id} ${thread.title}`} variant="ghost" compact radius="md" selected={selected} onPress={() => onPress(thread.id)}>
    <Stack direction="row" gap="sm" align="center">
      <Stack direction="row" gap="none" align="center">
        <Strut height={ROW_HEIGHT - 8} />
        <StatusMark status={thread.status} seconds={seconds} />
      </Stack>
      <Stack width="fill" maxWidth={ID_WIDTH}>
        <Text size="xs" mono color="muted">
          {thread.id}
        </Text>
      </Stack>
      <Stack width="fill">
        <Text truncate weight={selected ? "medium" : "regular"}>
          {thread.title}
        </Text>
      </Stack>
      <Stack direction="row" gap="xs" align="center">
        {thread.facts?.map((fact) => <Chip key={fact}>{fact}</Chip>)}
        {thread.bot && <BotChip {...thread.bot} />}
      </Stack>
    </Stack>
  </Press>
);

export interface ThreadListProps extends Omit<ThreadRowProps, "thread" | "selected" | "key"> {
  threads: readonly Thread[];
  selected?: string;
}

/** Rows, with the threads that belong to another one below it on a line. */
export const ThreadList = ({ threads, selected, ...row }: ThreadListProps) => (
  <Stack gap="none">
    {threads.map((thread) => (
      <Stack key={thread.id} gap="none">
        <ThreadRow thread={thread} selected={thread.id === selected} {...row} />
        {thread.children && (
          <Branches rows={thread.children.map(() => ROW_HEIGHT)}>
            {thread.children.map((child) => (
              <ThreadRow key={child.id} thread={child} selected={child.id === selected} {...row} />
            ))}
          </Branches>
        )}
      </Stack>
    ))}
  </Stack>
);
