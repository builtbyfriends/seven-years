// What the Project chat screen shows, the same as on the design canvas.
import type { CallProps, CrewMember, Hue, SevenYearsIcon, Status, Thread } from "@doomed/seven-years";

export const BOTS = {
  launchPad: { name: "Launch Pad", hue: "yellow" },
  scout: { name: "Scout", hue: "blue" },
  pixel: { name: "Pixel", hue: "purple" },
  juno: { name: "Juno", hue: "orange" },
  ledger: { name: "Ledger", hue: "cyan" },
  steward: { name: "PR Steward", hue: "green" },
} as const satisfies Record<string, { name: string; hue: Hue }>;

export const THREADS: readonly Thread[] = [
  { id: "LP-14", title: "Merge the deep link fix into main", status: "needs", priority: "urgent", diff: { added: 24, removed: 5 }, parent: "LP-1", facts: ["PR #219"], bot: BOTS.scout },
  { id: "LP-9", title: "Pick an empty state for the board", status: "needs", priority: "low", facts: ["3 options"], bot: BOTS.pixel },
  {
    id: "LP-1",
    title: "Ship the habit streaks",
    status: "working",
    priority: "high",
    facts: ["8 of 13", "Spec"],
    children: [
      { id: "LP-12", title: "Keep threads open after reload", status: "working", priority: "medium", facts: ["PR #214"], bot: BOTS.scout },
      { id: "LP-15", title: "Streak reminder at 8 PM", status: "working", priority: "medium", bot: BOTS.juno },
      { id: "LP-16", title: "Weekly streak summary email", status: "queued", priority: "low" },
    ],
  },
  { id: "LP-7", title: "Import habits from a CSV", status: "queued", priority: "medium", bot: BOTS.ledger },
  { id: "LP-11", title: "Board keyboard shortcuts", status: "queued" },
  { id: "LP-3", title: "Streak counter on the habit row", status: "done", facts: ["PR #208"], bot: BOTS.scout },
  { id: "LP-10", title: "Haptic feedback on check-in", status: "done", bot: BOTS.pixel },
  { id: "LP-2", title: "Habit data model", status: "done", bot: BOTS.ledger },
];

/** Every thread with the title of the one that it belongs to, in the order of the list. */
export const flatThreads = (threads: readonly Thread[]): { thread: Thread; parent?: string }[] => {
  const titleOf = (id: string | undefined) => threads.find((thread) => thread.id === id)?.title;
  return threads.flatMap((thread) => [{ thread, parent: titleOf(thread.parent) }, ...(thread.children ?? []).map((child) => ({ thread: child, parent: thread.title }))]);
};

export const GROUPS = [
  { status: "needs", title: "Needs you" },
  { status: "working", title: "Working" },
  { status: "queued", title: "Queued" },
  { status: "done", title: "Done" },
] as const satisfies readonly { status: Status; title: string }[];

export const CREW: readonly CrewMember[] = [
  { ...BOTS.scout, task: "Fixes the deep link", status: "done" },
  { ...BOTS.pixel, task: "Draws three empty states", status: "done" },
  { ...BOTS.juno, task: "Builds the 8 PM reminder", status: "working" },
  { ...BOTS.ledger, task: "Imports habits from a CSV", status: "queued" },
];

export const EMPTY_STATES = [
  { id: "A", title: "Quiet", detail: "One line of text" },
  { id: "B", title: "Waving robots", detail: "The first thread is already typed" },
  { id: "C", title: "Checklist", detail: "Three first steps" },
] as const;

export const PEOPLE: CallProps["people"] = [
  { name: "Maya", hue: "cyan" },
  { name: "Sam", hue: "red" },
  { name: "Nora", hue: "me" },
];

export const TRANSCRIPT: CallProps["transcript"] = [
  { id: "1", name: "Maya", text: "Streaks can ship Friday if we pick the empty state today." },
  { id: "2", name: "Nora", text: "I’ll pick one after this." },
  { id: "3", name: "Sam", text: "Who has the copy for the 8 PM reminder?" },
  { id: "4", name: "Maya", text: "I’ll write it this afternoon." },
  { id: "5", name: "Nora", text: "Good. I’ll approve LP-14 once the checks pass." },
];

export const DOCS = [
  { title: "Habit streaks spec", detail: "Pixel · edited 12m ago" },
  { title: "Launch plan", detail: "Nora · edited yesterday" },
  { title: "Reminder copy", detail: "Maya · edited Mon" },
] as const;
export const IMAGES = ["empty-state-1.png", "empty-state-2.png", "empty-state-3.png"] as const;
export const LINKS = [
  { title: "launch-pad on GitHub", detail: "github.com/acme/launch-pad" },
  { title: "Sentry: launch-pad", detail: "sentry.io" },
] as const;

interface Happened {
  time: string;
  bot?: { name: string; hue: Hue };
  /** Without one, it has the face of the bot. */
  icon?: SevenYearsIcon;
  color?: "muted" | "success" | "warning";
  what: string;
}

/** The thread that has a pull request to approve. */
export const DEEP_LINK = {
  id: "LP-14",
  pullRequest: 219,
  due: "Fri, Dec 11",
  files: [
    { name: "deep-link.ts", added: 11, removed: 4 },
    { name: "router-path.ts", added: 7, removed: 1 },
    { name: "deep-link.test.ts", added: 6, removed: 0 },
  ],
  activity: [
    { time: "9:12", bot: BOTS.launchPad, what: "started the thread" },
    { time: "9:13", bot: BOTS.scout, what: "began it" },
    { time: "10:40", bot: BOTS.scout, icon: "pull-request", color: "muted", what: "opened PR #219" },
    { time: "10:52", icon: "status-done", color: "success", what: "Checks passed" },
    { time: "10:53", bot: BOTS.scout, icon: "status-needs", color: "warning", what: "moved it to Needs you" },
  ] satisfies Happened[] as readonly Happened[],
} as const;
