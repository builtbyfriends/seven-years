/// <reference path="./files.d.ts" />
// The bots, drawn by Glim (https://github.com/builtbyfriends/glim). A build has them inside, and `bun` reads the files.
import type { BotHue } from "./design";
import blueAsleep from "../bots/blue-asleep.webp" with { type: "dataurl" };
import blueDone from "../bots/blue-done.webp" with { type: "dataurl" };
import blueIdle from "../bots/blue-idle.webp" with { type: "dataurl" };
import blueNeedsYou from "../bots/blue-needs-you.webp" with { type: "dataurl" };
import blueWorking from "../bots/blue-working.webp" with { type: "dataurl" };
import cyanAsleep from "../bots/cyan-asleep.webp" with { type: "dataurl" };
import cyanDone from "../bots/cyan-done.webp" with { type: "dataurl" };
import cyanIdle from "../bots/cyan-idle.webp" with { type: "dataurl" };
import cyanNeedsYou from "../bots/cyan-needs-you.webp" with { type: "dataurl" };
import cyanWorking from "../bots/cyan-working.webp" with { type: "dataurl" };
import greenAsleep from "../bots/green-asleep.webp" with { type: "dataurl" };
import greenDone from "../bots/green-done.webp" with { type: "dataurl" };
import greenIdle from "../bots/green-idle.webp" with { type: "dataurl" };
import greenNeedsYou from "../bots/green-needs-you.webp" with { type: "dataurl" };
import greenWorking from "../bots/green-working.webp" with { type: "dataurl" };
import orangeAsleep from "../bots/orange-asleep.webp" with { type: "dataurl" };
import orangeDone from "../bots/orange-done.webp" with { type: "dataurl" };
import orangeIdle from "../bots/orange-idle.webp" with { type: "dataurl" };
import orangeNeedsYou from "../bots/orange-needs-you.webp" with { type: "dataurl" };
import orangeWorking from "../bots/orange-working.webp" with { type: "dataurl" };
import purpleAsleep from "../bots/purple-asleep.webp" with { type: "dataurl" };
import purpleDone from "../bots/purple-done.webp" with { type: "dataurl" };
import purpleIdle from "../bots/purple-idle.webp" with { type: "dataurl" };
import purpleNeedsYou from "../bots/purple-needs-you.webp" with { type: "dataurl" };
import purpleWorking from "../bots/purple-working.webp" with { type: "dataurl" };
import redAsleep from "../bots/red-asleep.webp" with { type: "dataurl" };
import redDone from "../bots/red-done.webp" with { type: "dataurl" };
import redIdle from "../bots/red-idle.webp" with { type: "dataurl" };
import redNeedsYou from "../bots/red-needs-you.webp" with { type: "dataurl" };
import redWorking from "../bots/red-working.webp" with { type: "dataurl" };
import yellowAsleep from "../bots/yellow-asleep.webp" with { type: "dataurl" };
import yellowDone from "../bots/yellow-done.webp" with { type: "dataurl" };
import yellowIdle from "../bots/yellow-idle.webp" with { type: "dataurl" };
import yellowNeedsYou from "../bots/yellow-needs-you.webp" with { type: "dataurl" };
import yellowWorking from "../bots/yellow-working.webp" with { type: "dataurl" };

/** What a bot does now. Use `idle` where it only says who it is. */
export type BotState = "idle" | "working" | "needs-you" | "done" | "asleep";

export const glim: Record<BotHue, Record<BotState, string>> = {
  blue: { idle: blueIdle, working: blueWorking, "needs-you": blueNeedsYou, done: blueDone, asleep: blueAsleep },
  purple: { idle: purpleIdle, working: purpleWorking, "needs-you": purpleNeedsYou, done: purpleDone, asleep: purpleAsleep },
  cyan: { idle: cyanIdle, working: cyanWorking, "needs-you": cyanNeedsYou, done: cyanDone, asleep: cyanAsleep },
  green: { idle: greenIdle, working: greenWorking, "needs-you": greenNeedsYou, done: greenDone, asleep: greenAsleep },
  yellow: { idle: yellowIdle, working: yellowWorking, "needs-you": yellowNeedsYou, done: yellowDone, asleep: yellowAsleep },
  orange: { idle: orangeIdle, working: orangeWorking, "needs-you": orangeNeedsYou, done: orangeDone, asleep: orangeAsleep },
  red: { idle: redIdle, working: redWorking, "needs-you": redNeedsYou, done: redDone, asleep: redAsleep },
};
