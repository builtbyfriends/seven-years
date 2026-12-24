// Direct messages with one person, and next to it what is known about them.
import { Avatar, BotMessage, Button, Buttons, Composer, type ComposerProps, Conversation, Fact, Gap, IconButton, Item, MenuButton, Pane, Paragraph, PersonLine, SideList, Strut, type Thread, ThreadList, YourMessage } from "@doomed/seven-years";
import { type Node, Stack, Text } from "doomed";
import { ME, type Person } from "./project-data";

export interface DirectPageProps {
  /** Brings the sidebar back. */
  start?: Node;
  person: Person;
  threads: readonly Thread[];
  composer: ComposerProps;
  sent: readonly string[];
  seconds: number;
  isProfileOpen: boolean;
  onToggleProfile: () => void;
  onGo: (place: string) => void;
  onCopy: (text: string) => void;
  onOther: () => void;
}

export function DirectPage({ start, person, threads, composer, sent, seconds, isProfileOpen, onToggleProfile, onGo, onCopy, onOther }: DirectPageProps) {
  return (
    <Stack direction="row" gap="none" divided width="fill" height="fill">
      <Pane
        key="chat"
        label={person.name}
        start={start}
        stickToBottom={sent.length > 0}
        bar={[
          <Strut key="before" width={3} />,
          <Avatar key="face" name={person.name} hue={person.hue} />,
          <Text key="name" weight="medium" role="heading">
            {person.name}
          </Text>,
          <Gap key="gap" />,
          <IconButton key="profile" label={isProfileOpen ? "Hide profile" : "Show profile"} icon="person" selected={isProfileOpen} onPress={onToggleProfile} />,
          <IconButton key="call" label="Start a call" icon="voice" onPress={onOther} />,
          <MenuButton
          key="more"
          id="direct-more"
          label="More"
          icon="more"
          entries={[
            { label: isProfileOpen ? "Hide the profile" : "Show the profile", icon: "person", onPress: onToggleProfile },
            { label: "Copy the email address", icon: "link", onPress: () => onCopy(person.facts[2][1]) },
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
          {person.talk.map(({ from, time, text }) =>
            from === ME.name ? (
              <YourMessage key={time}>{text}</YourMessage>
            ) : (
              <BotMessage key={time} name={from}>
                <PersonLine name={person.name} hue={person.hue} when={time} />
                <Paragraph>{text}</Paragraph>
              </BotMessage>
            ),
          )}
          {sent.map((message, at) => (
            <YourMessage key={at}>{message}</YourMessage>
          ))}
        </Conversation>
      </Pane>
      {isProfileOpen && (
        <Pane
          key="profile"
          label="Profile"
          maxWidth={400}
          bar={[
            <Strut key="before" width={3} />,
            <Text key="title" weight="medium">
              Profile
            </Text>,
            <Gap key="gap" />,
            <IconButton key="close" label="Close profile" icon="close" onPress={onToggleProfile} />,
          ]}
        >
          <Stack direction="row" gap="none">
            <Strut width={4} />
            <Stack width="fill" gap="lg">
              <Stack gap="sm">
                <Stack direction="row" gap="none">
                  <Avatar name={person.name} hue={person.hue} size={64} />
                </Stack>
                <Text size="lg" weight="medium">
                  {person.name}
                </Text>
                <Text size="sm" color="muted">
                  {person.about}
                </Text>
                <Buttons>
                  <Button label="Call" icon="voice" variant="solid" onPress={onOther} />
                  <IconButton label={`More about ${person.name}`} icon="more" onPress={onOther} />
                </Buttons>
              </Stack>
              <Stack gap="none">
                {person.facts.map(([name, value]) => (
                  <Fact key={name} name={name}>
                    {value}
                  </Fact>
                ))}
              </Stack>
              <SideList title="Projects">
                {person.projects.map(({ title, detail }) => (
                  <Item key={title} icon="board" title={title} detail={detail} onPress={() => onGo(title)} />
                ))}
              </SideList>
              <SideList title="Threads">
                <ThreadList threads={threads} seconds={seconds} onPress={onGo} />
              </SideList>
            </Stack>
            <Strut width={4} />
          </Stack>
        </Pane>
      )}
    </Stack>
  );
}
