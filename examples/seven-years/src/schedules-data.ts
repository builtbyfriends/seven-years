// What runs by itself, the same as on the design canvas.
import type { Who } from "@doomed/seven-years";
import { BOTS, ME } from "./project-data";

export interface Schedule {
  id: string;
  who: Who;
  title: string;
  /** Goes on after the name of who does it. */
  does: string;
  /** Such as "Mondays at 9 AM". */
  every: string;
  /** When it runs next, in short for the list. */
  next: string;
  nextRun: string;
  group: "Next 24 hours" | "This week";
  hasFailed?: boolean;
  startsPaused?: boolean;
  channel: string;
  message: string;
  runs: readonly string[];
}

const HOURLY = ["Dec 10 14:00", "Dec 10 13:00", "Dec 10 12:00"];

export const SCHEDULES: readonly Schedule[] = [
  { id: "errors", who: BOTS.scout, title: "Sentry errors", does: "triages new Sentry errors", every: "Every hour", next: "in 12m", nextRun: "Today at 3:00 PM", group: "Next 24 hours", channel: "general", message: "Look at new errors in launch-pad and start a thread for each one that has none.", runs: HOURLY },
  { id: "design", who: { name: "Maya", hue: "cyan", isPerson: true }, title: "Design check-in", does: "posts the design check-in", every: "Thursdays at 4 PM", next: "4 PM", nextRun: "Today at 4:00 PM", group: "Next 24 hours", channel: "design", message: "What did you design this week, and what are you stuck on?", runs: ["Dec 3 16:00", "Nov 26 16:00", "Nov 19 16:00"] },
  { id: "streaks", who: BOTS.juno, title: "Streak reminders", does: "sends streak reminders", every: "Every day at 8 PM", next: "8 PM", nextRun: "Today at 8:00 PM", group: "Next 24 hours", channel: "general", message: "Remind everyone who hasn't checked in today and has a streak of three days or more.", runs: ["Dec 9 20:00", "Dec 8 20:00", "Dec 7 20:00"] },
  { id: "rebase", who: BOTS.steward, title: "Rebase", does: "rebases open pull requests on main", every: "Every 6 hours", next: "in 3h", nextRun: "Today at 6:00 PM", group: "Next 24 hours", hasFailed: true, channel: "general", message: "Rebase every open pull request on main, and say which ones have conflicts.", runs: ["Dec 10 12:00", "Dec 10 6:00", "Dec 10 0:00"] },
  { id: "notes", who: BOTS.ledger, title: "Standup notes", does: "writes the standup notes", every: "Weekdays at 9 AM", next: "Fri 9 AM", nextRun: "Fri, Dec 11 at 9:00 AM", group: "This week", channel: "general", message: "Write what everyone finished yesterday, and what waits for someone.", runs: ["Dec 10 9:00", "Dec 9 9:00", "Dec 8 9:00"] },
  { id: "sort", who: { name: "Atlas", hue: "red" }, title: "New threads", does: "sorts new threads", every: "Sundays at 6 PM", next: "Sun", nextRun: "Sun, Dec 13 at 6:00 PM", group: "This week", channel: "general", message: "Give new threads a priority, and put the ones that belong together below each other.", runs: ["Dec 6 18:00", "Nov 29 18:00", "Nov 22 18:00"] },
  { id: "monday", who: { ...ME, isPerson: true }, title: "Monday plan", does: "posts the Monday plan", every: "Mondays at 9 AM", next: "Mon", nextRun: "Mon, Dec 14 at 9:00 AM", group: "This week", channel: "general", message: "Morning! Here's the plan for the week. @Scout pull the open threads in Launch Pad and tag who's on each.", runs: ["Dec 7 9:00", "Nov 30 9:00", "Nov 23 9:00"] },
  { id: "help", who: { name: "Echo", hue: "cyan" }, title: "Help backlog", does: "answers the #help backlog", every: "Every day at noon", next: "12 PM", nextRun: "Fri, Dec 11 at 12:00 PM", group: "Next 24 hours", startsPaused: true, channel: "general", message: "Answer every question in #help that nobody answered since yesterday.", runs: ["Dec 4 12:00", "Dec 3 12:00", "Dec 2 12:00"] },
];
