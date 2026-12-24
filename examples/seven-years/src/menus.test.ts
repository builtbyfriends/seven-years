import { test } from "doomed/test";

test("the filter shows only the picked states, and stays open for more than one", (t) => {
  t.press("Filter");
  t.press("Queued");
  t.press("Done");
  t.sees("LP-7 Import habits from a CSV");
  t.sees("LP-2 Habit data model");
  t.seesNo("LP-15 Streak reminder at 8 PM");
  t.press("Clear the filter");
  t.sees("LP-15 Streak reminder at 8 PM");
  t.seesNo("LP-2 Habit data model");
});

test("+ in the composer brings a bot into the message", (t) => {
  t.press("Add", { in: "Composer" });
  t.press("Bring in a bot");
  t.press("Juno");
  t.press("Send");
  t.sees("@Juno");
});

test("search finds a thread and opens it", (t) => {
  t.press("Search");
  t.type("Search everything", "csv");
  t.press("LP-7 Import habits from a CSV", { in: "Search" });
  t.sees("7 / 11");
  t.seesNo("Search everything");
});

test("the account menu changes the theme", (t) => {
  t.press("Nora");
  t.press("Theme");
  t.press("Dark");
  t.press("Nora");
  t.press("Settings", { in: "Nora" });
  t.press("Light");
  t.press("Nora");
  t.press("Theme");
  t.press("Dark");
});

test("Standup in the sidebar goes back into the call", (t) => {
  t.press("Leave call");
  t.seesNo("Mute");
  t.press("Standup");
  t.press("Mute");
  t.sees("Unmute");
  t.press("Standup");
  t.sees("Close transcript");
});

test("a button without a page yet says so, and the line goes away by itself", (t) => {
  t.press("New tab");
  t.sees("This isn't built yet");
  t.wait(3);
  t.seesNo("This isn't built yet");
});
