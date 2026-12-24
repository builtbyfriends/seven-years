import { IconButton, NavGroup, NavRow, RailLine, RailPerson, RailTile, Sidebar, SidebarAlert, SidebarTitle } from "@doomed/seven-years";

export type Fold = "projects" | "channels";

export interface WorkspaceSidebarProps {
  place: string;
  /** One thread is open. */
  isInThread: boolean;
  /** Something waits for the person. */
  needsYou: boolean;
  isProjectsOpen: boolean;
  isChannelsOpen: boolean;
  onGo: (place: string) => void;
  onBack: () => void;
  onFold: (fold: Fold) => void;
}

export function WorkspaceSidebar({ place, isInThread, needsYou, isProjectsOpen, isChannelsOpen, onGo, onBack, onFold }: WorkspaceSidebarProps) {
  const row = (name: string) => ({ label: name, selected: place === name, onPress: () => onGo(name) });
  const news = needsYou ? "needs" : undefined;
  return (
    <Sidebar
      bar={[
        <IconButton key="hide" label="Hide sidebar" icon="sidebar" onPress={() => onGo("Launch Pad")} />,
        <IconButton key="search" label="Search" icon="search" onPress={() => onGo("Search")} />,
        <IconButton key="back" label="Back" icon="back" onPress={onBack} />,
      ]}
      rail={[
        <RailTile key="messages" icon="message" news="unread" {...row("Direct messages")} />,
        <RailTile key="inbox" icon="inbox" news={news} {...row("Inbox")} />,
        <RailLine key="line" />,
        <RailTile key="acme" label="Acme Studio" selected onPress={() => onGo("Launch Pad")} />,
        <RailTile key="notes" news="unread" {...row("Field Notes")} />,
        <RailTile key="door" {...row("Side Door")} />,
        <RailTile key="add" icon="add" {...row("Add a server")} />,
      ]}
      railEnd={[
        <RailTile key="settings" icon="settings" {...row("Settings")} />,
        <RailPerson key="me" name="Nora" hue="me" onPress={() => onGo("Settings")} />,
      ]}
      footer={<SidebarAlert title="Main is failing" detail="API cards, since 11:02" onPress={() => onGo("Changes")} />}
    >
      <SidebarTitle title="Acme Studio">
        <IconButton label="New chat" icon="new-chat" variant="outline" onPress={() => onGo("New chat")} />
      </SidebarTitle>
      <NavRow icon="pull-request" {...row("Changes")} />
      <NavRow icon="bot" {...row("Bots")} />
      <NavRow icon="clock" {...row("Schedules")} />
      <NavGroup label="Projects" open={isProjectsOpen} onToggle={() => onFold("projects")}>
        <NavRow icon="board" hue="blue" holdsPlace={isInThread || place === "Threads" || place === "Library"} {...row("Launch Pad")} />
        <NavRow icon="list" isNested news={news} {...row("Threads")} selected={isInThread || place === "Threads"} />
        <NavRow icon="file" isNested {...row("Library")} />
        <NavRow icon="board" hue="green" {...row("Habit tracker")} />
        <NavRow icon="board" hue="orange" {...row("Site refresh")} />
      </NavGroup>
      <NavGroup label="Channels" open={isChannelsOpen} onToggle={() => onFold("channels")}>
        <NavRow icon="channel" news="unread" {...row("general")} />
        <NavRow icon="channel" {...row("design")} />
        <NavRow icon="voice" note="In call" {...row("Standup")} />
      </NavGroup>
    </Sidebar>
  );
}
