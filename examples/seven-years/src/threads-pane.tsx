import { Gap, IconButton, Pane, type Status, Tabs, type Thread, ThreadGroup, ThreadList, Title, ViewSwitch } from "@doomed/seven-years";
import { Press, Stack, Text } from "doomed";
import { GROUPS, LIBRARY } from "./project-data";

export type PaneTab = "threads" | "library";
export type View = "list" | "board";

export interface ThreadsPaneProps {
  threads: readonly Thread[];
  tab: PaneTab;
  view: View;
  /** The groups that are open. */
  open: readonly string[];
  selected: string;
  seconds: number;
  onTab: (tab: PaneTab) => void;
  onView: (view: View) => void;
  onFold: (status: Status) => void;
  onSelect: (id: string) => void;
  onOther: () => void;
}

const countOf = (threads: readonly Thread[]): number => threads.reduce((sum, { children = [] }) => sum + 1 + children.filter(({ status }) => status === "working").length, 0);

export function ThreadsPane({ threads, tab, view, open, selected, seconds, onTab, onView, onFold, onSelect, onOther }: ThreadsPaneProps) {
  return (
    <Pane
      label="Project panel"
      maxWidth={492}
      bar={[
        <Tabs
          key="tabs"
          label="Project panel"
          value={tab}
          tabs={[
            { value: "threads", label: "Threads", icon: "list" },
            { value: "library", label: "Library", icon: "file" },
          ]}
          onChange={onTab}
        />,
        <IconButton key="add" label="Add a tab" icon="add" onPress={onOther} />,
        <Gap key="gap" />,
        <IconButton key="hide" label="Hide panel" icon="side-panel" onPress={onOther} />,
      ]}
    >
      <Title title="Launch Pad" hue="blue">
        <IconButton label="Search threads" icon="search" onPress={onOther} />
        <IconButton label="Filter" icon="filter" onPress={onOther} />
        <ViewSwitch
          label="View"
          value={view}
          options={[
            { value: "list", label: "List", icon: "list" },
            { value: "board", label: "Board", icon: "board" },
          ]}
          onChange={onView}
        />
      </Title>
      {tab === "threads" &&
        GROUPS.map(({ status, title }) => {
          const own = threads.filter((thread) => thread.status === status);
          return (
            <ThreadGroup key={status} title={title} status={status} count={countOf(own)} open={open.includes(status)} onToggle={() => onFold(status)}>
              <ThreadList threads={own} selected={selected} onPress={onSelect} seconds={seconds} />
            </ThreadGroup>
          );
        })}
      {tab === "library" &&
        LIBRARY.map(({ id, title, detail }) => (
          <Press key={id} label={title} variant="ghost" radius="md" selected={selected === id} onPress={() => onSelect(id)}>
            <Stack gap="none">
              <Text weight="medium">{title}</Text>
              <Text size="xs" color="muted">
                {detail}
              </Text>
            </Stack>
          </Press>
        ))}
    </Pane>
  );
}
