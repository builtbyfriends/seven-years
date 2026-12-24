// The project: the chat with the coordinator, its threads as a list or a board, one thread, and the library.
import { type ComposerProps, SPINNER_LOOP } from "@doomed/seven-years";
import { choice, feature, flag, list, number, record, Stack, text } from "doomed";
import { ChatPane } from "./chat-pane";
import { EmptyPage } from "./empty-page";
import { DEEP_LINK, flatThreads, GROUPS, PEOPLE, THREADS, TRANSCRIPT } from "./project-data";
import { SidePane } from "./side-pane";
import { WorkspaceSidebar } from "./sidebar";
import { ThreadPage } from "./thread-page";
import { ThreadsPage } from "./threads-page";

/** The spinner's own rate. More would only draw the same picture again. */
const FRAMES_PER_SECOND = 30;

const ALL_THREADS = flatThreads(THREADS);

export const ProjectChat = feature("projectChat", {
  state: {
    /** A name in the sidebar, or the id of the thread that is open. */
    place: text("Launch Pad"),
    /** Where the person was before, the last one at the end. */
    past: list(text()),
    isProjectsOpen: flag(true),
    isChannelsOpen: flag(true),
    /** How the Threads page shows them. Next to the chat they are always a list. */
    view: choice(["list", "board"] as const, "board"),
    /** Done starts folded, and the others start open. */
    toggled: list(text()),
    /** Groups of the library that are folded. */
    folded: list(text()),
    isDoneShown: flag(false),
    isApproved: flag(false),
    isCrewOpen: flag(true),
    isPicking: flag(false),
    picked: text("B"),
    answer: text(""),
    draft: text(""),
    sent: list(record({ place: text(), message: text() })),
    call: choice(["on", "muted", "deafened", "left"] as const, "on"),
    isTranscriptOpen: flag(false),
    isPillShown: flag(false),
    seconds: number(0),
  },
  actions: {
    go: {
      input: { place: text() },
      run(s, { place }) {
        if (place === s.place) return;
        s.past = [...s.past.slice(-19), s.place];
        s.place = place;
        s.draft = "";
      },
    },
    back: {
      run(s) {
        const place = s.past.pop();
        if (place === undefined) return;
        s.place = place;
        s.draft = "";
      },
    },
    fold: {
      input: { group: choice(["projects", "channels"] as const) },
      run(s, { group }) {
        if (group === "projects") s.isProjectsOpen = !s.isProjectsOpen;
        else s.isChannelsOpen = !s.isChannelsOpen;
      },
    },
    showView: { input: { view: choice(["list", "board"] as const) }, run: (s, { view }) => void (s.view = view) },
    foldThreads: {
      input: { status: text() },
      run(s, { status }) {
        s.toggled = s.toggled.includes(status) ? s.toggled.filter((other) => other !== status) : [...s.toggled, status];
      },
    },
    foldLibrary: {
      input: { group: text() },
      run: (s, { group }) => void (s.folded = s.folded.includes(group) ? s.folded.filter((other) => other !== group) : [...s.folded, group]),
    },
    showDone: { run: (s) => void (s.isDoneShown = true) },
    approve: { input: { isApproved: flag() }, run: (s, { isApproved }) => void (s.isApproved = isApproved) },
    toggleCrew: { run: (s) => void (s.isCrewOpen = !s.isCrewOpen) },
    togglePicking: { run: (s) => void (s.isPicking = !s.isPicking) },
    pick: { input: { id: text() }, run: (s, { id }) => void (s.picked = id) },
    answer: { run: (s) => void ([s.answer, s.isPicking] = [s.picked, false]) },
    write: { input: { draft: text() }, run: (s, { draft }) => void (s.draft = draft) },
    send: {
      run(s) {
        const message = s.draft.trim();
        if (message === "") return;
        s.sent.push({ place: s.place, message });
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
    noBlankMessages: (s) => s.sent.every(({ message }) => message.trim() !== ""),
    noTranscriptAfterTheCall: (s) => s.call !== "left" || !s.isTranscriptOpen,
  },
  view(s, a) {
    // Both wait for the person. After that, the bot has work to do again.
    const isAnswered = (id: string) => (id === "LP-9" && s.answer !== "") || (id === DEEP_LINK.id && s.isApproved);
    const threads = THREADS.map((thread) => (isAnswered(thread.id) ? { ...thread, status: "working" as const } : thread));
    const all = flatThreads(threads);
    const at = all.findIndex(({ thread }) => thread.id === s.place);
    const opened = all[at];
    // The coordinator is in the chat, also with the library next to it.
    const chat = opened ? s.place : "Launch Pad";
    const sent = s.sent.filter(({ place }) => (opened ? place === chat : !ALL_THREADS.some(({ thread }) => thread.id === place))).map(({ message }) => message);
    const go = (place: string) => a.go({ place });
    const nothing = () => go(s.place);
    const composer: ComposerProps = {
      placeholder: opened ? `Message ${opened.thread.bot?.name ?? "Launch Pad"}` : "Ask Launch Pad or start a thread",
      value: s.draft,
      onChange: (draft) => a.write({ draft }),
      onSend: () => a.send(),
      onAdd: nothing,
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
      <Stack direction="row" gap="none" divided height="fill" label={s.place}>
        <WorkspaceSidebar
          place={s.place}
          isInThread={opened !== undefined}
          needsYou={threads.some(({ status }) => status === "needs")}
          isProjectsOpen={s.isProjectsOpen}
          isChannelsOpen={s.isChannelsOpen}
          onGo={go}
          onBack={() => a.back()}
          onFold={(group) => a.fold({ group })}
        />
        {page()}
      </Stack>
    );

    function page() {
      const groups = {
        threads,
        open: GROUPS.map(({ status }) => status).filter((status) => (status === "done") === s.toggled.includes(status)),
        seconds: s.seconds,
        onFold: (status: string) => a.foldThreads({ status }),
        onOpen: go,
      };
      if (opened) {
        return (
          <ThreadPage
            key={s.place}
            thread={opened.thread}
            parent={threads.find(({ title }) => title === opened.parent)}
            index={at}
            total={all.length}
            composer={composer}
            sent={sent}
            isApproved={s.isApproved}
            seconds={s.seconds}
            onGo={go}
            onStep={(by) => go(all[at + by]?.thread.id ?? s.place)}
            onApprove={(isApproved) => a.approve({ isApproved })}
            onOther={nothing}
          />
        );
      }
      if (s.place === "Threads") {
        return <ThreadsPage key="threads" {...groups} view={s.view} isDoneShown={s.isDoneShown} onView={(view) => a.showView({ view })} onShowDone={() => a.showDone()} onGo={go} onOther={nothing} />;
      }
      if (s.place !== "Launch Pad" && s.place !== "Library") return <EmptyPage key={s.place} title={s.place} />;
      return [
        <ChatPane
          key="chat"
          composer={composer}
          isCrewOpen={s.isCrewOpen}
          isPicking={s.isPicking}
          picked={s.picked}
          answer={s.answer}
          isApproved={s.isApproved}
          sent={sent}
          seconds={s.seconds}
          onToggleCrew={() => a.toggleCrew()}
          onTogglePicking={() => a.togglePicking()}
          onPick={(id) => a.pick({ id })}
          onAnswer={() => a.answer()}
          onReview={() => go(DEEP_LINK.id)}
          onShow={() => go("LP-3")}
          onOther={nothing}
        />,
        <SidePane
          key="side"
          {...groups}
          tab={s.place === "Library" ? "Library" : "Threads"}
          folded={s.folded}
          onTab={(tab) => go(tab === "Library" ? tab : "Launch Pad")}
          onView={(view) => {
            if (view === "list") return;
            a.showView({ view });
            go("Threads");
          }}
          onFoldLibrary={(group) => a.foldLibrary({ group })}
          onOther={nothing}
        />,
      ];
    }
  },
});
