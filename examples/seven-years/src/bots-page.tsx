// The bots of the server with what they spend, and next to them the one that is open.
import { AreaChart, ChartTitle, DoingRow, IconButton, Mark, MenuButton, Pane, Shares, Spinner, Strut } from "@doomed/seven-years";
import { Input, type Node, Stack, Text, type Used } from "doomed";
import { BotDetails } from "./bot-details";
import { type Bots, botsOf } from "./bots";
import { ALL_BOTS, BUDGET, SPENT_BY_DAY } from "./bots-data";
import { MAKE_A_BOT } from "./places";

export interface BotsPageProps extends Used<typeof Bots> {
  key?: string | number;
  start?: Node;
  seconds: number;
  onGo: (place: string) => void;
  onOther: () => void;
}

const dollars = (value: number) => `$${value.toFixed(2)}`;
const SPENDERS = ["Pixel", "Scout", "Juno"];
const PARTS = [
  ...SPENDERS.map((name) => ({ name, value: ALL_BOTS.find((bot) => bot.name === name)?.spent ?? 0 })),
  { name: "Others", value: ALL_BOTS.filter(({ name }) => !SPENDERS.includes(name)).reduce((total, { spent }) => total + spent, 0) },
].map((part) => ({ ...part, text: dollars(part.value) }));
const TOTAL = PARTS.reduce((total, { value }) => total + value, 0);
/** From the bottom of the chart up. */
const SERIES = PARTS.map(({ name, value }) => ({ name, values: SPENT_BY_DAY.map((day) => (day * value) / TOTAL) }));

export function BotsPage({ start, seconds, state, actions, derived, onGo, onOther }: BotsPageProps) {
  const all = botsOf(state);
  const query = state.query.trim().toLowerCase();
  const found = all.filter(({ name, does }) => `${name} ${does}`.toLowerCase().includes(query));
  const open = all.find(({ name }) => name === state.open) ?? all[0]!;
  return (
    <Stack direction="row" gap="none" divided width="fill" height="fill">
      <Pane
        key="list"
        label="Bots"
        start={start}
        bar={[
          <Stack key="search" width="fill">
            <Input label="Search bots" placeholder="Search bots" value={state.query} onChange={(value) => actions.find({ query: value })} />
          </Stack>,
          <IconButton key="add" label="Make a bot" icon="add" onPress={() => onGo(MAKE_A_BOT)} />,
        ]}
      >
        {query === "" && (
          <Stack key="spend" gap="sm" label="Spend">
            <ChartTitle title="All bots" value={dollars(TOTAL)} detail={`of $${BUDGET} this week`} />
            <AreaChart label="What all bots spent in the last seven days" series={SERIES} line={{ value: BUDGET / 7, label: `Budget ${dollars(BUDGET / 7)}` }} />
            <Strut height={4} />
            <Shares label="Spend by bot" parts={PARTS} />
            <Strut height={8} />
          </Stack>
        )}
        {found.map((bot) => (
          <DoingRow
            key={bot.name}
            who={bot}
            does={bot.does}
            sign={bot.sign === "working" ? <Spinner seconds={seconds} /> : <Mark name={bot.sign} color={bot.sign === "status-needs" ? "warning" : bot.sign === "status-done" ? "success" : "muted"} />}
            detail={bot.now}
            end={bot.when}
            selected={bot === open}
            onPress={() => actions.openBot({ name: bot.name })}
          />
        ))}
        {found.length === 0 && (
          <Stack key="none" align="center">
            <Strut height={48} />
            <Text color="muted">{`No bot matches “${state.query.trim()}”`}</Text>
          </Stack>
        )}
      </Pane>
      <BotDetails
        key={`about ${open.name}`}
        bot={open}
        state={state}
        actions={actions}
        derived={derived}
        seconds={seconds}
        onGo={onGo}
        end={[
          <IconButton key="chat" label={`Message ${open.name}`} icon="message" onPress={onOther} />,
          <IconButton key="edit" label={`Change ${open.name}`} icon="edit" onPress={onOther} />,
          <MenuButton
            key="more"
            id="bot-more"
            label="More"
            icon="more"
            entries={[
              { label: "Show all threads", icon: "list", onPress: () => onGo("Threads") },
              { label: "Show schedules", icon: "clock", onPress: () => onGo("Schedules") },
              { label: "Make another bot", icon: "bot", onPress: () => onGo(MAKE_A_BOT) },
            ]}
          />,
        ]}
      />
    </Stack>
  );
}
