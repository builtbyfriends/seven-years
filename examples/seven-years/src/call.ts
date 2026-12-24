// The voice call that the person is in. The composer shows it, on every page that has one.
import type { ComposerProps } from "@doomed/seven-years";
import { choice, feature, flag } from "doomed";
import { PEOPLE, TRANSCRIPT } from "./project-data";

type CallRow = NonNullable<ComposerProps["call"]>;

export const Call = feature("call", {
  state: {
    is: choice(["on", "muted", "deafened", "left"] as const, "on"),
    isTranscriptOpen: flag(false),
    isPillShown: flag(false),
  },
  actions: {
    /** Goes into the call. If the person is in it, it shows or hides what was said. */
    open: {
      run(s) {
        if (s.is === "left") s.is = "on";
        else s.isTranscriptOpen = !s.isTranscriptOpen;
      },
    },
    mute: { run: (s) => void (s.is = s.is === "on" ? "muted" : "on") },
    deafen: { run: (s) => void (s.is = s.is === "deafened" ? "on" : "deafened") },
    leave: { run: (s) => void ([s.is, s.isTranscriptOpen] = ["left", false]) },
    toggleTranscript: { run: (s) => void (s.isTranscriptOpen = !s.isTranscriptOpen) },
    hover: { input: { isOver: flag() }, run: (s, { isOver }) => void (s.isPillShown = isOver) },
  },
  checks: {
    noTranscriptAfterTheCall: (s) => s.is !== "left" || !s.isTranscriptOpen,
  },
  view: () => null,
});

interface CallNow {
  state: { is: CallRow["state"] | "left"; isTranscriptOpen: boolean; isPillShown: boolean };
  actions: { mute(): void; deafen(): void; leave(): void; toggleTranscript(): void; hover(input: { isOver: boolean }): void };
}

/** The call as the composer shows it, or nothing after the person left. */
export function callRow({ state: { is, ...open }, actions }: CallNow): CallRow | undefined {
  if (is === "left") return undefined;
  return {
    name: "Standup",
    time: "12:04",
    people: PEOPLE,
    state: is,
    transcript: TRANSCRIPT,
    ...open,
    onMute: () => actions.mute(),
    onDeafen: () => actions.deafen(),
    onLeave: () => actions.leave(),
    onToggleTranscript: () => actions.toggleTranscript(),
    onHover: (isOver) => actions.hover({ isOver }),
  };
}
