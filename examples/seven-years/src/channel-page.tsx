// A channel: people and bots talk, and everyone in the server can read it.
import { Bot, BotLine, BotMessage, Button, Composer, type ComposerProps, Conversation, Gap, IconButton, MenuButton, Pane, Paragraph, PersonLine, PictureCard, Strut, Tabs } from "@doomed/seven-years";
import { Canvas, Stack, Text, type Node } from "doomed";
import { EmptyStatePictures, type EmptyStateProps } from "./empty-state";
import { BOTS, GENERAL, ME } from "./project-data";

export interface ChannelPageProps extends EmptyStateProps {
  /** Brings the sidebar back. */
  start?: Node;
  name: string;
  composer: ComposerProps;
  sent: readonly string[];
  onGo: (place: string) => void;
  onCopy: (text: string) => void;
  onOther: () => void;
}

export function ChannelPage({ start, name, composer, sent, onGo, onCopy, onOther, ...question }: ChannelPageProps) {
  const isDesign = name === "design";
  const tabs = [{ value: name, label: name, icon: "channel" as const }, ...(isDesign ? [{ value: "LP-9", label: "Pick an empty state", icon: "board" as const }] : [])];
  return (
    <Pane
      label={name}
      start={start}
      stickToBottom={sent.length > 0}
      bar={[
        <Tabs key="tabs" label="Open tabs" value={name} tabs={tabs} onChange={onGo} />,
        <IconButton key="new" label="New tab" icon="add" onPress={onOther} />,
        <Gap key="gap" />,
        <IconButton key="members" label="Members" icon="person" onPress={onOther} />,
        <IconButton key="call" label="Start a call" icon="voice" onPress={onOther} />,
        <MenuButton
          key="more"
          id="channel-more"
          label="More"
          icon="more"
          entries={[
            { label: "Copy the name", icon: "link", onPress: () => onCopy(`#${name}`) },
            isDesign && { label: "Open LP-9", icon: "list", onPress: () => onGo("LP-9") },
          ]}
        />,
      ]}
      dock={
        <Stack gap="none">
          <Composer {...composer} note={isDesign && <PixelNote isAnswered={question.answer !== ""} onOpen={() => onGo("LP-9")} />} />
          <Strut height={16} />
        </Stack>
      }
    >
      <Conversation>
        {isDesign ? <DesignTalk {...question} /> : GENERAL.map(({ from, hue, time, text }) => (
          <BotMessage key={time} name={from}>
            <PersonLine name={from} hue={hue} when={time} />
            <Paragraph>{text}</Paragraph>
          </BotMessage>
        ))}
        {sent.map((message, at) => (
          <BotMessage key={at} name="You">
            <PersonLine {...ME} when="Now" />
            <Paragraph>{message}</Paragraph>
          </BotMessage>
        ))}
      </Conversation>
    </Pane>
  );
}

const PixelNote = ({ isAnswered, onOpen }: { isAnswered: boolean; onOpen: () => void }) => [
  <Bot key="bot" name="" hue={BOTS.pixel.hue} on="surfaceHigh" />,
  <Stack key="what" width="fill">
    <Text truncate>{isAnswered ? "Pixel is working on Pick an empty state for the board" : "Pixel needs you to pick an empty state for the board"}</Text>
  </Stack>,
  <Button key="open" label="Open" size="sm" variant="ghost" onPress={onOpen} />,
];

const DesignTalk = (question: Omit<EmptyStateProps, "onAnswer">) => (
  <Stack gap="xl">
    <BotMessage name="Sam">
      <PersonLine name="Sam" hue="red" when="9:41 AM" />
      <Paragraph>Shared the new onboarding sketch. The empty board still feels cold.</Paragraph>
      <Stack direction="row" gap="sm">
        <PictureCard label="onboarding-sketch.png">
          <Canvas plain label="" width={162} height={102} shapes={[{ box: true, x: 0, y: 0, width: 162, height: 102, radius: 6, color: "control" }]} />
        </PictureCard>
      </Stack>
    </BotMessage>
    <BotMessage name="Maya">
      <PersonLine name="Maya" hue="cyan" when="9:44 AM" />
      <Text size="lg">
        <Text weight="medium" mark="accent">
          @Pixel
        </Text>
        {" can you try three warmer empty states? Keep the robots."}
      </Text>
    </BotMessage>
    <BotMessage name="Pixel">
      <BotLine {...BOTS.pixel} when="Worked 2m 10s" />
      <Paragraph>Here are three. I’d go with the second: the robots wave you in and the first thread is already typed.</Paragraph>
      <EmptyStatePictures {...question} />
    </BotMessage>
  </Stack>
);
