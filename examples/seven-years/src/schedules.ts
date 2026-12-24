// Which schedules are on, and what the person looks at on the Schedules page.
import { choice, feature, list, text } from "doomed";
import { toggled } from "./lists";
import type { Schedule } from "./schedules-data";

const SHOWN = ["all", "on", "paused"] as const;

export const Schedules = feature("schedules", {
  state: {
    open: text("monday"),
    show: choice(SHOWN, "all"),
    /** The ones that the person turned on or off since they were made. */
    turned: list(text()),
    folded: list(text()),
    /** The ones that the person ran by hand, one for each time. */
    ran: list(text()),
  },
  actions: {
    openSchedule: { input: { id: text() }, run: (s, { id }) => void (s.open = id) },
    showOnly: { input: { show: choice(SHOWN) }, run: (s, { show }) => void (s.show = show) },
    turn: { input: { id: text() }, run: (s, { id }) => void (s.turned = toggled(s.turned, id)) },
    fold: { input: { group: text() }, run: (s, { group }) => void (s.folded = toggled(s.folded, group)) },
    runNow: { input: { id: text() }, run: (s, { id }) => void s.ran.push(id) },
  },
  view: () => null,
});

export const isOn = ({ turned }: { turned: readonly string[] }, { id, startsPaused }: Schedule): boolean => (startsPaused === true) === turned.includes(id);
