// How the person looks at the threads and the library: as a list or a board, what is folded, and which states show.
import type { Status } from "@doomed/seven-years";
import { choice, feature, flag, list, text } from "doomed";
import { GROUPS } from "./project-data";

/** The list without the item, or with it when it wasn't there. */
export const toggled = <Item,>(items: readonly Item[], item: Item): Item[] => (items.includes(item) ? items.filter((other) => other !== item) : [...items, item]);

export const STATES = ["needs", "working", "queued", "done"] as const satisfies readonly Status[];

export type State = (typeof STATES)[number];

export const Lists = feature("lists", {
  state: {
    /** How the Threads page shows them. Next to the chat they are always a list. */
    view: choice(["list", "board"] as const, "board"),
    /** Done starts folded, and the others start open. */
    toggled: list(choice(STATES)),
    isDoneShown: flag(false),
    /** The states that the filter lets through. None means all of them. */
    states: list(choice(STATES)),
    /** Groups of the library that are folded. */
    libraryFolded: list(text()),
  },
  actions: {
    showView: { input: { view: choice(["list", "board"] as const) }, run: (s, { view }) => void (s.view = view) },
    fold: { input: { status: choice(STATES) }, run: (s, { status }) => void (s.toggled = toggled(s.toggled, status)) },
    foldLibrary: { input: { group: text() }, run: (s, { group }) => void (s.libraryFolded = toggled(s.libraryFolded, group)) },
    showDone: { run: (s) => void (s.isDoneShown = true) },
    filter: {
      input: { status: choice(STATES) },
      run(s, { status }) {
        s.states = toggled(s.states, status);
        // All of them is the same as no filter.
        if (s.states.length === STATES.length) s.states = [];
      },
    },
    clearFilter: { run: (s) => void (s.states = []) },
  },
  view: () => null,
});

/** The groups that are open. A group that the person asked for is, also Done. */
export const openGroups = ({ toggled, states }: { toggled: readonly Status[]; states: readonly Status[] }): Status[] =>
  GROUPS.map(({ status }) => status).filter((status) => (status === "done" && !states.includes("done")) === toggled.includes(status));
