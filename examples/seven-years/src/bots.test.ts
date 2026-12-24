import { test } from "doomed/test";

test("a new bot is made, opens, and is in the list", (t) => {
  t.press("Bots");
  t.press("Make a bot");
  t.type("Name", "scout");
  t.disabled("Make bot");
  t.sees("Another bot has this name");
  t.type("Name", "Patch");
  t.type("Say what to change", "Skip errors that have a thread");
  t.press("Send");
  t.sees("Done. I added that to what Patch does.");
  t.press("Make bot");
  t.sees("Patch is new");
  t.press("Audit");
  t.sees("Patch hasn't done anything here yet.");
});

test("search finds a bot by what it does", (t) => {
  t.press("Bots");
  t.type("Search bots", "merge");
  t.sees("Conflict Mediator");
  t.seesNo("Atlas sorts");
  t.type("Search bots", "zzz");
  t.sees("No bot matches");
});

test("usage is the same in the chart and in the table", (t) => {
  t.press("Bots");
  t.sees("Spend, $18.40");
  t.press("Table");
  t.sees("$15.10");
  t.press("Tokens, 6.2M");
  t.sees("6.20M");
});

test("a schedule that is turned off goes to Paused and can run by hand", (t) => {
  t.press("Schedules");
  t.sees("Mon, Dec 14 at 9:00 AM");
  t.press("Monday plan is on");
  t.sees("Not while it's paused");
  t.sees("Paused, 2");
  t.press("Send now");
  t.sees("Just now");
  t.press("On", { in: "Show" });
  t.seesNo("Nora posts the Monday plan");
});
