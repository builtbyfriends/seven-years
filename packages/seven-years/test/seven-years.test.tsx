import { describe, expect, test } from "bun:test";
import { app, choice, feature, flag, Stack, text } from "doomed";
import { AppTest } from "doomed/test";
import { lookOf, unreadable } from "../../../vendor/doomed/packages/doomed/src/ui/tokens";
import { Button, Composer, hues, iconNames, sevenYears, SPINNER_LOOP, ThreadList } from "../src";
import { spinnerTiles } from "../src/marks";
import { circle, linesOf, rect } from "../src/path";

const chroma = (rgb: number) => {
  const channels = [16, 8, 0].map((shift) => (rgb >> shift) & 0xff);
  return Math.max(...channels) - Math.min(...channels);
};

describe("the design", () => {
  const design = sevenYears();

  test("people can read it in both themes and every palette", () => {
    expect(unreadable(design)).toEqual([]);
  });

  test("surfaces, text and the accent are neutral until a palette gives them a color", () => {
    for (const isDark of [false, true]) {
      const { color } = lookOf(design, isDark);
      for (const name of ["background", "surfaceLow", "surface", "surfaceHigh", "control", "border", "borderStrong", "text", "muted", "accent", "info", "focusRing"] as const) expect(chroma(color[name])).toBeLessThan(6);
    }
  });

  test("the focus ring has the color of the palette", () => {
    for (const hue of hues) expect(design.palettes![hue]!.focusRing).toEqual(design.palettes![hue]!.accent!);
  });

  test("the content is almost solid, and the sidebar shows the most", () => {
    for (const isDark of [false, true]) {
      const { glass } = lookOf(design, isDark);
      expect(glass.surface!.opacity).toBe(0.96);
      expect(glass.surfaceLow!.opacity).toBeLessThan(0.6);
      expect(glass.surfaceHigh!.opacity).toBe(0.85);
    }
  });

  test("a person's accent only changes what is theirs", () => {
    const { palettes, ...rest } = sevenYears({ accentHue: 40 });
    const { palettes: before, ...same } = design;
    expect(rest).toEqual(same);
    expect(palettes!.me).not.toEqual(before!.me!);
    expect(palettes!.blue).toEqual(before!.blue!);
  });
});

describe("icons", () => {
  test("a path becomes points", () => {
    expect(linesOf("M2 4h6v2l-1 1z")).toEqual([[2, 4, 8, 4, 8, 6, 7, 7, 2, 4]]);
    expect(linesOf("M1 1l1 1M5 5h1")).toEqual([
      [1, 1, 2, 2],
      [5, 5, 6, 5],
    ]);
    expect(() => linesOf("M1 1t2 2")).toThrow('"t"');
  });

  test("arcs stay on their circle, and corners in their rectangle", () => {
    const [ring] = linesOf(circle(12, 12, 8));
    for (let at = 0; at < ring!.length; at += 2) expect(Math.hypot(ring![at]! - 12, ring![at + 1]! - 12)).toBeCloseTo(8);
    const [box] = linesOf(rect(3, 4, 18, 16, 2));
    expect([Math.min(...box!), Math.max(...box!)].map((value) => Math.round(value * 1000) / 1000)).toEqual([3, 21]);
  });

  test("all have a name", () => expect(iconNames.length).toBeGreaterThan(30));
});

test("the spinner starts again without a jump", () => {
  const [start, end] = [spinnerTiles(0), spinnerTiles(SPINNER_LOOP)];
  for (const [at, { light }] of start.entries()) expect(end[at]!.light).toBeCloseTo(light);
  expect(spinnerTiles(1)).not.toEqual(start);
});

const Calls = feature("calls", {
  state: { draft: text(""), sent: text(""), state: choice(["on", "muted", "deafened"] as const, "on"), isOpen: flag(false) },
  actions: {
    write: { input: { draft: text() }, run: (s, { draft }) => void (s.draft = draft) },
    send: { run: (s) => void ([s.sent, s.draft] = [s.draft, ""]) },
    mute: { run: (s) => void (s.state = "muted") },
    toggle: { run: (s) => void (s.isOpen = !s.isOpen) },
  },
  view: (s, a) => (
    <Stack>
      <Button label="Busy" busy={1} onPress={() => a.send()} />
      <ThreadList threads={[{ id: "LP-1", title: "Parent", status: "working", children: [{ id: "LP-2", title: "Child", status: "queued" }] }]} onPress={(id) => a.write({ draft: id })} />
      <Composer
        placeholder="Write"
        value={s.draft}
        onChange={(draft) => a.write({ draft })}
        onSend={() => a.send()}
        add={[{ label: "Attach a file", onPress: () => a.toggle() }]}
        call={{ name: "Standup", time: "1:00", people: [{ name: "Maya", hue: "cyan" }], state: s.state, onMute: () => a.mute(), onDeafen: () => {}, onLeave: () => {}, transcript: [{ id: "1", name: "Maya", text: "Hello" }], isTranscriptOpen: s.isOpen, onToggleTranscript: () => a.toggle(), isPillShown: true, onHover: () => {} }}
      />
    </Stack>
  ),
});

describe("components", () => {
  const open = () => new AppTest(app({ title: "Test", features: [Calls], view: () => <Calls /> }));

  test("a busy button can't be pressed", () => open().disabled("Busy"));

  test("a thread below another one opens by its id", () => {
    const t = open();
    t.press("LP-2 Child");
    t.enabled("Send");
  });

  test("the pill gives its place to the transcript", () => {
    const t = open();
    t.press("Transcript");
    t.sees("Hello", "Transcript");
    t.press("Close transcript");
    t.seesNo("Hello");
  });

  test("Mute says what the next press does", () => {
    const t = open();
    t.press("Mute");
    t.enabled("Unmute");
  });
});
