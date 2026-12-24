// Making a bot: the person says what it should do, and next to that is what the bot will be.
import { About, Bot, BotLine, BotMessage, Button, Composer, type ComposerProps, Conversation, Crumbs, Detail, Pane, Paragraph, Strut, Tag, Chip, YourMessage } from "@doomed/seven-years";
import { Input, type Node, Press, Stack, Text, TextArea, type Used } from "doomed";
import { type Bots, canMake, FACES } from "./bots";

export interface MakeBotPageProps extends Used<typeof Bots> {
  key?: string | number;
  start?: Node;
  composer: ComposerProps;
  onGo: (place: string) => void;
}

const SETUP = { name: "Setup", hue: "cyan" } as const;

export function MakeBotPage({ start, state, actions, composer, onGo }: MakeBotPageProps) {
  const who = { name: state.name.trim() || "New bot", hue: state.hue };
  const isNameTaken = state.name.trim() !== "" && !canMake(state);
  const discard = () => {
    actions.discard();
    onGo("Bots");
  };
  const make = () => {
    actions.make();
    onGo("Bots");
  };
  return (
    <Stack direction="row" gap="none" divided width="fill" height="fill">
      <Pane
        key="setup"
        label="Make a bot"
        start={start}
        stickToBottom={state.said.length > 0}
        bar={<Crumbs path={[{ label: "Bots", onPress: () => onGo("Bots") }]} title="Make a bot" />}
        dock={
          <Stack gap="none">
            <Composer {...composer} placeholder="Say what to change" value={state.message} onChange={(message) => actions.write({ message })} onSend={() => actions.tell()} />
            <Strut height={16} />
          </Stack>
        }
      >
        <Conversation>
          <Stack key="intro" gap="sm">
            <Stack direction="row" gap="none">
              <Bot {...SETUP} size={32} />
            </Stack>
            <Text size="lg" weight="medium" role="heading">
              Set up a bot
            </Text>
            <Text size="sm" color="muted">
              Say what the bot should do. It gets a name, tone and face.
            </Text>
          </Stack>
          <YourMessage key="ask">A bot that watches Sentry for new errors in launch-pad and starts a thread with the steps to reproduce it</YourMessage>
          <BotMessage key="answer" name="Setup">
            <BotLine {...SETUP} when="2m" />
            <Paragraph>Here’s a first version. It checks Sentry every hour, starts a thread on the Launch Pad board for each new error, and links it in #general.</Paragraph>
            <Paragraph>Change anything on the right, or tell me here.</Paragraph>
          </BotMessage>
          {state.said.flatMap((message, at) => [
            <YourMessage key={`said ${at}`}>{message}</YourMessage>,
            <BotMessage key={`done ${at}`} name="Setup">
              <BotLine {...SETUP} when="now" />
              <Paragraph>{`Done. I added that to what ${who.name} does.`}</Paragraph>
            </BotMessage>,
          ])}
        </Conversation>
      </Pane>
      <Pane
        key="draft"
        label="Draft"
        maxWidth={492}
        bar={[
          <About key="about" who={who} detail="Made by you in Launch Pad">
            <Tag>DRAFT</Tag>
          </About>,
          <Button key="discard" label="Discard draft" variant="ghost" onPress={discard} />,
          <Button key="make" label="Make bot" variant="solid" disabled={!canMake(state)} onPress={make} />,
        ]}
      >
        <Stack gap="md">
          <Stack direction="row" gap="xs" label="Face" a11y={{ role: "radiogroup" }}>
            {FACES.map((hue) => (
              <Press key={hue} label={`Face in ${hue}`} variant={hue === state.hue ? "line" : "ghost"} compact radius="md" a11y={{ role: "radio", checked: hue === state.hue }} onPress={() => actions.pickFace({ hue })}>
                <Bot name="" hue={hue} size={24} />
              </Press>
            ))}
          </Stack>
          <Labeled name="Name" problem={isNameTaken ? "Another bot has this name" : undefined}>
            <Input label="Name" value={state.name} onChange={(value) => actions.edit({ field: "name", value })} />
          </Labeled>
          <Labeled name="What it does">
            <TextArea label="What it does" value={state.does} onChange={(value) => actions.edit({ field: "does", value })} />
          </Labeled>
          <Labeled name="Tone">
            <Input label="Tone" value={state.tone} onChange={(value) => actions.edit({ field: "tone", value })} />
          </Labeled>
          <Stack gap="none">
            <Detail name="Model">
              <Chip>Sonnet 5.5</Chip>
            </Detail>
            <Detail name="Projects">
              <Chip>Launch Pad</Chip>
            </Detail>
            <Detail name="Connectors">
              <Stack direction="row" gap="xs">
                <Chip>Sentry</Chip>
                <Chip>Linear</Chip>
              </Stack>
            </Detail>
            <Detail name="Can use">
              <Stack direction="row" gap="xs">
                <Chip>Web</Chip>
                <Chip>Terminal</Chip>
              </Stack>
            </Detail>
            <Detail name="Runs">When mentioned and every hour</Detail>
          </Stack>
        </Stack>
      </Pane>
    </Stack>
  );
}

const Labeled = ({ name, problem, children }: { name: string; problem?: string; children?: Node }) => (
  <Stack gap="xs">
    <Text size="xs" weight="medium" color="muted">
      {name}
    </Text>
    {children}
    {problem && (
      <Text size="xs" color="danger" role="status">
        {problem}
      </Text>
    )}
  </Stack>
);
