import { BotMessage, Button, CatchUp, CatchUpItem, Composer, type ComposerProps, Conversation, Crew, Gap, IconButton, MenuButton, Pane, Paragraph, Since, Strut, Tabs, YourMessage } from "@doomed/seven-years";
import { type Node, Stack } from "doomed";
import { EmptyStateQuestion } from "./empty-state";
import { BOTS, CREW, EMPTY_STATES } from "./project-data";

export interface ChatPaneProps {
  /** Brings the sidebar back. */
  start?: Node;
  /** Brings the panel next to the chat back. */
  end?: Node;
  composer: ComposerProps;
  isCrewOpen: boolean;
  isPicking: boolean;
  picked: string;
  /** The empty state that the person sent to Pixel. */
  answer: string;
  /** The person approved the pull request. */
  isApproved: boolean;
  sent: readonly string[];
  seconds: number;
  onToggleCrew: () => void;
  onTogglePicking: () => void;
  onPick: (id: string) => void;
  onAnswer: () => void;
  onReview: () => void;
  /** Opens the thread that landed. */
  onShow: () => void;
  onTogglePanel: () => void;
  onCopy: (text: string) => void;
  onOther: () => void;
}

export function ChatPane({ start, end, composer, isCrewOpen, isPicking, picked, answer, isApproved, sent, seconds, onToggleCrew, onTogglePicking, onPick, onAnswer, onReview, onShow, onTogglePanel, onCopy, onOther }: ChatPaneProps) {
  const answered = EMPTY_STATES.find(({ id }) => id === answer);
  return (
    <Pane
      label="Coordinator"
      start={start}
      stickToBottom={sent.length > 0}
      bar={[
        <Tabs key="tabs" label="Open tabs" value="chat" tabs={[{ value: "chat", label: "Coordinator", icon: "message" }]} onChange={onOther} />,
        <IconButton key="new" label="New tab" icon="add" onPress={onOther} />,
        <Gap key="gap" />,
        <Button key="invite" label="Invite" variant="ghost" onPress={onOther} />,
        <MenuButton
          key="more"
          id="chat-more"
          label="More"
          icon="more"
          entries={[
            { label: isCrewOpen ? "Fold the crew" : "Show the crew", icon: "bot", onPress: onToggleCrew },
            { label: end ? "Show the panel" : "Hide the panel", icon: "side-panel", onPress: onTogglePanel },
            "line",
            { label: "Copy the chat’s name", icon: "link", onPress: () => onCopy("Launch Pad") },
          ]}
        />,
        end,
      ]}
      dock={
        <Stack gap="none">
          <Composer {...composer} />
          <Strut height={16} />
        </Stack>
      }
    >
      <Conversation>
        <YourMessage>Where are we on streaks? I want it out this week.</YourMessage>
        <BotMessage name="Launch Pad">
          <Crew {...BOTS.launchPad} time="2h 20m" members={CREW} open={isCrewOpen} onToggle={onToggleCrew} seconds={seconds} />
          <Paragraph>Streaks are 8 of 13 threads in. If you pick an empty state by this afternoon, the rest can land Friday.</Paragraph>
        </BotMessage>
        <Stack gap="md">
          <Since>While you were away, 2h 14m</Since>
          <CatchUp>
            <CatchUpItem
              bot={BOTS.scout}
              what={isApproved ? "lands the deep link fix in 2 min" : "needs your approval"}
              thread={{ id: "LP-14", title: "Merge the deep link fix into main", status: isApproved ? "working" : "needs" }}
              action={<Button label={isApproved ? "Open" : "Review"} size="sm" onPress={onReview} />}
            />
            <CatchUpItem
              bot={BOTS.pixel}
              what={answered ? `builds ${answered.id}, ${answered.title}` : "needs you to pick one"}
              thread={{ id: "LP-9", title: "Pick an empty state for the board", status: answered ? "working" : "needs" }}
              action={!answered && <Button label="Pick" size="sm" onPress={onTogglePicking} />}
            >
              {isPicking && !answered && <EmptyStateQuestion picked={picked} answer={answer} onPick={onPick} onAnswer={onAnswer} onLater={onTogglePicking} />}
            </CatchUpItem>
            <CatchUpItem bot={BOTS.steward} what="landed #208 Streak counter" action={<Button label="Show" size="sm" variant="ghost" onPress={onShow} />} />
          </CatchUp>
        </Stack>
        {sent.map((message, index) => (
          <YourMessage key={index}>{message}</YourMessage>
        ))}
      </Conversation>
    </Pane>
  );
}
