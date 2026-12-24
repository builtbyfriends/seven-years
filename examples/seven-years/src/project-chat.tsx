// The whole app: the project with its chat, threads and library, the channels, direct messages, the inbox and the settings.
import { type ComposerProps, IconButton, SPINNER_LOOP } from "@doomed/seven-years";
import { feature, flag, list, number, record, Stack, text } from "doomed";
import { Appearance, type Theme } from "./appearance";
import { Bots } from "./bots";
import { BotsPage } from "./bots-page";
import { Call, callRow } from "./call";
import { ChannelPage } from "./channel-page";
import { ChatPane } from "./chat-pane";
import { DirectPage } from "./direct-page";
import { EmptyPage } from "./empty-page";
import { InboxPage } from "./inbox-page";
import { DEEP_LINK, flatThreads } from "./project-data";
import { Layout } from "./layout";
import { Lists, openGroups, type State } from "./lists";
import { Notice } from "./notice";
import { MakeBotPage } from "./make-bot-page";
import { AccountMenu, addEntries, FilterMenu } from "./menus";
import { channelAt, inboxOf, isAnswered, MAKE_A_BOT, personAt, placeholderOf, roomOf, sectionOf, threadsNow } from "./places";
import { Schedules } from "./schedules";
import { SchedulesPage } from "./schedules-page";
import { SearchWindow } from "./search-window";
import { SidePane } from "./side-pane";
import { SettingsPage } from "./settings-page";
import { WorkspaceSidebar } from "./sidebar";
import { ThreadPage } from "./thread-page";
import { ThreadsPage } from "./threads-page";

/** The spinner's own rate. More would only draw the same picture again. */
const FRAMES_PER_SECOND = 30;

export const ProjectChat = feature("projectChat", {
  uses: { Call, Lists, Appearance, Notice, Layout, Bots, Schedules },
  state: {
    /** A name in the sidebar, or the id of the thread that is open. */
    place: text("Launch Pad"),
    /** Where the person was before, the last one at the end. */
    past: list(text()),
    /** The threads or the library next to the chat. */
    isPanelHidden: flag(false),
    /** The open item of the inbox, and the ones that the person is done with. */
    item: text("deep-link"),
    done: list(text()),
    setting: text("Appearance"),
    isSearchOpen: flag(false),
    isApproved: flag(false),
    isPicking: flag(false),
    picked: text("B"),
    answer: text(""),
    draft: text(""),
    sent: list(record({ place: text(), message: text() })),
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
        if (place === "Library") s.isPanelHidden = false;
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
    togglePanel: {
      run(s) {
        s.isPanelHidden = !s.isPanelHidden;
        // The library is only in the panel.
        if (s.isPanelHidden && s.place === "Library") s.place = "Launch Pad";
      },
    },
    openItem: {
      input: { id: text() },
      run: (s, { id }) => void (id !== s.item && ([s.item, s.draft] = [id, ""])),
    },
    /** Takes the open item out of the inbox and opens the one below it. */
    finishItem: {
      run(s) {
        const { items, open } = inboxOf(s);
        if (!open) return;
        const at = items.indexOf(open);
        s.done.push(open.id);
        s.item = (items[at + 1] ?? items[at - 1])?.id ?? "";
        s.draft = "";
      },
    },
    showSetting: { input: { setting: text() }, run: (s, { setting }) => void (s.setting = setting) },
    search: { input: { isOpen: flag() }, run: (s, { isOpen }) => void (s.isSearchOpen = isOpen) },
    approve: { input: { isApproved: flag() }, run: (s, { isApproved }) => void (s.isApproved = isApproved) },
    togglePicking: { run: (s) => void (s.isPicking = !s.isPicking) },
    pick: { input: { id: text() }, run: (s, { id }) => void (s.picked = id) },
    answer: { run: (s) => void ([s.answer, s.isPicking] = [s.picked, false]) },
    mention: { input: { name: text() }, run: (s, { name }) => void (s.draft = `${s.draft.trimEnd()} @${name} `.trimStart()) },
    write: { input: { draft: text() }, run: (s, { draft }) => void (s.draft = draft) },
    send: {
      run(s) {
        const message = s.draft.trim();
        if (message === "") return;
        s.sent.push({ place: roomOf(s), message });
        s.draft = "";
      },
    },
  },
  shortcuts: {
    "mod+k": (s, a) => a.search({ isOpen: !s.isSearchOpen }),
  },
  timers: {
    spin: { every: () => 1000 / FRAMES_PER_SECOND, run: (s) => void (s.seconds = (s.seconds + 1 / FRAMES_PER_SECOND) % SPINNER_LOOP) },
  },
  checks: {
    noBlankMessages: (s) => s.sent.every(({ message }) => message.trim() !== ""),
  },
  view(s, a, _db, uses) {
    const { state: look, actions: lists } = uses.Lists;
    const { state: open, actions: layout } = uses.Layout;
    const threads = threadsNow(s);
    const all = flatThreads(threads);
    const at = all.findIndex(({ thread }) => thread.id === s.place);
    const opened = all[at];
    const inbox = inboxOf(s);
    const room = roomOf(s);
    const sent = s.sent.filter(({ place }) => place === room).map(({ message }) => message);
    /** The inbox shows orange only for what the person still has to answer. */
    const waiting = inbox.items.filter(({ icon, place }) => icon === "status-needs" && !isAnswered(s, place)).map(({ id }) => id);
    const go = (place: string) => a.go({ place });
    const search = () => a.search({ isOpen: true });
    const copy = (copied: string) => uses.Notice.actions.copy({ copied });
    const onTheme = (theme: Theme) => uses.Appearance.actions.pickTheme({ theme });
    const unbuilt = () => uses.Notice.actions.say({ message: "This isn't built yet" });
    const composer: ComposerProps = {
      placeholder: placeholderOf(room, s.place === "Inbox"),
      value: s.draft,
      onChange: (draft) => a.write({ draft }),
      onSend: () => a.send(),
      add: addEntries((name) => a.mention({ name })),
      call: callRow(uses.Call),
    };
    return (
      <Stack direction="row" gap="none" divided height="fill" label={s.place}>
        {!open.isSidebarHidden && (
          <WorkspaceSidebar
            place={s.place}
            isInThread={opened !== undefined}
            needsYou={threads.some(({ status }) => status === "needs")}
            section={sectionOf(s.place)}
            folded={open.sidebarFolded}
            inbox={inbox.items}
            waiting={waiting}
            openItem={inbox.open?.id}
            setting={s.setting}
            onGo={go}
            canGoBack={s.past.length > 0}
            onBack={() => a.back()}
            onHide={() => layout.toggleSidebar()}
            onFold={(group) => layout.fold({ group })}
            onOpenItem={(id) => a.openItem({ id })}
            onSetting={(setting) => a.showSetting({ setting })}
            onSearch={search}
            isInCall={uses.Call.state.is !== "left"}
            onCall={() => uses.Call.actions.open()}
            account={<AccountMenu theme={uses.Appearance.state.theme} onTheme={onTheme} onSettings={() => go("Settings")} />}
          />
        )}
        {page()}
        <SearchWindow open={s.isSearchOpen} threads={all.map(({ thread }) => thread)} onGo={go} onTheme={onTheme} onClose={() => a.search({ isOpen: false })} />
      </Stack>
    );

    function page() {
      const start = open.isSidebarHidden && <IconButton key="sidebar" label="Show sidebar" icon="sidebar" onPress={() => layout.toggleSidebar()} />;
      const question = { picked: s.picked, answer: s.answer, onPick: (id: string) => a.pick({ id }), onAnswer: () => a.answer() };
      const groups = {
        threads,
        open: openGroups(look),
        states: look.states,
        filter: <FilterMenu states={look.states} onFilter={(status) => lists.filter({ status })} onClear={() => lists.clearFilter()} />,
        onSearch: search,
        seconds: s.seconds,
        onFold: (status: State) => lists.fold({ status }),
        onOpen: go,
      };
      if (opened) {
        return (
          <ThreadPage
            key={s.place}
            start={start}
            {...question}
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
            onCopy={copy} onOther={unbuilt}
          />
        );
      }
      const person = personAt(s.place);
      if (person) {
        return (
          <DirectPage
            key={s.place}
            start={start}
            person={person}
            threads={all.flatMap(({ thread }) => (person.threads.some((id) => id === thread.id) ? [{ ...thread, parent: undefined }] : []))}
            composer={composer}
            sent={sent}
            seconds={s.seconds}
            isProfileOpen={open.isProfileOpen}
            onToggleProfile={() => layout.toggleProfile()}
            onGo={go}
            onCopy={copy} onOther={unbuilt}
          />
        );
      }
      if (channelAt(s.place)) return <ChannelPage key={s.place} start={start} {...question} name={s.place} composer={composer} sent={sent} onGo={go} onCopy={copy} onOther={unbuilt} />;
      if (s.place === "Inbox") {
        return (
          <InboxPage
            key={`inbox ${inbox.open?.id}`}
            start={start}
            {...question}
            item={inbox.open}
            composer={composer}
            sent={sent}
            isApproved={s.isApproved}
            onApprove={(isApproved) => a.approve({ isApproved })}
            onDone={() => a.finishItem()}
            onGo={go}
            onOther={unbuilt}
          />
        );
      }
      if (s.place === "Bots") return <BotsPage key="bots" start={start} {...uses.Bots} seconds={s.seconds} onGo={go} onOther={unbuilt} />;
      if (s.place === MAKE_A_BOT) return <MakeBotPage key="make" start={start} {...uses.Bots} composer={composer} onGo={go} />;
      if (s.place === "Schedules") return <SchedulesPage key="schedules" start={start} {...uses.Schedules} onGo={go} onCopy={copy} />;
      if (s.place === "Settings") {
        if (s.setting !== "Appearance") return <EmptyPage key={s.setting} start={start} title={s.setting} />;
        return <SettingsPage key="settings" start={start} />;
      }
      if (s.place === "Threads") {
        return <ThreadsPage key="threads" start={start} {...groups} view={look.view} isDoneShown={look.isDoneShown} onView={(view) => lists.showView({ view })} onShowDone={() => lists.showDone()} onGo={go} onOther={unbuilt} />;
      }
      if (s.place !== "Launch Pad" && s.place !== "Library") return <EmptyPage key={s.place} start={start} title={s.place} />;
      return [
        <ChatPane
          key="chat"
          start={start}
          end={s.isPanelHidden && <IconButton key="panel" label="Show panel" icon="side-panel" onPress={() => a.togglePanel()} />}
          composer={composer}
          isCrewOpen={open.isCrewOpen}
          isPicking={s.isPicking}
          isApproved={s.isApproved}
          sent={sent}
          seconds={s.seconds}
          {...question}
          onToggleCrew={() => layout.toggleCrew()}
          onTogglePicking={() => a.togglePicking()}
          onReview={() => go(DEEP_LINK.id)}
          onShow={() => go("LP-3")}
          onTogglePanel={() => a.togglePanel()}
          onCopy={copy} onOther={unbuilt}
        />,
        !s.isPanelHidden && (
          <SidePane
            key="side"
            {...groups}
            tab={s.place === "Library" ? "Library" : "Threads"}
            folded={look.libraryFolded}
            onTab={(tab) => go(tab === "Library" ? tab : "Launch Pad")}
            onView={(view) => {
              if (view === "list") return;
              lists.showView({ view });
              go("Threads");
            }}
            onFoldLibrary={(group) => lists.foldLibrary({ group })}
            onHide={() => a.togglePanel()}
            onOther={unbuilt}
          />
        ),
      ];
    }
  },
});
