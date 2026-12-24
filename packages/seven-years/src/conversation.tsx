// What people and bots say, and what happened while the person was away.
import { Divider, type Node, Press, Stack, Surface, Text } from "doomed";
import { Tag } from "./chip";
import type { BotHue, Hue } from "./design";
import { Avatar, Bot } from "./face";
import type { BotState } from "./glim";
import { Branches, Mark, type Status, StatusMark, statusLabel, Strut } from "./marks";

/** The widest a line of text gets. */
const READABLE_WIDTH = 576;
const CREW_ROW_HEIGHT = 32;

/** A page of its own is a little wider than the chat next to a panel. */
export const Conversation = ({ isWide, children }: { isWide?: boolean; children?: Node }) => (
  <Stack align="center">
    <Stack width="fill" maxWidth={isWide ? 712 : READABLE_WIDTH} gap="xl" label="Messages">
      <Strut />
      {children}
      <Strut />
    </Stack>
  </Stack>
);

export const YourMessage = ({ children }: { key?: string | number; children: string }) => (
  <Stack align="end" gap="xs" label="You">
    <Text size="xs" color="muted">
      You
    </Text>
    <Surface color="control" border="none" radius="md" padding="sm" maxWidth={480}>
      <Stack direction="row" gap="none">
        <Strut width={6} />
        <Text size="lg">{children}</Text>
        <Strut width={6} />
      </Stack>
    </Surface>
  </Stack>
);

export const BotMessage = ({ name, children }: { key?: string | number; name: string; children?: Node }) => (
  <Stack gap="md" label={name}>
    {children}
  </Stack>
);
/** Who says it, above the message. `when` is a time, or how long the work took. */
export const BotLine = ({ name, hue, when }: { key?: string | number; name: string; hue: BotHue; when: string }) => (
  <Stack direction="row" gap="sm" align="center">
    <Bot name="" hue={hue} size={24} />
    <Text size="lg" weight="medium">
      {name}
    </Text>
    <Tag>BOT</Tag>
    <Text color="muted">{when}</Text>
  </Stack>
);
/** A person says it. In a channel everyone is on the same side, also the person who reads it. */
export const PersonLine = ({ name, hue, when }: { key?: string | number; name: string; hue: Hue; when: string }) => (
  <Stack direction="row" gap="sm" align="center">
    <Avatar name={name} hue={hue} />
    <Text size="lg" weight="medium">
      {name}
    </Text>
    <Text color="muted">{when}</Text>
  </Stack>
);
export const Points = ({ title, points }: { key?: string | number; title: string; points: readonly string[] }) => (
  <Stack gap="sm">
    <Text size="lg" weight="medium">
      {title}
    </Text>
    {points.map((point) => (
      <Stack key={point} direction="row" gap="sm">
        <Text size="lg" color="muted">
          •
        </Text>
        <Stack width="fill">
          <Text size="lg">{point}</Text>
        </Stack>
      </Stack>
    ))}
  </Stack>
);
export const Paragraph = ({ children }: { key?: string | number; children: string }) => <Text size="lg">{children}</Text>;

export interface CrewMember {
  name: string;
  hue: BotHue;
  task: string;
  status: Status;
}

export interface CrewProps {
  name: string;
  hue: BotHue;
  /** Such as "2h 20m". */
  time: string;
  members: readonly CrewMember[];
  open: boolean;
  onToggle: () => void;
  seconds?: number;
}

/** A bot and the bots that it gave work to. */
export function Crew({ name, hue, time, members, open, onToggle, seconds }: CrewProps) {
  const done = members.filter(({ status }) => status === "done").length;
  const isDone = done === members.length;
  return (
    <Surface palette="card" color="surfaceHigh" radius="md" padding="sm" label={`${name}'s crew`}>
      <Stack direction="row" gap="sm" align="center">
        <Bot name="" hue={hue} size={24} />
        <Text size="lg" weight="medium">
          {name}
        </Text>
        <Tag>BOT</Tag>
        <Press label={`${isDone ? "Worked" : "Working"} ${time}`} variant="ghost" compact a11y={{ role: "button", expanded: open }} onPress={onToggle}>
          <Stack direction="row" gap="xs" align="center">
            <Text color="muted">{`${isDone ? "Worked" : "Working"} ${time}`}</Text>
            <Mark name={open ? "chevron-down" : "chevron-right"} size={12} color="muted" />
          </Stack>
        </Press>
        <Stack width="fill">
          <Strut />
        </Stack>
        <Text size="xs" color="muted">{`${done} of ${members.length} done`}</Text>
      </Stack>
      {open && (
        <Branches rows={members.map(() => CREW_ROW_HEIGHT)}>
          {members.map((member) => (
            <CrewRow key={member.name} member={member} seconds={seconds} />
          ))}
        </Branches>
      )}
    </Surface>
  );
}

const BOT_STATE: Record<Status, BotState> = { needs: "needs-you", working: "working", queued: "asleep", done: "done", failed: "idle" };
const CrewRow = ({ member: { name, hue, task, status }, seconds }: { key?: string | number; member: CrewMember; seconds?: number }) => (
  <Stack direction="row" gap="sm" align="center" label={`${name}, ${statusLabel[status]}`}>
    <Strut height={CREW_ROW_HEIGHT} />
    <Bot name="" hue={hue} state={BOT_STATE[status]} />
    <Text weight="medium" color={status === "queued" ? "muted" : "text"}>
      {name}
    </Text>
    <Stack width="fill">
      <Text color="muted" truncate>
        {task}
      </Text>
    </Stack>
    <StatusMark status={status} seconds={seconds} />
  </Stack>
);

/** A line across the messages, with a few words at its end. */
export const Since = ({ children }: { key?: string | number; children: string }) => (
  <Stack direction="row" gap="sm" align="center">
    <Stack width="fill">
      <Divider />
    </Stack>
    <Text size="xs" weight="medium" color="muted">
      {children}
    </Text>
  </Stack>
);

export const CatchUp = ({ children }: { children?: Node }) => (
  <Surface palette="card" color="surfaceHigh" radius="md" padding="none" label="While you were away">
    <Stack gap="none" divided>
      {children}
    </Stack>
  </Surface>
);

export interface CatchUpItemProps {
  key?: string | number;
  bot: { name: string; hue: BotHue };
  /** What the bot did or needs, after its name. */
  what: string;
  /** The thread that it is about. Without one, it is done and only good to know. */
  thread?: { id: string; title: string; status: Status };
  /** The button. */
  action?: Node;
  /** What opens below it, such as a `Question`. */
  children?: Node;
}

export const CatchUpItem = ({ bot, what, thread, action, children }: CatchUpItemProps) => (
  <Surface color="surfaceHigh" border="none" radius="md" padding="sm" label={`${bot.name} ${what}`}>
    <Stack direction="row" gap="md" align="center">
      {thread ? (
        <Bot name="" hue={bot.hue} size={32} />
      ) : (
        <Stack direction="row" gap="none">
          <Strut width={8} />
          <StatusMark status="done" />
          <Strut width={8} />
        </Stack>
      )}
      <Stack width="fill" gap="none">
        <Text truncate color="muted">
          <Text weight="medium" color="text">
            {bot.name}
          </Text>
          {` ${what}`}
        </Text>
        {thread && (
          <Stack direction="row" gap="xs" align="center">
            <StatusMark status={thread.status} />
            <Stack width="fill">
              <Text size="xs" color="muted" truncate>{`${thread.id} ${thread.title}`}</Text>
            </Stack>
          </Stack>
        )}
      </Stack>
      {action}
    </Stack>
    {children}
  </Surface>
);

export interface QuestionProps {
  label: string;
  /** `picture` is a small sketch of what the answer means. */
  answers: readonly { id: string; title: string; detail: string; picture?: Node }[];
  picked: string;
  onPick: (id: string) => void;
}

/** A bot asks, and the person answers without leaving the chat. */
export const Question = ({ label, answers, picked, onPick }: QuestionProps) => (
  <Stack gap="xs" label={label} roving="vertical">
    {answers.map(({ id, title, detail, picture }) => (
      <Press key={id} label={title} variant={id === picked ? "outline" : "ghost"} compact radius="md" selected={id === picked} a11y={{ role: "radio", checked: id === picked }} onPress={() => onPick(id)}>
        <Stack direction="row" gap="sm" align="center">
          <Strut height={36} />
          <Tag>{id}</Tag>
          <Stack width="fill" gap="none">
            <Text weight="medium">{title}</Text>
            <Text size="xs" color="muted">
              {detail}
            </Text>
          </Stack>
          {id === picked && <Mark name="check" />}
          {picture}
        </Stack>
      </Press>
    ))}
  </Stack>
);
