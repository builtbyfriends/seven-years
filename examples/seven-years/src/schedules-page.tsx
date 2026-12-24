// What runs by itself, by when it runs next, and next to it the one that is open.
import { About, Button, Chip, Detail, DoingRow, EventRow, Mark, MenuButton, Pane, Quote, SideList, ThreadGroup, ViewSwitch } from "@doomed/seven-years";
import { type Node, Stack, Switch, Text, type Used } from "doomed";
import { isOn, type Schedules } from "./schedules";
import { type Schedule, SCHEDULES } from "./schedules-data";

export interface SchedulesPageProps extends Used<typeof Schedules> {
  key?: string | number;
  start?: Node;
  onGo: (place: string) => void;
  onCopy: (text: string) => void;
}

const GROUPS = ["Next 24 hours", "This week", "Paused"] as const;

export function SchedulesPage(props: SchedulesPageProps) {
  const { start, state, actions } = props;
  const isPaused = (schedule: Schedule) => !isOn(state, schedule);
  const paused = SCHEDULES.filter(isPaused).length;
  const groups = GROUPS.map((title) => ({ title, schedules: SCHEDULES.filter((schedule) => (isPaused(schedule) ? "Paused" : schedule.group) === title) })).filter(
    ({ title, schedules }) => schedules.length > 0 && (state.show === "all" || (state.show === "paused") === (title === "Paused")),
  );
  const open = SCHEDULES.find(({ id }) => id === state.open) ?? SCHEDULES[0]!;
  return (
    <Stack direction="row" gap="none" divided width="fill" height="fill">
      <Pane
        key="list"
        label="Schedules"
        start={start}
        bar={[
          <ViewSwitch
            key="show"
            label="Show"
            value={state.show}
            options={[
              { value: "all", label: "All" },
              { value: "on", label: "On" },
              { value: "paused", label: paused > 0 ? `Paused ${paused}` : "Paused" },
            ]}
            onChange={(show) => actions.showOnly({ show })}
          />,
        ]}
      >
        <Stack gap="none" padding={{ top: "sm" }}>
          {groups.map(({ title, schedules }) => (
            <ThreadGroup key={title} title={title} count={schedules.length} open={!state.folded.includes(title)} onToggle={() => actions.fold({ group: title })}>
              {schedules.map((schedule) => (
                <DoingRow
                  key={schedule.id}
                  who={schedule.who}
                  does={schedule.does}
                  sign={isPaused(schedule) ? <Mark name="moon" color="muted" /> : <Mark {...stateOf(schedule)} />}
                  detail={schedule.hasFailed && !isPaused(schedule) ? `${schedule.every} · last run failed` : schedule.every}
                  end={isPaused(schedule) ? "Paused" : schedule.next}
                  selected={schedule === open}
                  onPress={() => actions.openSchedule({ id: schedule.id })}
                />
              ))}
            </ThreadGroup>
          ))}
        </Stack>
        {groups.length === 0 && (
          <Stack align="center" padding={{ top: 56 }}>
            <Text color="muted">{state.show === "paused" ? "Nothing is paused" : "Everything is paused"}</Text>
          </Stack>
        )}
      </Pane>
      <ScheduleDetails key={`about ${open.id}`} {...props} schedule={open} isRunning={!isPaused(open)} />
    </Stack>
  );
}

const stateOf = ({ hasFailed }: Schedule) => (hasFailed ? ({ name: "status-failed", color: "danger" } as const) : ({ name: "status-done", color: "success" } as const));

function ScheduleDetails({ schedule, isRunning, state, actions, onGo, onCopy }: SchedulesPageProps & { schedule: Schedule; isRunning: boolean }) {
  const { id, who, title, every, nextRun, channel, message, runs, hasFailed } = schedule;
  const byHand = state.ran.filter((ran) => ran === id).length;
  const posted = `Posted to #${channel}`;
  return (
    <Pane
      label={`About ${title}`}
      maxWidth={492}
      bar={[
        <About key="about" who={who} title={title} detail={who.name} />,
        <Button key="now" label="Send now" onPress={() => actions.runNow({ id })} />,
        <MenuButton
          key="more"
          id="schedule-more"
          label="More"
          icon="more"
          entries={[
            { label: isRunning ? "Pause it" : "Turn it on", icon: isRunning ? "moon" : "bolt", onPress: () => actions.turn({ id }) },
            { label: "Copy the message", icon: "copy", onPress: () => onCopy(message) },
            { label: `Open #${channel}`, icon: "channel", onPress: () => onGo(channel) },
          ]}
        />,
      ]}
    >
      <Detail name="On">
        <Switch bare label={`${title} is on`} checked={isRunning} onChange={() => actions.turn({ id })} />
      </Detail>
      <Detail name="Runs">{every}</Detail>
      <Detail name="Next run">{isRunning ? nextRun : "Not while it's paused"}</Detail>
      <Detail name="Posts to">
        <Chip>{`# ${channel}`}</Chip>
      </Detail>
      <Detail name="Project">
        <Chip>Launch Pad</Chip>
      </Detail>
      <Stack padding={{ top: 12, bottom: 20 }}>
        <SideList title="Message">
          <Quote>{message}</Quote>
        </SideList>
      </Stack>
      <ThreadGroup title="Earlier runs" count={runs.length + byHand} open={!state.folded.includes("Earlier runs")} onToggle={() => actions.fold({ group: "Earlier runs" })}>
        {Array.from({ length: byHand }, (_, at) => (
          <EventRow key={`now ${at}`} icon="status-done" color="success" when="Just now">
            {posted}
          </EventRow>
        ))}
        {runs.map((when, at) => {
          const isFailed = hasFailed === true && at === 0;
          return (
            <EventRow key={when} icon={isFailed ? "status-failed" : "status-done"} color={isFailed ? "danger" : "success"} when={when}>
              {isFailed ? "Failed: #214 has conflicts" : posted}
            </EventRow>
          );
        })}
      </ThreadGroup>
    </Pane>
  );
}
