// The Project chat screen: the sidebar, the chat with the coordinator, and the project's threads.
import { type ComposerProps, SPINNER_LOOP } from "@doomed/seven-years";
import { choice, feature, flag, list, number, Stack, text } from "doomed";
import { ChatPane } from "./chat-pane";
import { GROUPS, PEOPLE, THREADS, TRANSCRIPT } from "./project-data";
import { WorkspaceSidebar } from "./sidebar";
import { ThreadsPane } from "./threads-pane";

/** The spinner's own rate. More would only draw the same picture again. */
const FRAMES_PER_SECOND = 30;

export const ProjectChat = feature("projectChat", {
  state: {
    place: text("Launch Pad"),
    isProjectsOpen: flag(true),
    isChannelsOpen: flag(true),
    tab: choice(["threads", "library"] as const, "threads"),
    view: choice(["list", "board"] as const, "list"),
    /** Done starts folded, and the others start open. */
    toggled: list(text()),
    selected: text(""),
    isCrewOpen: flag(true),
    isPicking: flag(false),
    picked: text("B"),
    answer: text(""),
    draft: text(""),
    sent: list(text()),
    call: choice(["on", "muted", "deafened", "left"] as const, "on"),
    isTranscriptOpen: flag(false),
    isPillShown: flag(false),
    seconds: number(0),
  },
  actions: {
    go: { input: { place: text() }, run: (s, { place }) => void (s.place = place) },
    fold: {
      input: { group: choice(["projects", "channels"] as const) },
      run(s, { group }) {
        if (group === "projects") s.isProjectsOpen = !s.isProjectsOpen;
        else s.isChannelsOpen = !s.isChannelsOpen;
      },
    },
    showTab: { input: { tab: choice(["threads", "library"] as const) }, run: (s, { tab }) => void (s.tab = tab) },
    showView: { input: { view: choice(["list", "board"] as const) }, run: (s, { view }) => void (s.view = view) },
    foldThreads: {
      input: { status: text() },
      run(s, { status }) {
        s.toggled = s.toggled.includes(status) ? s.toggled.filter((other) => other !== status) : [...s.toggled, status];
      },
    },
    select: { input: { id: text() }, run: (s, { id }) => void (s.selected = s.selected === id ? "" : id) },
    toggleCrew: { run: (s) => void (s.isCrewOpen = !s.isCrewOpen) },
    togglePicking: { run: (s) => void (s.isPicking = !s.isPicking) },
    pick: { input: { id: text() }, run: (s, { id }) => void (s.picked = id) },
    answer: { run: (s) => void ([s.answer, s.isPicking] = [s.picked, false]) },
    review: { run: (s) => void ([s.tab, s.selected] = ["threads", "LP-14"]) },
    write: { input: { draft: text() }, run: (s, { draft }) => void (s.draft = draft) },
    send: {
      run(s) {
        const message = s.draft.trim();
        if (message === "") return;
        s.sent.push(message);
        s.draft = "";
      },
    },
    mute: { run: (s) => void (s.call = s.call === "on" ? "muted" : "on") },
    deafen: { run: (s) => void (s.call = s.call === "deafened" ? "on" : "deafened") },
    leave: { run: (s) => void ([s.call, s.isTranscriptOpen] = ["left", false]) },
    toggleTranscript: { run: (s) => void (s.isTranscriptOpen = !s.isTranscriptOpen) },
    hoverCall: { input: { isOver: flag() }, run: (s, { isOver }) => void (s.isPillShown = isOver) },
  },
  timers: {
    spin: { every: () => 1 / FRAMES_PER_SECOND, run: (s) => void (s.seconds = (s.seconds + 1 / FRAMES_PER_SECOND) % SPINNER_LOOP) },
  },
  checks: {
    noBlankMessages: (s) => s.sent.every((message) => message.trim() !== ""),
    noTranscriptAfterTheCall: (s) => s.call !== "left" || !s.isTranscriptOpen,
  },
  view(s, a) {
    const threads = THREADS.map((thread) => (thread.id === "LP-9" && s.answer !== "" ? { ...thread, status: "done" as const } : thread));
    const composer: ComposerProps = {
      placeholder: "Ask Launch Pad or start a thread",
      value: s.draft,
      onChange: (draft) => a.write({ draft }),
      onSend: () => a.send(),
      onAdd: () => a.go({ place: s.place }),
      ...(s.call !== "left" && {
        call: {
          name: "Standup",
          time: "12:04",
          people: PEOPLE,
          state: s.call,
          transcript: TRANSCRIPT,
          isTranscriptOpen: s.isTranscriptOpen,
          isPillShown: s.isPillShown,
          onMute: () => a.mute(),
          onDeafen: () => a.deafen(),
          onLeave: () => a.leave(),
          onToggleTranscript: () => a.toggleTranscript(),
          onHover: (isOver) => a.hoverCall({ isOver }),
        },
      }),
    };
    return (
      <Stack direction="row" gap="none" divided height="fill" label="Launch Pad">
        <WorkspaceSidebar
          place={s.place}
          needsYou={threads.some(({ status }) => status === "needs")}
          isProjectsOpen={s.isProjectsOpen}
          isChannelsOpen={s.isChannelsOpen}
          onGo={(place) => a.go({ place })}
          onFold={(group) => a.fold({ group })}
        />
        <ChatPane
          composer={composer}
          isCrewOpen={s.isCrewOpen}
          isPicking={s.isPicking}
          picked={s.picked}
          answer={s.answer}
          sent={s.sent}
          seconds={s.seconds}
          onToggleCrew={() => a.toggleCrew()}
          onTogglePicking={() => a.togglePicking()}
          onPick={(id) => a.pick({ id })}
          onAnswer={() => a.answer()}
          onReview={() => a.review()}
          onOther={() => a.go({ place: s.place })}
        />
        <ThreadsPane
          threads={threads}
          tab={s.tab}
          view={s.view}
          open={GROUPS.map(({ status }) => status).filter((status) => (status === "done") === s.toggled.includes(status))}
          selected={s.selected}
          seconds={s.seconds}
          onTab={(tab) => a.showTab({ tab })}
          onView={(view) => a.showView({ view })}
          onFold={(status) => a.foldThreads({ status })}
          onSelect={(id) => a.select({ id })}
          onOther={() => a.go({ place: s.place })}
        />
      </Stack>
    );
  },
});
