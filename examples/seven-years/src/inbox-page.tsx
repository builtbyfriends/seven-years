// The open item of the inbox. The list itself is in the sidebar.
import { BotLine, BotMessage, Button, Buttons, Composer, type ComposerProps, Conversation, Gap, IconButton, MenuButton, Pane, Paragraph, PersonLine, Strut, YourMessage } from "@doomed/seven-years";
import { type Node, Stack, Text } from "doomed";
import { EmptyStateQuestion, type EmptyStateProps } from "./empty-state";
import { DEEP_LINK, type INBOX } from "./project-data";

export interface InboxPageProps extends EmptyStateProps {
  /** Brings the sidebar back. */
  start?: Node;
  item: (typeof INBOX)[number] | undefined;
  composer: ComposerProps;
  sent: readonly string[];
  isApproved: boolean;
  onApprove: (isApproved: boolean) => void;
  onDone: () => void;
  onGo: (place: string) => void;
  onOther: () => void;
}

export function InboxPage({ start, item, composer, sent, isApproved, onApprove, onDone, onGo, onOther, ...question }: InboxPageProps) {
  if (!item) {
    return (
      <Pane label="Inbox" start={start} isFilled>
        <Stack height="fill" justify="center" align="center" gap="xs">
          <Text size="lg" weight="medium" role="heading">
            You’re all caught up
          </Text>
          <Text color="muted">What needs you shows up here.</Text>
        </Stack>
      </Pane>
    );
  }
  const { from, heading, text, place, open } = item;
  return (
    <Pane
      label="Inbox"
      start={start}
      stickToBottom={sent.length > 0}
      bar={[
        <Button key="where" label={open} icon="forward" size="sm" onPress={() => onGo(place)} />,
        <Gap key="gap" />,
        <IconButton key="done" label="Mark done" icon="check" onPress={onDone} />,
        <IconButton key="later" label="Remind me later" icon="clock" onPress={onOther} />,
        <MenuButton
          key="more"
          id="inbox-more"
          label="More"
          icon="more"
          entries={[
            { label: open, icon: "forward", onPress: () => onGo(place) },
            { label: "Mark done", icon: "check", onPress: onDone },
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
      <Conversation>
        <Text size="lg" weight="medium" role="heading">
          {heading}
        </Text>
        <BotMessage name={from.name}>
          {from.isBot ? <BotLine {...from} /> : <PersonLine {...from} />}
          <Paragraph>{text}</Paragraph>
          {place === "LP-9" && <EmptyStateQuestion {...question} />}
          {place === DEEP_LINK.id && (
            <Buttons>
              {isApproved
                ? [
                    <Text key="said" role="status" color="muted">
                      Approved. Lands in 2 min.
                    </Text>,
                    <Button key="undo" label="Undo" size="sm" onPress={() => onApprove(false)} />,
                  ]
                : [<Button key="approve" label="Approve" variant="solid" onPress={() => onApprove(true)} />]}
            </Buttons>
          )}
        </BotMessage>
        {sent.map((message, at) => (
          <YourMessage key={at}>{message}</YourMessage>
        ))}
      </Conversation>
    </Pane>
  );
}
