// One thread: the talk with its bot, and next to it the pull request, the files and what happened.
import {
  Bot,
  BotLine,
  BotMessage,
  Button,
  Buttons,
  Composer,
  type ComposerProps,
  Conversation,
  Crumbs,
  DiffStat,
  FactChip,
  IconButton,
  Item,
  Mark,
  MenuButton, Pane,
  Paragraph,
  Points,
  priorityLabel,
  PriorityMark,
  SideList,
  SideRow,
  statusLabel,
  StatusMark,
  Strut,
  type Thread,
  YourMessage,
} from "@doomed/seven-years";
import { type Node, Stack, Text } from "doomed";
import { EmptyStateQuestion, type EmptyStateProps } from "./empty-state";
import { BOTS, DEEP_LINK } from "./project-data";

export interface ThreadPageProps extends EmptyStateProps {
  /** Brings the sidebar back. */
  start?: Node;
  thread: Thread;
  parent?: Thread;
  /** Which of all threads it is, from 0. */
  index: number;
  total: number;
  composer: ComposerProps;
  sent: readonly string[];
  isApproved: boolean;
  seconds: number;
  onGo: (place: string) => void;
  /** To the thread before (-1) or after (1). */
  onStep: (by: number) => void;
  onApprove: (isApproved: boolean) => void;
  onCopy: (text: string) => void;
  onOther: () => void;
}

export function ThreadPage({ start, thread, parent, index, total, composer, sent, isApproved, seconds, onGo, onStep, onApprove, onCopy, onOther, ...question }: ThreadPageProps) {
  const isDeepLink = thread.id === DEEP_LINK.id;
  const main = (
    <Pane
      key="main"
      label="Thread"
      start={start}
      stickToBottom={sent.length > 0}
      bar={[
        <Crumbs
          key="crumbs"
          path={[
            { label: "Launch Pad", icon: "board", hue: "blue", onPress: () => onGo("Launch Pad") },
            { label: "Threads", onPress: () => onGo("Threads") },
          ]}
          id={thread.id}
          title={thread.title}
        />,
        <Text key="count" size="xs" color="muted">{`${index + 1} / ${total}`}</Text>,
        <IconButton key="before" label="Previous thread" icon="chevron-left" disabled={index === 0} onPress={() => onStep(-1)} />,
        <IconButton key="after" label="Next thread" icon="chevron-right" disabled={index === total - 1} onPress={() => onStep(1)} />,
        <MenuButton
          key="more"
          id="thread-more"
          label="More"
          icon="more"
          entries={[
            { label: "Copy the number", icon: "link", onPress: () => onCopy(thread.id) },
            { label: "Copy the title", icon: "edit", onPress: () => onCopy(thread.title) },
            parent && "line",
            parent && { label: `Open ${parent.id}`, icon: "list", detail: parent.title, onPress: () => onGo(parent.id) },
          ]}
        />,
      ]}
      dock={
        <Stack gap="none">
          <Composer {...composer} />
          <Strut height={16} />
        </Stack>
      }
    >
      <Conversation isWide>
        <Stack gap="md">
          <Text size="xl" weight="medium" role="heading">
            {thread.title}
          </Text>
          <Stack direction="row" gap={6} label="Properties">
            <FactChip sign={<StatusMark status={thread.status} seconds={seconds} />}>{statusLabel[thread.status]}</FactChip>
            <FactChip sign={<PriorityMark priority={thread.priority ?? "none"} />}>{priorityLabel[thread.priority ?? "none"]}</FactChip>
            {thread.bot && <FactChip sign={<Bot name="" hue={thread.bot.hue} />}>{thread.bot.name}</FactChip>}
            {isDeepLink && <FactChip sign={<Mark name="clock" color="muted" />}>{DEEP_LINK.due}</FactChip>}
            {parent && <FactChip sign={<StatusMark status={parent.status} seconds={seconds} />}>{`${parent.id} ${parent.title}`}</FactChip>}
          </Stack>
        </Stack>
        {isDeepLink && <DeepLinkTalk />}
        {thread.id === "LP-9" && (
          <BotMessage name="Pixel">
            <BotLine {...BOTS.pixel} when="Worked 2m 10s" />
            <Paragraph>Which empty state should the board use? I’d go with B: the robots wave you in and the first thread is already typed.</Paragraph>
            <EmptyStateQuestion {...question} />
          </BotMessage>
        )}
        {!isDeepLink && thread.id !== "LP-9" && sent.length === 0 && <Text color="muted">No messages yet.</Text>}
        {sent.map((message, at) => (
          <YourMessage key={at}>{message}</YourMessage>
        ))}
      </Conversation>
    </Pane>
  );
  if (!isDeepLink) return main;
  return (
    <Stack direction="row" gap="none" divided width="fill" height="fill">
      {main}
      <Pane key="side" label="Pull request, files and activity" maxWidth={304}>
        <Stack gap="lg">
          <Strut height={4} />
          <SideList title="Pull request">
            <Item icon="pull-request" title={`PR #${DEEP_LINK.pullRequest}`} detail="frontend → main">
              <DiffStat added={24} removed={5} />
            </Item>
            <Item icon="status-done" iconColor="success" title="Checks" detail="4 passed" />
            <Item icon="status-queued" title="Lands next" detail={isApproved ? "In 2 min" : "2 min after you approve"} />
            <Strut height={8} />
            {isApproved ? (
              <Buttons>
                <Stack width="fill">
                  <Text size="sm" role="status">
                    Approved. Lands in 2 min.
                  </Text>
                </Stack>
                <Button label="Undo" onPress={() => onApprove(false)} />
              </Buttons>
            ) : (
              <Buttons>
                <Button label="Approve" variant="solid" onPress={() => onApprove(true)} />
                <Button label="Ask for changes" onPress={onOther} />
                <IconButton label="More about the pull request" icon="more" onPress={onOther} />
              </Buttons>
            )}
          </SideList>
          <SideList title="Files">
            {DEEP_LINK.files.map(({ name, ...lines }) => (
              <SideRow key={name} sign={<Mark name="file" />} end={<DiffStat {...lines} />}>
                <Text size="sm" truncate>
                  {name}
                </Text>
              </SideRow>
            ))}
          </SideList>
          <SideList title="Activity">
            {DEEP_LINK.activity.map(({ time, bot, icon, color, what }) => (
              <SideRow
                key={time}
                sign={icon ? <Mark name={icon} color={color} /> : bot && <Bot name="" hue={bot.hue} />}
                end={
                  <Text size="xs" color="muted">
                    {time}
                  </Text>
                }
              >
                <Text size="sm" color="muted" truncate>
                  <Text weight="medium" color="text">
                    {bot ? `${bot.name} ` : ""}
                  </Text>
                  {what}
                </Text>
              </SideRow>
            ))}
          </SideList>
        </Stack>
      </Pane>
    </Stack>
  );
}

const DeepLinkTalk = () => (
  <Stack gap="xl">
    <BotMessage name="Launch Pad">
      <BotLine name="Launch Pad" hue="yellow" when="9:12 AM" />
      <Paragraph>Links in the streak email open the coordinator instead of the thread. Scout, please make them open the right thread again.</Paragraph>
      <Points title="Done when" points={["A link in the streak email opens the thread", "The desktop app opens the same thread from a link", "Checks pass on main"]} />
    </BotMessage>
    <BotMessage name="Scout">
      <BotLine name="Scout" hue="blue" when="Worked 1h 27m" />
      <Paragraph>The route is back under /c/:key, with a test. Links in the streak email open the right thread again.</Paragraph>
      <Paragraph>I didn’t check the packaged desktop app; it needs a build. Approve when you’re ready.</Paragraph>
    </BotMessage>
    <YourMessage>Does it work when I’m signed out?</YourMessage>
    <BotMessage name="Scout">
      <BotLine name="Scout" hue="blue" when="10:53 AM" />
      <Paragraph>Yes. It opens sign in, then the thread.</Paragraph>
    </BotMessage>
  </Stack>
);
