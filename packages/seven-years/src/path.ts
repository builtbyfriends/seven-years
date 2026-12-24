// Turns the path of an SVG icon into points, because Doomed draws lines and not curves.

const LENGTHS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
/** Enough for an icon of 20 pixels at 2x. */
const STEPS = 8;

/** The lines of a path, each as x, y, x, y. Knows every command except T. */
export function linesOf(path: string): number[][] {
  const tokens = path.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi) ?? [];
  const lines: number[][] = [];
  let [x, y, controlX, controlY, at, command] = [0, 0, 0, 0, 0, ""];
  const go = (toX: number, toY: number) => {
    [x, y] = [toX, toY];
    lines.at(-1)!.push(x, y);
  };
  while (at < tokens.length) {
    if (/[a-z]/i.test(tokens[at]!)) command = tokens[at++]!;
    const kind = command.toUpperCase();
    const count = LENGTHS[kind];
    if (count === undefined) throw new Error(`An icon can't have "${command}" in its path`);
    const values = tokens.slice(at, at + count).map(Number);
    if (values.length < count || values.some(Number.isNaN)) throw new Error(`The path "${path}" ends too soon`);
    at += count;
    const [dx, dy] = command === kind ? [0, 0] : [x, y];
    const isCurve = kind === "C" || kind === "S";
    if (kind === "M") {
      lines.push([]);
      go(values[0]! + dx, values[1]! + dy);
      // More points after the first one are lines.
      command = command === "M" ? "L" : "l";
    } else if (kind === "L") go(values[0]! + dx, values[1]! + dy);
    else if (kind === "H") go(values[0]! + dx, y);
    else if (kind === "V") go(x, values[0]! + dy);
    else if (kind === "Z") {
      const [startX, startY] = lines.at(-1)! as [number, number];
      go(startX, startY);
    } else if (kind === "A") {
      const [radiusX, , , large, sweep, toX, toY] = values as [number, number, number, number, number, number, number];
      for (const point of arc(x, y, radiusX, large === 1, sweep === 1, toX + dx, toY + dy)) go(...point);
    } else if (kind === "Q") {
      const [bendX, bendY, toX, toY] = values.map((value, index) => value + (index % 2 ? dy : dx)) as [number, number, number, number];
      const [fromX, fromY] = [x, y];
      for (let step = 1; step <= STEPS; step++) {
        const t = step / STEPS;
        const [a, b, c] = [(1 - t) ** 2, 2 * (1 - t) * t, t ** 2];
        go(a * fromX + b * bendX + c * toX, a * fromY + b * bendY + c * toY);
      }
    } else {
      const points = values.map((value, index) => value + (index % 2 ? dy : dx));
      const [ax, ay] = kind === "S" ? [2 * x - controlX, 2 * y - controlY] : (points.splice(0, 2) as [number, number]);
      const [bx, by, toX, toY] = points as [number, number, number, number];
      const [fromX, fromY] = [x, y];
      for (let step = 1; step <= STEPS; step++) {
        const t = step / STEPS;
        const [a, b, c, d] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
        go(a * fromX + b * ax + c * bx + d * toX, a * fromY + b * ay + c * by + d * toY);
      }
      [controlX, controlY] = [bx, by];
    }
    if (!isCurve) [controlX, controlY] = [x, y];
  }
  return lines;
}

/** The points after the first one of a part of a circle. A radius that is too small grows, as in SVG. */
function arc(x: number, y: number, radius: number, isLarge: boolean, isClockwise: boolean, toX: number, toY: number): [number, number][] {
  const [halfX, halfY] = [(toX - x) / 2, (toY - y) / 2];
  const half = Math.hypot(halfX, halfY);
  if (half === 0) return [];
  const own = Math.max(radius, half);
  const toCenter = (Math.sqrt(own ** 2 - half ** 2) / half) * (isLarge === isClockwise ? -1 : 1);
  const [centerX, centerY] = [x + halfX - halfY * toCenter, y + halfY + halfX * toCenter];
  const start = Math.atan2(y - centerY, x - centerX);
  let turn = Math.atan2(toY - centerY, toX - centerX) - start;
  if (isClockwise && turn < 0) turn += 2 * Math.PI;
  if (!isClockwise && turn > 0) turn -= 2 * Math.PI;
  const steps = Math.max(2, Math.ceil((Math.abs(turn) / Math.PI) * 2 * STEPS));
  return Array.from({ length: steps }, (_, step) => {
    const angle = start + (turn * (step + 1)) / steps;
    return [centerX + Math.cos(angle) * own, centerY + Math.sin(angle) * own];
  });
}

export const circle = (x: number, y: number, radius: number): string => `M${x - radius} ${y}a${radius} ${radius} 0 1 1 ${2 * radius} 0a${radius} ${radius} 0 1 1 ${-2 * radius} 0z`;

export const rect = (x: number, y: number, width: number, height: number, corner: number): string => {
  const [across, down, turn] = [width - 2 * corner, height - 2 * corner, `a${corner} ${corner} 0 0 1`];
  return `M${x + corner} ${y}h${across}${turn} ${corner} ${corner}v${down}${turn} ${-corner} ${corner}h${-across}${turn} ${-corner} ${-corner}v${-down}${turn} ${corner} ${-corner}z`;
};
