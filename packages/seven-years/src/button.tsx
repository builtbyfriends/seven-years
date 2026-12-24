// Buttons. A button alone is a pill. Buttons that are a part of a stack of rows have small corners.
import { type Node, Press, type Signal, Stack, Text } from "doomed";
import type { SevenYearsIcon } from "./icons";
import { Mark, Spinner, Strut } from "./marks";

/** An outline has no fill of its own, so that it fits on every surface. */
const LOOKS = { outline: "line", solid: "solid", ghost: "ghost" } as const;

export interface ButtonProps {
  key?: string | number;
  id?: string;
  label: string;
  onPress: () => void;
  /** `solid` is for the one main action. */
  variant?: "outline" | "solid" | "ghost";
  size?: "sm" | "md";
  icon?: SevenYearsIcon;
  /** Only for an action with a meaning of its own, such as `danger`. */
  color?: Signal;
  disabled?: boolean;
  /** The time, while the button's work goes on. The button then shows a spinner and can't be pressed. */
  busy?: number;
}

export const Button = ({ id, label, onPress, variant = "outline", size = "md", icon, color, disabled, busy }: ButtonProps) => (
  <Press id={id} label={label} variant={LOOKS[variant]} color={color} radius="full" compact disabled={disabled || busy !== undefined} onPress={onPress}>
    <Stack direction="row" gap="none" align="center">
      <Strut width={size === "sm" ? 1 : 4} height={size === "sm" ? 16 : 20} />
      {busy !== undefined ? [<Spinner key="busy" seconds={busy} color={variant === "solid" ? "onContrast" : color} />, <Strut key="space" width={6} />] : icon && [<Mark key="icon" name={icon} />, <Strut key="space" width={6} />]}
      <Text size={size === "sm" ? "xs" : "md"} weight="medium">
        {label}
      </Text>
      <Strut width={size === "sm" ? 1 : 4} />
    </Stack>
  </Press>
);

export interface IconButtonProps {
  key?: string | number;
  id?: string;
  /** What it does. It isn't on the screen. */
  label: string;
  icon: SevenYearsIcon;
  onPress: () => void;
  variant?: "ghost" | "outline" | "solid";
  color?: Signal;
  selected?: boolean;
  disabled?: boolean;
}

export const IconButton = ({ id, label, icon, onPress, variant = "ghost", color, selected, disabled }: IconButtonProps) => (
  <Press id={id} label={label} variant={LOOKS[variant]} color={color} radius="full" compact selected={selected} disabled={disabled} onPress={onPress}>
    <Mark name={icon} color={variant === "ghost" && !color && !selected ? "muted" : undefined} />
  </Press>
);

/** Buttons next to each other. */
export const Buttons = ({ children, label }: { children?: Node; label?: string }) => (
  <Stack direction="row" gap="xs" align="center" label={label}>
    {children}
  </Stack>
);
