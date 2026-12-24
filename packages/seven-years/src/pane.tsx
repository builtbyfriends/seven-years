// A part of the window: the bar with its tabs, the title below it, and what it holds.
import { type Drawing, type Node, Press, Scroll, Stack, Surface, Text } from "doomed";
import type { Hue } from "./design";
import { ProjectTile } from "./face";
import type { SevenYearsIcon } from "./icons";
import { Mark, Strut } from "./marks";

export interface PaneProps {
  key?: string | number;
  label: string;
  /** What is in the bar at the top. */
  bar?: Node;
  /** The sidebar is hidden. This is what brings it back, after the room for the buttons of the window. */
  start?: Node;
  /** Stays at the bottom, over what scrolls. */
  dock?: Node;
  /** The most room it takes. The pane without this has the rest. */
  maxWidth?: number;
  stickToBottom?: boolean;
  /** What it holds has its own scrolling, such as a board. */
  isFilled?: boolean;
  children?: Node;
}

/** The space at the sides of a pane. Rows go to 8 from its edge, so that their text starts below the tabs. */
const Sides = ({ children }: { children?: Node }) => (
  <Stack direction="row" gap="none">
    <Strut width={12} />
    <Stack width="fill" gap="none">
      {children}
    </Stack>
    <Strut width={12} />
  </Stack>
);

const WINDOW_BUTTONS = 60;

/** What scrolls fades out behind the dock. */
const fade = ({ width, height }: { width: number; height: number }): Drawing[] => [
  { box: true, x: 0, y: 0, width, height: height / 2, color: "surface", gradient: { to: "surface", toAlpha: 0, angle: 0 } },
  { box: true, x: 0, y: height / 2, width, height: height / 2, color: "surface" },
];

export const Pane = ({ label, bar, start, dock, maxWidth, stickToBottom, isFilled, children }: PaneProps) => (
  <Surface glass color="surface" width="fill" height="fill" maxWidth={maxWidth} padding="none" radius="none" border="none" label={label}>
    <Stack gap="none" height="fill" dock={dock && <Stack backdrop={fade}><Sides>{dock}</Sides></Stack>}>
      {(bar || start) && (
        <Sides>
          <Bar>
            {start && [<Strut key="window" width={WINDOW_BUTTONS} />, start]}
            {bar}
          </Bar>
        </Sides>
      )}
      {isFilled ? (
        <Stack direction="row" gap="none" height="fill">
          <Strut width={12} />
          <Stack width="fill" height="fill" gap="none">
            {children}
          </Stack>
          <Strut width={12} />
        </Stack>
      ) : (
        <Scroll height="fill" gap="none" stickToBottom={stickToBottom} label={`${label} content`}>
          <Sides>{children}</Sides>
        </Scroll>
      )}
    </Stack>
  </Surface>
);

/** One line of controls, 52 high as in the sidebar next to it. A `Gap` sends what follows to the end. */
export const Bar = ({ children, height = 52 }: { children?: Node; height?: number }) => (
  <Stack direction="row" gap="xs" align="center">
    <Strut height={height} width={1} />
    {children}
  </Stack>
);
export const Gap = () => (
  <Stack width="fill">
    <Strut />
  </Stack>
);

export interface TabsProps<Value extends string> {
  /** What the tabs are for. */
  label: string;
  value: Value;
  tabs: readonly { value: Value; label: string; icon?: SevenYearsIcon }[];
  onChange: (value: Value) => void;
}

export const Tabs = <Value extends string>({ label, value, tabs, onChange }: TabsProps<Value>) => (
  <Stack direction="row" gap="xs" align="center" label={label} a11y={{ role: "tablist" }} roving="horizontal">
    {tabs.map((tab) => (
      <Press key={tab.value} label={tab.label} variant="ghost" compact radius="md" selected={tab.value === value} a11y={{ role: "tab" }} onPress={() => onChange(tab.value)}>
        <Stack direction="row" gap="sm" align="center">
          {tab.icon && <Mark name={tab.icon} color={tab.value === value ? "text" : "muted"} />}
          <Text weight="medium" color={tab.value === value ? "text" : "muted"}>
            {tab.label}
          </Text>
          <Strut width={1} height={24} />
        </Stack>
      </Press>
    ))}
  </Stack>
);

export interface CrumbsProps {
  /** The way here. A press goes back to it. */
  path: readonly { label: string; icon?: SevenYearsIcon; hue?: Hue; onPress: () => void }[];
  id?: string;
  title: string;
}

/** Where the person is, in the bar of a page that is inside another one. */
export const Crumbs = ({ path, id, title }: CrumbsProps) => (
  <Stack direction="row" gap="xs" align="center" width="fill" label="Where you are">
    {path.flatMap(({ label, icon, hue, onPress }) => [
      <Press key={label} label={label} variant="ghost" compact radius="md" onPress={onPress}>
        <Stack direction="row" gap={6} align="center">
          {icon && (hue ? <Tinted hue={hue}><Mark name={icon} color="accent" /></Tinted> : <Mark name={icon} color="muted" />)}
          <Text size="sm" color="muted">
            {label}
          </Text>
        </Stack>
      </Press>,
      <Mark key={`after ${label}`} name="chevron-right" size={12} color="muted" />,
    ])}
    <Strut width={3} />
    {id && (
      <Text size="xs" mono color="muted">
        {id}
      </Text>
    )}
    <Stack width="fill">
      <Text size="sm" weight="medium" truncate>
        {title}
      </Text>
    </Stack>
  </Stack>
);
const Tinted = ({ hue, children }: { hue: Hue; children?: Node }) => (
  <Surface palette={hue} color="surface" border="none" radius="none" padding="none">
    {children}
  </Surface>
);

export interface TitleProps {
  title: string;
  hue?: Hue;
  /** Controls at the end. */
  children?: Node;
}

export const Title = ({ title, hue, children }: TitleProps) => (
  <Bar height={44}>
    <Strut width={3} />
    {hue && <ProjectTile hue={hue} />}
    <Strut width={3} />
    <Stack width="fill">
      <Text size="lg" role="heading" truncate>
        {title}
      </Text>
    </Stack>
    {children}
  </Bar>
);

export interface SwitchProps<Value extends string> {
  label: string;
  value: Value;
  /** With an icon, the label is only for screen readers. */
  options: readonly { value: Value; label: string; icon?: SevenYearsIcon }[];
  onChange: (value: Value) => void;
}

/** Two or three ways to see the same things. */
export const ViewSwitch = <Value extends string>({ label, value, options, onChange }: SwitchProps<Value>) => (
  <Surface color="control" border="none" radius="md" padding="none" label={label}>
    <Stack direction="row" gap="none" align="center">
      <Strut width={2} height={30} />
      {options.map((option) => (
        <Press key={option.value} label={option.label} variant={option.value === value ? "outline" : "ghost"} compact radius="sm" selected={option.value === value} onPress={() => onChange(option.value)}>
          <Stack direction="row" gap="none">
            {option.icon ? (
              <Mark name={option.icon} color={option.value === value ? "text" : "muted"} />
            ) : (
              <Text size="sm" weight="medium" color={option.value === value ? "text" : "muted"}>
                {option.label}
              </Text>
            )}
          </Stack>
        </Press>
      ))}
      <Strut width={2} />
    </Stack>
  </Surface>
);
