// Makes seven/base/icon.blood from icons.json, which holds the icons as the canvas draws them.
// Run it in this folder: bun icons.ts
const ICONS = (await Bun.file(`${import.meta.dir}/icons.json`).json()) as Record<string, string>;

const LENGTHS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
const TURN = 2 * Math.PI;

const figure = (value: number) => {
  const text = String(Math.round(value * 1000) / 1000);
  return text.includes(".") ? text : `${text}.0`;
};
const call = (name: string, values: number[]) => `p.${name}(mut c, ${values.map(figure).join(", ")})`;

/** One line of Blood for each part of a path. Curves and arcs stay what they are. */
function strokes(path: string): string[] {
  const tokens = path.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi) ?? [];
  const out: string[] = [];
  let [x, y, firstX, firstY, controlX, controlY, at, command] = [0, 0, 0, 0, 0, 0, 0, ""];
  const line = (toX: number, toY: number) => {
    if (Math.hypot(toX - x, toY - y) > 0.001) out.push(call("line", [x, y, toX, toY]));
    [x, y] = [toX, toY];
  };
  while (at < tokens.length) {
    if (/[a-z]/i.test(tokens[at]!)) command = tokens[at++]!;
    const kind = command.toUpperCase();
    const values = tokens.slice(at, (at += LENGTHS[kind]!)).map(Number);
    const [dx, dy] = command === kind ? [0, 0] : [x, y];
    const points = values.map((value, index) => value + (index % 2 ? dy : dx));
    let bend: [number, number] | undefined;
    if (kind === "M") {
      [x, y, firstX, firstY] = [points[0]!, points[1]!, points[0]!, points[1]!];
      command = command === "M" ? "L" : "l";
    } else if (kind === "L") line(points[0]!, points[1]!);
    else if (kind === "H") line(values[0]! + dx, y);
    else if (kind === "V") line(x, values[0]! + dy);
    else if (kind === "Z") line(firstX, firstY);
    else if (kind === "Q") {
      out.push(call("quad", [x, y, ...points]));
      [x, y] = points.slice(-2) as [number, number];
    } else if (kind === "A") {
      const [toX, toY] = [values[5]! + dx, values[6]! + dy];
      const [halfX, halfY] = [(toX - x) / 2, (toY - y) / 2];
      const half = Math.hypot(halfX, halfY);
      const radius = Math.max(values[0]!, half);
      const toCenter = (Math.sqrt(radius ** 2 - half ** 2) / half) * (values[3] === values[4] ? -1 : 1);
      const [cx, cy] = [x + halfX - halfY * toCenter, y + halfY + halfX * toCenter];
      const begin = Math.atan2(y - cy, x - cx);
      let turn = Math.atan2(toY - cy, toX - cx) - begin;
      if (values[4] === 1 && turn < 0) turn += TURN;
      if (values[4] === 0 && turn > 0) turn -= TURN;
      out.push(call("arc", turn > 0 ? [cx, cy, radius, begin, begin + turn] : [cx, cy, radius, begin + turn, begin]));
      [x, y] = [toX, toY];
    } else {
      const own = kind === "S" ? [2 * x - controlX, 2 * y - controlY, ...points] : points;
      out.push(call("cubic", [x, y, ...own]));
      bend = [own[2]!, own[3]!];
      [x, y] = own.slice(-2) as [number, number];
    }
    [controlX, controlY] = bend ?? [x, y];
  }
  return out;
}

function box(x: number, y: number, w: number, h: number, r: number): string[] {
  const [right, bottom] = [x + w, y + h];
  return strokes(`M${x + r} ${y}H${right - r}A${r} ${r} 0 0 1 ${right} ${y + r}V${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${x + r}A${r} ${r} 0 0 1 ${x} ${bottom - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}`);
}

function drawing(svg: string): string[] {
  return [...svg.matchAll(/<(path|rect|circle) ([^>]*)\/>/g)].flatMap(([, tag, rest]) => {
    const at = Object.fromEntries([...rest!.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key!, value!]));
    const n = (key: string) => Number(at[key]);
    const solid = at.fill === "currentColor";
    if (tag === "path") return strokes(at.d!);
    if (tag === "rect") return solid ? [call("tile", [n("x"), n("y"), n("width"), n("rx")])] : box(n("x"), n("y"), n("width"), n("height"), n("rx"));
    if (solid) return [call("dot", [n("cx"), n("cy"), n("r")])];
    if (at["stroke-dasharray"]) return [call("dashes", [n("cx"), n("cy"), n("r"), ...at["stroke-dasharray"]!.split(" ").map(Number)])];
    return [call("arc", [n("cx"), n("cy"), n("r"), 0, TURN])];
  });
}

const names = Object.keys(ICONS);
const pascal = (name: string) => name.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join("");
await Bun.write(
  `${import.meta.dir}/../seven/base/icon.blood`,
  `/// The icons, on a grid of 16. Made by tools/icons.ts. Don't edit it by hand.
namespace seven

@derive(Copy, Eq, Show)
pub enum Icon {
${names.map((name) => `    ${pascal(name)}`).join("\n")}
}

fn paint_icon(icon: Icon, p: Pen, mut c: ui.canvas.Ctx) {
    match icon {
${names.map((name) => `        .${pascal(name)} => {\n${drawing(ICONS[name]!).map((line) => `            ${line}`).join("\n")}\n        }`).join("\n")}
    }
}
`,
);
