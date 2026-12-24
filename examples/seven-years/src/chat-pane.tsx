import { BotMessage, Button, Buttons, CatchUp, CatchUpItem, Composer, type ComposerProps, Conversation, Crew, Gap, IconButton, Pane, Paragraph, Question, Since, Strut, Tabs, YourMessage } from "@doomed/seven-years";
import { Stack } from "doomed";
import { BOTS, CREW, EMPTY_STATES } from "./project-data";

export interface ChatPaneProps {
  composer: ComposerProps;
  isCrewOpen: boolean;
  isPicking: boolean;
  picked: string;
  /** The empty state that the person sent to Pixel. */
  answer: string;
  sent: readonly string[];
  seconds: number;
  onToggleCrew: () => void;
  onTogglePicking: () => void;
  onPick: (id: string) => void;
  onAnswer: () => void;
  onReview: () => void;
  onOther: () => void;
}

export function ChatPane({ composer, isCrewOpen, isPicking, picked, answer, sent, seconds, onToggleCrew, onTogglePicking, onPick, onAnswer, onReview, onOther }: ChatPaneProps) {
  const answered = EMPTY_STATES.find(({ id }) => id === answer);
  return (
    <Pane
      label="Coordinator"
      stickToBottom={sent.length > 0}
      bar={[
        <Tabs key="tabs" label="Open tabs" value="chat" tabs={[{ value: "chat", label: "Coordinator", icon: "message" }]} onChange={onOther} />,
        <IconButton key="new" label="New tab" icon="add" onPress={onOther} />,
        <Gap key="gap" />,
        <Button key="invite" label="Invite" variant="ghost" onPress={onOther} />,
        <IconButton key="more" label="More" icon="more" onPress={onOther} />,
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
          <Paragraph>Streaks are 8 of 13 threads in. If you pick an empty state by this afternoon, the rest can land Thursday.</Paragraph>
        </BotMessage>
        <Stack gap="md">
          <Since>While you were away, 2h 14m</Since>
          <CatchUp>
            <CatchUpItem
              bot={BOTS.scout}
              what="needs your approval"
              thread={{ id: "LP-14", title: "Merge the deep link fix into main", status: "needs" }}
              action={<Button label="Review" size="sm" onPress={onReview} />}
            />
            <CatchUpItem
              bot={BOTS.pixel}
              what={answered ? `builds ${answered.id}, ${answered.title}` : "needs you to pick one"}
              thread={{ id: "LP-9", title: "Pick an empty state for the board", status: answered ? "done" : "needs" }}
              action={!answered && <Button label="Pick" size="sm" onPress={onTogglePicking} />}
            >
              {isPicking && !answered && (
                <Stack gap="sm">
                  <Question label="Which empty state should the board use?" answers={EMPTY_STATES} picked={picked} onPick={onPick} />
                  <Buttons>
                    <Button label={`Use ${picked}`} variant="solid" onPress={onAnswer} />
                    <Button label="Decide later" variant="ghost" onPress={onTogglePicking} />
                  </Buttons>
                </Stack>
              )}
            </CatchUpItem>
            <CatchUpItem bot={BOTS.steward} what="landed #208 Streak counter" action={<Button label="Show" size="sm" variant="ghost" onPress={onOther} />} />
          </CatchUp>
        </Stack>
        {sent.map((message, index) => (
          <YourMessage key={index}>{message}</YourMessage>
        ))}
      </Conversation>
    </Pane>
  );
}
