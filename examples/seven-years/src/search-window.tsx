// Finds a thread, a person, a channel or a page, and runs the few actions that don't have a place of their own.
import { Avatar, Mark, type SevenYearsIcon, StatusMark, type Thread } from "@doomed/seven-years";
import { CommandPalette } from "doomed";
import type { Theme } from "./appearance";
import { CHANNELS, DIRECT } from "./project-data";

const PAGES = [
  { place: "Launch Pad", icon: "message", detail: "Chat" },
  { place: "Threads", icon: "list", detail: "Launch Pad" },
  { place: "Library", icon: "file", detail: "Launch Pad" },
  { place: "Inbox", icon: "inbox" },
  { place: "Settings", icon: "settings" },
] as const satisfies readonly { place: string; icon: SevenYearsIcon; detail?: string }[];

export interface SearchWindowProps {
  open: boolean;
  threads: readonly Thread[];
  onGo: (place: string) => void;
  onTheme: (theme: Theme) => void;
  onClose: () => void;
}

export const SearchWindow = ({ open, threads, onGo, onTheme, onClose }: SearchWindowProps) => (
  <CommandPalette
    id="search"
    open={open}
    label="Search"
    inputLabel="Search everything"
    placeholder="Search threads, people and pages"
    onDismiss={onClose}
    groups={[
      { heading: "Threads", items: threads.map(({ id, title, status }) => ({ id, label: `${id} ${title}`, picture: <StatusMark status={status} />, onSelect: () => onGo(id) })) },
      { heading: "Pages", items: PAGES.map(({ place, icon, ...rest }) => ({ id: place, label: place, picture: <Mark name={icon} color="muted" />, ...rest, onSelect: () => onGo(place) })) },
      { heading: "People", items: DIRECT.map(({ name, hue }) => ({ id: name, label: name, picture: <Avatar name={name} hue={hue} />, detail: "Direct message", onSelect: () => onGo(name) })) },
      { heading: "Channels", items: CHANNELS.map((name) => ({ id: name, label: name, picture: <Mark name="channel" color="muted" />, onSelect: () => onGo(name) })) },
      {
        heading: "Actions",
        items: [
          { id: "use-dark", label: "Use the dark theme", picture: <Mark name="moon" color="muted" />, onSelect: () => onTheme("dark") },
          { id: "use-light", label: "Use the light theme", picture: <Mark name="moon" color="muted" />, onSelect: () => onTheme("light") },
        ],
      },
    ]}
  />
);
