import { Board, BoardColumn, Gap, HiddenColumn, HiddenColumns, IconButton, Pane, type Status, Tabs, type Thread, ThreadCard, ThreadGroup, ThreadList, Title, ViewSwitch } from "@doomed/seven-years";
import type { Node } from "doomed";
import { flatThreads, GROUPS } from "./project-data";

export type View = "list" | "board";

export const PROJECT_TABS = [
  { value: "Launch Pad", label: "Coordinator", icon: "message" },
  { value: "Threads", label: "Threads", icon: "list" },
  { value: "Library", label: "Library", icon: "file" },
] as const;

/** From the start of the work to the person. */
const COLUMNS = ["queued", "working", "needs", "done"] as const;
const titleOf = (status: Status): string => GROUPS.find((group) => group.status === status)?.title ?? "";

export interface ThreadGroupsProps {
  threads: readonly Thread[];
  /** The groups that are open. */
  open: readonly string[];
  seconds: number;
  onFold: (status: Status) => void;
  onOpen: (id: string) => void;
}

/** A thread that waits is counted below its parent, not in the group of its parent. */
const countOf = (threads: readonly Thread[], status: Status): number => threads.reduce((sum, { children = [] }) => sum + 1 + children.filter((child) => child.status === status).length, 0);

export const ThreadGroups = ({ threads, open, seconds, onFold, onOpen }: ThreadGroupsProps) =>
  GROUPS.map(({ status, title }) => {
    const own = threads.filter((thread) => thread.status === status);
    return (
      <ThreadGroup key={status} title={title} status={status} count={countOf(own, status)} open={open.includes(status)} onToggle={() => onFold(status)}>
        <ThreadList threads={own} onPress={onOpen} seconds={seconds} />
      </ThreadGroup>
    );
  });

export const VIEWS = [
  { value: "list", label: "List", icon: "list" },
  { value: "board", label: "Board", icon: "board" },
] as const;

export interface ThreadsPageProps extends ThreadGroupsProps {
  /** Brings the sidebar back. */
  start?: Node;
  view: View;
  isDoneShown: boolean;
  onView: (view: View) => void;
  onShowDone: () => void;
  onGo: (place: string) => void;
  onOther: () => void;
}

export function ThreadsPage({ start, view, isDoneShown, onView, onShowDone, onGo, onOther, ...groups }: ThreadsPageProps) {
  const cards = flatThreads(groups.threads);
  const inState = (status: Status) => cards.filter(({ thread }) => thread.status === status);
  return (
    <Pane
      label="Threads"
      start={start}
      isFilled={view === "board"}
      bar={[<Tabs key="tabs" label="Launch Pad" value="Threads" tabs={PROJECT_TABS} onChange={onGo} />, <IconButton key="add" label="Add a tab" icon="add" onPress={onOther} />, <Gap key="gap" />]}
    >
      <Title title="Launch Pad" hue="blue">
        <IconButton label="Search threads" icon="search" onPress={onOther} />
        <IconButton label="Filter" icon="filter" onPress={onOther} />
        <ViewSwitch label="View" value={view} options={VIEWS} onChange={onView} />
      </Title>
      {view === "list" ? (
        <ThreadGroups {...groups} />
      ) : (
        <Board>
          {COLUMNS.filter((status) => status !== "done" || isDoneShown).map((status) => (
            <BoardColumn key={status} title={titleOf(status)} status={status} count={inState(status).length} onAdd={onOther}>
              {inState(status).map(({ thread, parent }) => (
                <ThreadCard key={thread.id} thread={thread} parent={parent} onPress={groups.onOpen} seconds={groups.seconds} />
              ))}
            </BoardColumn>
          ))}
          {!isDoneShown && (
            <HiddenColumns>
              <HiddenColumn title="Done" status="done" count={inState("done").length} onPress={onShowDone} />
            </HiddenColumns>
          )}
        </Board>
      )}
    </Pane>
  );
}
