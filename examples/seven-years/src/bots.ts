// What the person looks at on the Bots page, and the bot that they are making.
import type { BotHue } from "@doomed/seven-years";
import { choice, feature, list, record, text } from "doomed";
import { ALL_BOTS, type BotFacts } from "./bots-data";
import { toggled } from "./lists";

export const FACES = ["orange", "blue", "purple", "cyan", "green", "yellow", "red"] as const satisfies readonly BotHue[];
const TABS = ["overview", "usage", "audit"] as const;
const RANGES = ["today", "week", "month"] as const;
const FIGURES = ["spend", "tokens", "speed", "cache"] as const;
const KINDS = ["all", "changes", "access"] as const;
const FIELDS = ["name", "does", "tone"] as const;

const DRAFT = { name: "Patch", does: "Watch Sentry for new errors in launch-pad. For each one, start a thread with the steps to reproduce it and link the Sentry issue.", tone: "Plain and short", hue: "orange" } as const;

export const Bots = feature("bots", {
  state: {
    open: text("Scout"),
    query: text(""),
    tab: choice(TABS, "usage"),
    range: choice(RANGES, "week"),
    look: choice(["chart", "table"] as const, "chart"),
    figure: choice(FIGURES, "spend"),
    kind: choice(KINDS, "all"),
    folded: list(text()),
    made: list(record({ name: text(), does: text(), hue: choice(FACES) })),
    name: text(DRAFT.name),
    does: text(DRAFT.does),
    tone: text(DRAFT.tone),
    hue: choice(FACES, DRAFT.hue),
    message: text(""),
    /** What the person told Setup to change. */
    said: list(text()),
  },
  actions: {
    openBot: { input: { name: text() }, run: (s, { name }) => void (s.open = name) },
    find: { input: { query: text() }, run: (s, { query }) => void (s.query = query) },
    showTab: { input: { tab: choice(TABS) }, run: (s, { tab }) => void (s.tab = tab) },
    showRange: { input: { range: choice(RANGES) }, run: (s, { range }) => void (s.range = range) },
    showLook: { input: { look: choice(["chart", "table"] as const) }, run: (s, { look }) => void (s.look = look) },
    showFigure: { input: { figure: choice(FIGURES) }, run: (s, { figure }) => void (s.figure = figure) },
    showKind: { input: { kind: choice(KINDS) }, run: (s, { kind }) => void (s.kind = kind) },
    fold: { input: { group: text() }, run: (s, { group }) => void (s.folded = toggled(s.folded, group)) },
    edit: { input: { field: choice(FIELDS), value: text() }, run: (s, { field, value }) => void (s[field] = value) },
    pickFace: { input: { hue: choice(FACES) }, run: (s, { hue }) => void (s.hue = hue) },
    write: { input: { message: text() }, run: (s, { message }) => void (s.message = message) },
    /** Setup adds what the person says to what the bot does. */
    tell: {
      run(s) {
        const message = s.message.trim();
        if (message === "") return;
        s.said.push(message);
        s.does = `${s.does.trim()} ${message}${/[.!?]$/.test(message) ? "" : "."}`.trim();
        s.message = "";
      },
    },
    discard: { run: (s) => void Object.assign(s, { ...DRAFT, message: "", said: [] }) },
    make: {
      run(s) {
        const name = s.name.trim();
        if (!canMake(s)) return;
        s.made.push({ name, does: s.does.trim(), hue: s.hue });
        Object.assign(s, { open: name, tab: "overview", query: "", ...DRAFT, message: "", said: [] });
      },
    },
  },
  checks: {
    everyBotHasItsOwnName: (s) => new Set(botsOf(s).map(({ name }) => name)).size === botsOf(s).length,
  },
  view: () => null,
});

interface Made {
  made: readonly { name: string; does: string; hue: BotHue }[];
}

/** The new ones first. */
export const botsOf = ({ made }: Made): readonly BotFacts[] => [
  ...made.map(({ does, ...bot }): BotFacts => ({ ...bot, does: "is new", now: does, sign: "bolt", when: "now", spent: 0, projects: ["Launch Pad"], connectors: ["Sentry", "Linear"], tools: ["Web", "Terminal"] })).toReversed(),
  ...ALL_BOTS,
];

/** Two bots can't have the same name. */
export const canMake = (s: Made & { name: string }): boolean => s.name.trim() !== "" && !botsOf(s).some(({ name }) => name.toLowerCase() === s.name.trim().toLowerCase());
