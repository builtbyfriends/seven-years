// What the Project chat screen shows, the same as on the design canvas.
import type { CallProps, CrewMember, Hue, Status, Thread } from "@doomed/seven-years";

export const BOTS = {
  launchPad: { name: "Launch Pad", hue: "yellow" },
  scout: { name: "Scout", hue: "blue" },
  pixel: { name: "Pixel", hue: "purple" },
  juno: { name: "Juno", hue: "orange" },
  ledger: { name: "Ledger", hue: "cyan" },
  steward: { name: "PR Steward", hue: "green" },
} as const satisfies Record<string, { name: string; hue: Hue }>;

export const THREADS: readonly Thread[] = [
  { id: "LP-14", title: "Merge the deep link fix into main", status: "needs", facts: ["PR #219"], bot: BOTS.scout },
  { id: "LP-9", title: "Pick an empty state for the board", status: "needs", facts: ["3 options"], bot: BOTS.pixel },
  {
    id: "LP-1",
    title: "Ship the habit streaks",
    status: "working",
    facts: ["8 of 13", "Spec"],
    children: [
      { id: "LP-12", title: "Keep threads open after reload", status: "working", facts: ["PR #214"], bot: BOTS.scout },
      { id: "LP-15", title: "Streak reminder at 8 PM", status: "working", bot: BOTS.juno },
      { id: "LP-16", title: "Weekly streak summary email", status: "queued" },
    ],
  },
  { id: "LP-7", title: "Import habits from a CSV", status: "queued", bot: BOTS.ledger },
  { id: "LP-11", title: "Board keyboard shortcuts", status: "queued" },
  { id: "LP-3", title: "Streak counter on the habit row", status: "done", facts: ["PR #208"], bot: BOTS.scout },
  { id: "LP-10", title: "Haptic feedback on check-in", status: "done", bot: BOTS.pixel },
  { id: "LP-2", title: "Habit data model", status: "done", bot: BOTS.ledger },
];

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
  { id: "1", name: "Maya", text: "Streaks can ship Thursday if we pick the empty state today." },
  { id: "2", name: "Nora", text: "I’ll pick one after this." },
  { id: "3", name: "Sam", text: "Who has the copy for the 8 PM reminder?" },
  { id: "4", name: "Maya", text: "I’ll write it this afternoon." },
  { id: "5", name: "Nora", text: "Good. I’ll approve LP-14 once the checks pass." },
];

export const LIBRARY = [
  { id: "spec", title: "Habit streaks spec", detail: "Updated 2 hours ago" },
  { id: "links", title: "Deep links and reload", detail: "Updated yesterday" },
] as const;
