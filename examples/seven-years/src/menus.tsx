// What is in the menus of the app.
import { Bot, type ComposerProps, MenuButton, PersonMenu, statusLabel, StatusMark } from "@doomed/seven-years";
import type { Theme } from "./appearance";
import { type State, STATES } from "./lists";
import { BOTS, DIRECT, flatThreads, ME, THREADS } from "./project-data";

export interface AccountMenuProps {
  theme: Theme;
  onTheme: (theme: Theme) => void;
  onSettings: () => void;
}

export const AccountMenu = ({ theme, onTheme, onSettings }: AccountMenuProps) => (
  <PersonMenu
    id="account"
    {...ME}
    entries={[
      { heading: "Acme Studio" },
      { label: "Settings", icon: "settings", onPress: onSettings },
      {
        label: "Theme",
        icon: "moon",
        items: [
          { label: "Light", isOn: theme === "light", onPress: () => onTheme("light") },
          { label: "Dark", isOn: theme === "dark", onPress: () => onTheme("dark") },
          { label: "Same as the computer", isOn: theme === "system", onPress: () => onTheme("system") },
        ],
      },
    ]}
  />
);

const WORKERS = [BOTS.scout, BOTS.pixel, BOTS.juno, BOTS.ledger];

/** What + in the composer adds to the message. */
export const addEntries = (onMention: (name: string) => void): ComposerProps["add"] => [
  { label: "Bring in a bot", icon: "bot", items: WORKERS.map((bot) => ({ label: bot.name, picture: <Bot {...bot} />, onPress: () => onMention(bot.name) })) },
  { label: "Mention a person", icon: "person", items: DIRECT.map(({ name }) => ({ label: name, icon: "person", onPress: () => onMention(name) })) },
];

export interface FilterMenuProps {
  states: readonly State[];
  onFilter: (status: State) => void;
  onClear: () => void;
}

const COUNTS = Object.fromEntries(STATES.map((status) => [status, flatThreads(THREADS).filter(({ thread }) => thread.status === status).length]));

export const FilterMenu = ({ states, onFilter, onClear }: FilterMenuProps) => (
  <MenuButton
    id="filter"
    label="Filter"
    icon="filter"
    count={states.length}
    entries={[
      { heading: "Show only" },
      ...STATES.map((status) => ({ label: statusLabel[status], detail: String(COUNTS[status]), picture: <StatusMark status={status} />, isChecked: states.includes(status), onPress: () => onFilter(status) })),
      ...(states.length > 0 ? (["line", { label: "Clear the filter", icon: "close", onPress: onClear }] as const) : []),
    ]}
  />
);
