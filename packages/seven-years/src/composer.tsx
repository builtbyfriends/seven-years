// Where the person writes, with the call that goes on in a drawer around it.
import { type Drawing, Input, type Node, Press, Scroll, Stack, Surface, Text } from "doomed";
import { IconButton } from "./button";
import { MenuButton, type MenuEntry } from "./menu";
import { CALL_TINT, callTint, type Hue } from "./design";
import { Avatars } from "./face";
import { Mark, Strut } from "./marks";

export interface ComposerProps {
  /** Such as "Ask Launch Pad or start a thread". */
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  /** What is behind the + button. */
  add: readonly MenuEntry[];
  /** Send becomes Stop while a bot replies. */
  onStop?: () => void;
  /** What goes on in this place, such as a bot that works, on the paper above the field. */
  note?: Node;
  /** The call that the person is in. */
  call?: CallProps;
}

export interface CallProps {
  name: string;
  /** Such as "12:04". */
  time: string;
  people: readonly { name: string; hue: Hue }[];
  /** What the person switched off. Deafened is also muted. */
  state: "on" | "muted" | "deafened";
  onMute: () => void;
  onDeafen: () => void;
  onLeave: () => void;
  transcript: readonly { id: string; name: string; text: string }[];
  isTranscriptOpen: boolean;
  onToggleTranscript: () => void;
  /** The pill shows while the pointer is over the drawer. */
  isPillShown: boolean;
  onHover: (isOver: boolean) => void;
}

const Field = ({ placeholder, value, onChange, onSend, add, onStop }: ComposerProps) => (
  <Surface glass palette="raised" color="surfaceHigh" border="strong" radius="lg" padding="none" label="Composer">
    <Stack direction="row" gap="sm" minHeight={48}>
      <Strut width={2} />
      <MenuButton id="composer-add" label="Add" icon="add" variant="outline" placement="top-start" entries={add} />
      <Input variant="plain" width="fill" label={placeholder} placeholder={placeholder} value={value} onChange={onChange} onSubmit={value.trim() === "" ? undefined : onSend} />
      {onStop ? (
        <IconButton label="Stop" icon="stop" variant="solid" onPress={onStop} />
      ) : (
        <IconButton label="Send" icon="send" variant="solid" disabled={value.trim() === ""} onPress={onSend} />
      )}
      <Strut width={2} />
    </Stack>
  </Surface>
);

const PALETTE = { on: "call", muted: "callMuted", deafened: "callDeafened" };
/** The call row, and as much above it as the round corners of the composer uncover. */
const TINT_HEIGHT = 64;

const tint = ({ width, height }: { width: number; height: number }): Drawing[] => [
  { box: true, x: 0, y: height - TINT_HEIGHT, width, height: TINT_HEIGHT, radius: 24, color: callTint, alpha: CALL_TINT },
];

/** It is a little wider than the messages, and stays in the middle below them. */
export const Composer = (props: ComposerProps) => (
  <Stack align="center">
    <Stack width="fill" maxWidth={640} gap="none">
      <InPlace {...props} />
    </Stack>
  </Stack>
);

function InPlace(props: ComposerProps) {
  const { call, note } = props;
  if (!call && !note) return <Field {...props} />;
  const paper = (
    <Surface key="paper" glass palette="raised" color="surfaceHigh" border="none" radius="lg" padding="none">
      <Stack gap="none">
        {note && <Note>{note}</Note>}
        {call?.isTranscriptOpen && <Transcript {...call} />}
        <Field {...props} />
      </Stack>
    </Surface>
  );
  if (!call) return paper;
  const content = [paper, <CallRow key="call" {...call} />];
  return (
    <Stack gap="none" align="center" onHoverChange={call.onHover}>
      {call.isPillShown && !call.isTranscriptOpen ? <TranscriptPill onPress={call.onToggleTranscript} /> : <Strut height={34} />}
      <Stack width="fill">
        <Surface glass palette={PALETTE[call.state]} color="control" border="none" radius="lg" padding="none" label="In a call">
          <Stack gap="none" backdrop={tint}>{content}</Stack>
        </Surface>
      </Stack>
    </Stack>
  );
}

const Note = ({ children }: { children?: Node }) => (
  <Stack direction="row" gap="sm" minHeight={40}>
    <Strut width={8} />
    {children}
    <Strut width={8} />
  </Stack>
);

const TranscriptPill = ({ onPress }: { onPress: () => void }) => (
  <Stack gap="none">
    <Press label="Transcript" variant="line" radius="full" compact onPress={onPress}>
      <Stack direction="row" gap="xs" align="center">
        <Mark name="list" color="muted" />
        <Text size="xs" weight="medium" color="muted">
          Transcript
        </Text>
        <Strut height={18} />
      </Stack>
    </Press>
    <Strut height={8} />
  </Stack>
);

const Transcript = ({ transcript, onToggleTranscript }: CallProps) => (
  <Stack direction="row" gap="none">
    <Strut width={16} />
    <Stack width="fill" gap="none" label="Transcript">
      <Stack direction="row" gap="none" align="center">
        <Strut height={36} />
        <Stack width="fill">
          <Text size="xs" weight="medium" color="muted">
            Transcript
          </Text>
        </Stack>
        <IconButton label="Close transcript" icon="chevron-down" onPress={onToggleTranscript} />
      </Stack>
      <Scroll maxHeight={138} gap="sm" stickToBottom label="What was said">
        {transcript.map(({ id, name, text }) => (
          <Stack key={id} direction="row" gap="sm">
            <Stack width="fill" maxWidth={40}>
              <Text size="sm" color="muted" weight="medium">
                {name}
              </Text>
            </Stack>
            <Stack width="fill">
              <Text size="sm">{text}</Text>
            </Stack>
          </Stack>
        ))}
      </Scroll>
      <Strut height={14} />
    </Stack>
    <Strut width={8} />
  </Stack>
);

const CallRow = ({ name, time, people, state, onMute, onDeafen, onLeave }: CallProps) => (
  <Stack direction="row" gap="xs" align="center" label={name}>
    <Strut width={4} height={40} />
    <Avatars people={people} hasLine={state !== "on"} />
    <Strut width={2} />
    <Text weight="medium" color="text">
      {name}
    </Text>
    <Stack width="fill">
      <Text size="xs" color="muted">
        {time}
      </Text>
    </Stack>
    <IconButton label={state === "on" ? "Mute" : "Unmute"} icon={state === "on" ? "mic" : "mic-off"} color={state === "on" ? undefined : "accent"} onPress={onMute} />
    <IconButton label={state === "deafened" ? "Undeafen" : "Deafen"} icon={state === "deafened" ? "headphones-off" : "headphones"} color={state === "deafened" ? "accent" : undefined} onPress={onDeafen} />
    <IconButton label="Leave call" icon="hang-up" color="danger" onPress={onLeave} />
    <Strut width={4} />
  </Stack>
);
