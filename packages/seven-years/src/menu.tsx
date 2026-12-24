// Menus: what is behind More, + and the person's face.
import { Menu, type MenuItem, type Node, Stack, Text } from "doomed";
import type { Hue } from "./design";
import { Avatar } from "./face";
import type { SevenYearsIcon } from "./icons";
import { Mark } from "./marks";

interface Line {
  label: string;
  icon?: SevenYearsIcon;
  /** Instead of an icon, such as a bot or the state of a thread. */
  picture?: Node;
  /** Such as how many there are, at the end. */
  detail?: string;
}

export type MenuEntry =
  | (Line & { onPress: () => void; shortcut?: string; isDanger?: boolean; items?: undefined })
  /** One of a set. */
  | (Line & { onPress: () => void; isOn: boolean; items?: undefined })
  /** A check. The menu stays open, because more than one can be on. */
  | (Line & { onPress: () => void; isChecked: boolean; items?: undefined })
  /** Opens to the side. */
  | (Line & { items: readonly MenuEntry[] })
  | { heading: string }
  | "line";

const toItems = (entries: readonly (MenuEntry | false | undefined)[]): MenuItem[] =>
  entries.flatMap((entry): MenuItem[] => {
    if (!entry) return [];
    if (entry === "line") return [{ divider: true }];
    if ("heading" in entry) return [entry];
    const { label, icon, picture = icon && <Mark name={icon} color={"isDanger" in entry && entry.isDanger ? "danger" : "muted"} />, detail } = entry;
    const line = { id: label, label, picture, detail };
    if (entry.items) return [{ ...line, items: toItems(entry.items) }];
    const { onPress } = entry;
    if ("isChecked" in entry) return [{ ...line, checked: entry.isChecked, keepOpen: true, onSelect: onPress }];
    if ("isOn" in entry) return [{ ...line, checked: entry.isOn, onSelect: onPress }];
    return [{ ...line, shortcut: entry.shortcut, color: entry.isDanger ? "danger" : undefined, onSelect: onPress }];
  });

export interface MenuButtonProps {
  key?: string | number;
  /** One of its own for each menu on the screen. */
  id: string;
  label: string;
  icon: SevenYearsIcon;
  /** What is false isn't there. */
  entries: readonly (MenuEntry | false | undefined)[];
  variant?: "ghost" | "outline";
  placement?: "bottom-start" | "bottom-end" | "top-start" | "right-start";
  /** Next to the icon while something in the menu is on. */
  count?: number;
}

export const MenuButton = ({ id, label, icon, entries, variant = "ghost", placement = "bottom-end", count = 0 }: MenuButtonProps) => (
  <Menu
    id={id}
    label={label}
    palette="floating"
    placement={placement}
    triggerLook={{ variant: variant === "outline" ? "line" : "ghost", radius: "full", selected: count > 0 }}
    trigger={
      count > 0 ? (
        <Stack direction="row" gap="xs" align="center">
          <Mark name={icon} />
          <Text size="xs">{String(count)}</Text>
        </Stack>
      ) : (
        <Mark name={icon} color={variant === "ghost" ? "muted" : undefined} />
      )
    }
    items={toItems(entries)}
  />
);

export interface PersonMenuProps {
  key?: string | number;
  id: string;
  name: string;
  hue: Hue;
  entries: readonly (MenuEntry | false | undefined)[];
}

/** The person who uses the app, at the end of the rail. */
export const PersonMenu = ({ id, name, hue, entries }: PersonMenuProps) => (
  <Menu id={id} label={name} palette="floating" placement="right-start" triggerLook={{ radius: "full", flush: true }} trigger={<Avatar name={name} hue={hue} />} items={toItems(entries)} />
);
