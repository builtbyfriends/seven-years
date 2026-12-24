// One bot: what it works with, what it spends and what it did.
import { About, BarChart, Chip, Detail, EventRow, Figures, FigureTable, Legend, Mark, Pane, SideList, SideRow, Tabs, Tag, ThreadGroup, ThreadList, ViewSwitch } from "@doomed/seven-years";
import { type Node, Stack, Text, type Used } from "doomed";
import type { Bots } from "./bots";
import { type BotFacts, didOf, spentBy } from "./bots-data";
import { flatThreads, THREADS } from "./project-data";

export interface BotDetailsProps extends Used<typeof Bots> {
  key?: string | number;
  bot: BotFacts;
  seconds: number;
  /** What is at the end of the bar. */
  end: Node;
  onGo: (place: string) => void;
}

export function BotDetails(props: BotDetailsProps) {
  const { bot, state, actions, end } = props;
  return (
    <Pane label={`About ${bot.name}`} maxWidth={492} bar={[<About key="about" who={bot} detail={capital(bot.does)}><Tag>BOT</Tag></About>, end]}>
      <Stack direction="row" gap="none" minHeight={44} padding={{ bottom: "sm" }}>
        <Tabs
          label={bot.name}
          value={state.tab}
          tabs={[
            { value: "overview", label: "Overview" },
            { value: "usage", label: "Usage" },
            { value: "audit", label: "Audit" },
          ]}
          onChange={(tab) => actions.showTab({ tab })}
        />
      </Stack>
      {state.tab === "overview" ? <Overview {...props} /> : state.tab === "usage" ? <Usage {...props} /> : <Audit {...props} />}
    </Pane>
  );
}

const capital = (words: string) => words.slice(0, 1).toUpperCase() + words.slice(1);
const Chips = ({ items }: { items: readonly string[] }) => (
  <Stack direction="row" gap="xs">
    {items.map((item) => (
      <Chip key={item}>{item}</Chip>
    ))}
  </Stack>
);

function Overview({ bot, state, actions, seconds, onGo }: BotDetailsProps) {
  const threads = flatThreads(THREADS).flatMap(({ thread }) => (thread.bot?.name === bot.name && thread.status !== "done" ? [{ ...thread, children: undefined }] : []));
  return (
    <Stack gap="none">
      <Detail name="Model">
        <Chips items={["Sonnet 5.5"]} />
      </Detail>
      <Detail name="Projects">
        <Chips items={bot.projects} />
      </Detail>
      <Detail name="Connectors">
        <Chips items={bot.connectors} />
      </Detail>
      <Detail name="Can use">
        <Chips items={bot.tools} />
      </Detail>
      <Stack padding={{ top: "md" }}>
        <ThreadGroup title="Work" count={threads.length} open={!state.folded.includes("Work")} onToggle={() => actions.fold({ group: "Work" })}>
          <ThreadList threads={threads} seconds={seconds} onPress={onGo} />
        </ThreadGroup>
      </Stack>
    </Stack>
  );
}

const total = (values: readonly number[]) => values.reduce((all, value) => all + value, 0);
const dollars = (value: number) => `$${value.toFixed(2)}`;
/** Millions of tokens for a dollar. */
const TOKENS = 6.2 / 18.4;
const PERIODS = { today: "today", week: "in 7 days", month: "in 30 days" } as const;

function Usage({ bot, state: { range, look, figure }, actions }: BotDetailsProps) {
  const { labels, models } = spentBy(bot, range);
  const spent = total(models.flatMap(({ values }) => values));
  const wave = (base: number, swing: number) => labels.map((_, at) => (spent === 0 ? 0 : base + swing * Math.sin(at * 1.7)));
  const shown = {
    spend: { series: models, write: dollars },
    tokens: { series: models.map(({ name, values }) => ({ name, values: values.map((value) => value * TOKENS) })), write: (value: number) => `${value.toFixed(2)}M` },
    speed: { series: [{ name: "First token", values: wave(1.2, 0.25) }], write: (value: number) => `${value.toFixed(1)}s` },
    cache: { series: [{ name: "From the cache", values: wave(66, 8) }], write: (value: number) => `${Math.round(value)}%` },
  }[figure];
  const isSum = figure === "spend" || figure === "tokens";
  const all = (values: readonly number[]) => shown.write(total(values) / (isSum ? 1 : values.length));
  const each = labels.map((_, at) => total(shown.series.map(({ values }) => values[at]!)));
  const average = total(each) / each.length;
  const several = shown.series.length > 1;
  return (
    <Stack gap="sm">
      <Stack
        direction="row"
        gap="none"
        end={
          <ViewSwitch
            label="Show as"
            value={look}
            options={[
              { value: "chart", label: "Chart" },
              { value: "table", label: "Table" },
            ]}
            onChange={(value) => actions.showLook({ look: value })}
          />
        }
      >
        <ViewSwitch
          label="Period"
          value={range}
          options={[
            { value: "today", label: "Today" },
            { value: "week", label: "7 days" },
            { value: "month", label: "30 days" },
          ]}
          onChange={(value) => actions.showRange({ range: value })}
        />
      </Stack>
      <Figures
        label="Usage"
        value={figure}
        figures={[
          { id: "spend", name: "Spend", value: dollars(spent), detail: PERIODS[range] },
          { id: "tokens", name: "Tokens", value: `${(spent * TOKENS).toFixed(1)}M`, detail: "45% cached" },
          { id: "speed", name: "Speed", value: spent === 0 ? "None" : "1.2s", detail: "first token" },
          { id: "cache", name: "Cache", value: spent === 0 ? "None" : "66%", detail: `${dollars(spent * 0.223)} saved` },
        ]}
        onChange={(value) => actions.showFigure({ figure: value })}
      />
      {look === "chart" ? (
        <Stack gap="sm">
          <BarChart label={`${figure} ${PERIODS[range]}`} series={shown.series} labels={labels} line={spent === 0 ? undefined : { value: average }} />
          <Legend names={shown.series.map(({ name }) => name)} line={spent === 0 ? undefined : `Average ${shown.write(average)}`} />
        </Stack>
      ) : (
        <FigureTable
          label="Usage as a table"
          columns={[range === "today" ? "Hour" : "Day", ...shown.series.map(({ name }) => name), ...(several ? ["Total"] : [])]}
          rows={labels.map((label, at) => [label, ...shown.series.map(({ values }) => shown.write(values[at]!)), ...(several ? [shown.write(each[at]!)] : [])])}
          footer={[isSum ? "Total" : "Average", ...shown.series.map(({ values }) => all(values)), ...(several ? [all(each)] : [])]}
        />
      )}
      <SideList title="By project">
        {(bot.projects.length > 1 ? [12.2 / 18.4, 6.2 / 18.4] : [1]).map((part, at) => (
          <SideRow key={bot.projects[at]} sign={<Mark name="board" color="muted" />} end={<Text size="sm">{dollars(spent * part)}</Text>}>
            <Text size="sm">{bot.projects[at]!}</Text>
          </SideRow>
        ))}
      </SideList>
    </Stack>
  );
}

function Audit({ bot, state: { kind, folded }, actions }: BotDetailsProps) {
  const did = didOf(bot).filter((event) => kind === "all" || event.kind === kind);
  return (
    <Stack gap="sm">
      <Stack direction="row" gap="none">
        <ViewSwitch
          label="Show"
          value={kind}
          options={[
            { value: "all", label: "All" },
            { value: "changes", label: "Changes" },
            { value: "access", label: "Access" },
          ]}
          onChange={(value) => actions.showKind({ kind: value })}
        />
      </Stack>
      <Stack gap="none" padding={{ top: "sm" }}>
        {(["Today", "Yesterday"] as const).map((day) => {
          const events = did.filter((event) => event.day === day);
          return (
            events.length > 0 && (
              <ThreadGroup key={day} title={day} count={events.length} open={!folded.includes(day)} onToggle={() => actions.fold({ group: day })}>
                {events.map(({ icon, what, when }) => (
                  <EventRow key={what} icon={icon} when={when}>
                    {what}
                  </EventRow>
                ))}
              </ThreadGroup>
            )
          );
        })}
        {did.length === 0 && (
          <Text size="sm" color="muted">
            {`${bot.name} hasn't done anything here yet.`}
          </Text>
        )}
      </Stack>
    </Stack>
  );
}
