// The bots of the server, what they spend and what they did, the same as on the design canvas.
import type { BotHue, BotState, SevenYearsIcon } from "@doomed/seven-years";
import { BOTS } from "./project-data";

export interface BotFacts {
  name: string;
  hue: BotHue;
  does: string;
  now: string;
  state?: BotState;
  /** The icon of a thread's state, or of what it did last. */
  sign: SevenYearsIcon | "working";
  when: string;
  /** In dollars, in the last seven days. */
  spent: number;
  projects: readonly string[];
  connectors: readonly string[];
  tools: readonly string[];
}

const usual = { projects: ["Launch Pad"], connectors: ["GitHub"], tools: ["Web"] } as const;

export const ALL_BOTS: readonly BotFacts[] = [
  { ...BOTS.scout, state: "needs-you", does: "fixes bugs and opens pull requests", now: "Needs you · LP-14 Merge the deep link fix into main", sign: "status-needs", when: "now", spent: 18.4, projects: ["Launch Pad", "Habit tracker", "Site refresh"], connectors: ["GitHub", "Linear", "Sentry", "Vercel"], tools: ["Web", "Computer", "Terminal"] },
  { ...BOTS.pixel, state: "working", does: "designs screens and empty states", now: "Replying to Maya in #design", sign: "reply", when: "now", spent: 25.31, ...usual, projects: ["Launch Pad", "Site refresh"] },
  { ...BOTS.juno, state: "working", does: "handles reminders and emails", now: "LP-15 Streak reminder at 8 PM", sign: "working", when: "now", spent: 14.36, ...usual },
  { ...BOTS.steward, state: "working", does: "lands pull requests on main", now: "Reviewing #214 Keep threads open", sign: "pull-request", when: "2m", spent: 4.1, ...usual },
  { name: "Echo", hue: "cyan", does: "answers questions about the app", now: "Answered Sam in #help", sign: "channel", when: "18m", spent: 2.63, ...usual },
  { name: "Conflict Mediator", hue: "green", does: "settles merge conflicts", now: "Resolved #211", sign: "status-done", when: "2h", spent: 1.8, ...usual },
  { ...BOTS.ledger, state: "asleep", does: "writes summaries", now: "Idle · next run Fri 9 AM", sign: "clock", when: "Mon", spent: 1.2, ...usual },
  { name: "Atlas", hue: "red", state: "asleep", does: "sorts new threads", now: "Idle", sign: "moon", when: "3d", spent: 0.6, ...usual },
];

export interface Happening {
  icon: SevenYearsIcon;
  what: string;
  when: string;
  day: "Today" | "Yesterday";
  kind: "changes" | "access";
}

const SCOUT_DID: readonly Happening[] = [
  { icon: "bell", what: "Asked Nora to approve LP-14", when: "10:42", day: "Today", kind: "access" },
  { icon: "pull-request", what: "Opened PR #219 in launch-pad", when: "10:40", day: "Today", kind: "changes" },
  { icon: "check", what: "Ran tests: 248 passed", when: "10:31", day: "Today", kind: "access" },
  { icon: "code", what: "Pushed 3 commits to frontend", when: "10:22", day: "Today", kind: "changes" },
  { icon: "edit", what: "Edited router-path.ts and 2 more files", when: "10:05", day: "Today", kind: "changes" },
  { icon: "file", what: "Read 14 files in launch-pad", when: "9:58", day: "Today", kind: "access" },
  { icon: "list", what: "Moved LP-14 to In progress in Linear", when: "9:51", day: "Today", kind: "changes" },
  { icon: "reply", what: "Picked up LP-14 from Maya in #design", when: "9:50", day: "Today", kind: "changes" },
  { icon: "globe", what: "Searched the web: deep link routing", when: "4:12", day: "Yesterday", kind: "access" },
  { icon: "computer", what: "Opened the app on a computer to test reload", when: "3:40", day: "Yesterday", kind: "access" },
  { icon: "check", what: "Finished LP-4 Fix the habit row tap", when: "2:05", day: "Yesterday", kind: "changes" },
];

/** Only Scout has a whole day here. The others have what they did last. */
export const didOf = (bot: BotFacts): readonly Happening[] =>
  bot.name === BOTS.scout.name ? SCOUT_DID : bot.spent === 0 ? [] : [{ icon: bot.sign === "working" ? "status-working" : bot.sign, what: bot.now, when: bot.when, day: "Today", kind: "changes" }];

export const BUDGET = 84;
/** All bots together, for each of the last seven days. */
export const SPENT_BY_DAY = [7.3, 11, 5.5, 3.7, 13, 15, 12.9] as const;
export const DAYS = ["Dec 4", "Dec 5", "Dec 6", "Dec 7", "Dec 8", "Dec 9", "Dec 10"] as const;

const SONNET = [1.4, 2.6, 0.8, 0.3, 3.4, 3.7, 2.9] as const;
const HAIKU = [0.4, 0.6, 0.2, 0.1, 0.8, 0.7, 0.5] as const;
const SCOUT_WEEK = 18.4;
const HOURS = ["7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"] as const;
const HOUR_PARTS = [0.04, 0.1, 0.22, 0.26, 0.12, 0.06, 0.12, 0.08] as const;
/** November 11 to December 10. */
const MONTH = Array.from({ length: 30 }, (_, at) => (at < 20 ? `Nov ${at + 11}` : `Dec ${at - 19}`));

export type Range = "today" | "week" | "month";

/** What the bot spent on each model, for each hour or day of the range. */
export function spentBy(bot: BotFacts, range: Range) {
  const part = bot.spent / SCOUT_WEEK;
  const over = (values: readonly number[]) => {
    if (range === "week") return values.map((value) => value * part);
    if (range === "today") return HOUR_PARTS.map((hour) => hour * values[6]! * part);
    // The last day is the last one of the week, and the weeks before were the same.
    return MONTH.map((_, at) => values[(at + 5) % 7]! * part);
  };
  const labels = range === "week" ? DAYS : range === "today" ? HOURS : MONTH;
  return { labels, models: [{ name: "Sonnet 5.5", values: over(SONNET) }, { name: "Haiku 5.5", values: over(HAIKU) }] };
}
