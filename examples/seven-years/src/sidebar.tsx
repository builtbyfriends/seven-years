// The rail and, next to it, what is in the open place: the server, direct messages, the inbox or the settings.
import { IconButton, NavGroup, NavRow, NewsRow, RailLine, RailTile, type SevenYearsIcon, Sidebar, SidebarAlert, SidebarTitle } from "@doomed/seven-years";
import { type Node, Stack } from "doomed";
import { CHANNELS, DIRECT, type INBOX } from "./project-data";
import { MAKE_A_BOT } from "./places";

export type Section = "server" | "messages" | "inbox" | "settings";
/** Groups that can fold. */
export const FOLDS = ["projects", "channels", "today", "earlier"] as const;
export type Fold = (typeof FOLDS)[number];

const SETTINGS = [
  { label: "Account", icon: "person" },
  { label: "Appearance", icon: "moon" },
  { label: "Notifications", icon: "bell" },
  { label: "Bots", icon: "bot" },
  { label: "Models", icon: "bolt" },
  { label: "Connectors", icon: "link" },
  { label: "Repositories", icon: "pull-request" },
  { label: "Plan and credits", icon: "file" },
] as const satisfies readonly { label: string; icon: SevenYearsIcon }[];

export interface WorkspaceSidebarProps {
  section: Section;
  place: string;
  /** One thread is open. */
  isInThread: boolean;
  /** Something waits for the person. */
  needsYou: boolean;
  /** The groups that are folded. */
  folded: readonly Fold[];
  inbox: typeof INBOX;
  /** The items that still wait for the person. */
  waiting: readonly string[];
  openItem: string | undefined;
  /** The page of the settings. */
  setting: string;
  onGo: (place: string) => void;
  canGoBack: boolean;
  onBack: () => void;
  onHide: () => void;
  onFold: (fold: Fold) => void;
  onOpenItem: (id: string) => void;
  onSetting: (setting: string) => void;
  onSearch: () => void;
  isInCall: boolean;
  /** Goes into the call, or shows what was said in it. */
  onCall: () => void;
  /** The person's own menu. */
  account: Node;
}

export function WorkspaceSidebar(props: WorkspaceSidebarProps) {
  const { section, needsYou, account, canGoBack, onGo, onBack, onHide, onSearch } = props;
  const tile = (label: string, place = label, isOpen = props.place === place) => ({ label, selected: isOpen, onPress: () => onGo(place) });
  return (
    <Sidebar
      isWide={section === "inbox"}
      bar={[
        <IconButton key="hide" label="Hide sidebar" icon="sidebar" onPress={onHide} />,
        <IconButton key="search" label="Search" icon="search" onPress={onSearch} />,
        <IconButton key="back" label="Back" icon="back" disabled={!canGoBack} onPress={onBack} />,
      ]}
      rail={[
        <RailTile key="messages" icon="message" {...tile("Direct messages", "Maya", section === "messages")} />,
        <RailTile key="inbox" icon="inbox" news={needsYou ? "needs" : undefined} {...tile("Inbox")} />,
        <RailLine key="line" />,
        <RailTile key="acme" {...tile("Acme Studio", "Launch Pad", section === "server")} />,
        <RailTile key="notes" news="unread" {...tile("Field Notes")} selected={false} />,
        <RailTile key="door" {...tile("Side Door")} selected={false} />,
        <RailTile key="add" icon="add" {...tile("Add a server")} selected={false} />,
      ]}
      railEnd={[<RailTile key="settings" icon="settings" {...tile("Settings")} />, <Stack key="me">{account}</Stack>]}
      footer={<SidebarAlert title="Main is failing" detail="API cards, since 11:02" onPress={() => onGo("Changes")} />}
    >
      {section === "messages" ? <Messages {...props} /> : section === "inbox" ? <Inbox {...props} /> : section === "settings" ? <Settings {...props} /> : <Server {...props} />}
    </Sidebar>
  );
}

function Server({ place, isInThread, needsYou, folded, isInCall, onGo, onFold, onCall }: WorkspaceSidebarProps) {
  const row = (name: string) => ({ label: name, selected: place === name, onPress: () => onGo(name) });
  const news = needsYou ? "needs" : undefined;
  const isInProject = isInThread || place === "Launch Pad" || place === "Threads" || place === "Library";
  return [
    <SidebarTitle key="title" title="Acme Studio">
      <IconButton label="New chat" icon="new-chat" variant="outline" onPress={() => onGo("New chat")} />
    </SidebarTitle>,
    <NavRow key="changes" icon="pull-request" {...row("Changes")} />,
    <NavRow key="bots" icon="bot" {...row("Bots")} selected={place === "Bots" || place === MAKE_A_BOT} />,
    <NavRow key="schedules" icon="clock" {...row("Schedules")} />,
    <NavGroup key="projects" label="Projects" open={!folded.includes("projects")} onToggle={() => onFold("projects")}>
      <NavRow icon="board" hue="blue" holdsPlace={isInProject} news={isInProject ? undefined : news} {...row("Launch Pad")} />
      {isInProject && [
        <NavRow key="threads" icon="list" isNested news={news} {...row("Threads")} selected={isInThread || place === "Threads"} />,
        <NavRow key="library" icon="file" isNested {...row("Library")} />,
      ]}
      <NavRow icon="board" hue="green" {...row("Habit tracker")} />
      <NavRow icon="board" hue="orange" {...row("Site refresh")} />
    </NavGroup>,
    <NavGroup key="channels" label="Channels" open={!folded.includes("channels")} onToggle={() => onFold("channels")}>
      {CHANNELS.map((name) => (
        <NavRow key={name} icon="channel" {...row(name)} />
      ))}
      <NavRow icon="voice" note={isInCall ? "In call" : "Join"} label="Standup" onPress={onCall} />
    </NavGroup>,
  ];
}

const Messages = ({ place, onGo }: WorkspaceSidebarProps) => [
  <SidebarTitle key="title" title="Direct messages">
    <IconButton label="New message" icon="new-chat" variant="outline" onPress={() => onGo("New message")} />
  </SidebarTitle>,
  ...DIRECT.map(({ name }) => <NavRow key={name} label={name} selected={place === name} onPress={() => onGo(name)} />),
];

function Inbox({ inbox, waiting, openItem, folded, onFold, onOpenItem }: WorkspaceSidebarProps) {
  const days = [
    { day: "Today", fold: "today" },
    { day: "Earlier", fold: "earlier" },
  ] as const;
  return [
    <SidebarTitle key="title" title="Inbox" />,
    ...days.map(({ day, fold }) => {
      const items = inbox.filter((item) => item.day === day);
      if (items.length === 0) return null;
      return (
        <NavGroup key={day} label={day} isFirst={day === inbox[0]?.day} open={!folded.includes(fold)} onToggle={() => onFold(fold)}>
          {items.map(({ id, title, detail, icon, person }) => (
            <NewsRow
              key={id}
              title={title}
              detail={detail}
              icon={icon === "status-needs" && !waiting.includes(id) ? "status-done" : icon}
              person={person}
              news={waiting.includes(id) ? "needs" : undefined}
              selected={id === openItem}
              onPress={() => onOpenItem(id)}
            />
          ))}
        </NavGroup>
      );
    }),
  ];
}

const Settings = ({ setting, onSetting }: WorkspaceSidebarProps) => [
  <SidebarTitle key="title" title="Settings" />,
  ...SETTINGS.map(({ label, icon }) => <NavRow key={label} label={label} icon={icon} selected={label === setting} onPress={() => onSetting(label)} />),
];
