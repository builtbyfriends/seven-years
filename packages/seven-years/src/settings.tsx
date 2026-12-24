// Settings: rows with a name, what it does, and the control at the end.
import { Canvas, type Drawing, type KeyEvent, type Node, Press, Stack, Surface, Text } from "doomed";
import { accentStrip } from "./design";
import { Strut } from "./marks";

export const SettingList = ({ label, children }: { label: string; children?: Node }) => (
  <Surface palette="raised" color="surfaceHigh" radius="md" padding="none" label={label}>
    <Stack gap="none" divided>
      {children}
    </Stack>
  </Surface>
);

export const Setting = ({ title, detail, children }: { key?: string | number; title: string; detail: string; children?: Node }) => (
  <Stack direction="row" gap="md" minHeight={56} label={title}>
    <Strut />
    <Stack width="fill" gap="none">
      <Text size="sm" weight="medium">
        {title}
      </Text>
      <Text size="xs" color="muted">
        {detail}
      </Text>
    </Stack>
    {children}
    <Strut />
  </Stack>
);

export interface HueSliderProps {
  label: string;
  /** From 0 to 360. */
  value: number;
  onChange: (value: number) => void;
}

const [WIDTH, HEIGHT, KNOB] = [200, 24, 8];
const PARTS = 40;
const STEP: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 };

/** Every hue in a line, with a knob on the one that is picked. */
export function HueSlider({ label, value, onChange }: HueSliderProps) {
  const to = (hue: number) => onChange(Math.round(Math.min(360, Math.max(0, hue))));
  const follow = ({ ratioX }: { ratioX: number }) => to(((ratioX * WIDTH - KNOB) / (WIDTH - 2 * KNOB)) * 360);
  const part = WIDTH / PARTS;
  const strip = Array.from({ length: PARTS }, (_, index): Drawing => {
    const [from, until] = [index, index + 1].map((at) => accentStrip((at / PARTS) * 360)) as [number, number];
    return { box: true, x: index * part, y: 8, width: part, height: 8, color: from, gradient: { to: until, angle: 90 } };
  });
  return (
    <Press
      label={label}
      variant="ghost"
      flush
      cursor="ew-resize"
      dragSlop={0}
      dragTrack="hue-strip"
      a11y={{ role: "slider", valueMin: 0, valueMax: 360, valueNow: value }}
      onPress={() => {}}
      onDragStart={follow}
      onDragMove={follow}
      onKey={({ key }: KeyEvent) => {
        const next = key === "Home" ? 0 : key === "End" ? 360 : key in STEP ? value + STEP[key]! : undefined;
        if (next === undefined) return false;
        to(next);
        return true;
      }}
    >
      <Surface palette="me" color="surfaceHigh" border="none" radius="none" padding="none">
        <Canvas
          id="hue-strip"
          plain
          label=""
          width={WIDTH}
          height={HEIGHT}
          shapes={[...strip, { circle: true, x: KNOB + (value / 360) * (WIDTH - 2 * KNOB), y: HEIGHT / 2, radius: 7, color: "accent", border: 0xffffff, borderWidth: 2, shadow: "sm" }]}
        />
      </Surface>
    </Press>
  );
}
