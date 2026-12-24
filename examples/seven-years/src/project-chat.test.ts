import { test } from "doomed/test";

test("the screen has the server, the coordinator and the project's threads", (t) => {
  t.sees("Acme Studio");
  t.sees("Where are we on streaks? I want it out this week.");
  t.sees("LP-14 Merge the deep link fix into main");
  t.sees("LP-16 Weekly streak summary email");
  t.sees("Working, 3");
  t.disabled("Send");
});

test("Review opens the thread, also from the library", (t) => {
  t.press("Library", { in: "Project panel" });
  t.seesNo("LP-7 Import habits from a CSV");
  t.press("Review");
  t.sees("LP-7 Import habits from a CSV");
});

test("a bot's question is answered in the chat", (t) => {
  t.press("Pick");
  t.press("Checklist");
  t.press("Use C");
  t.sees("Pixel builds C, Checklist");
  t.sees("Needs you, 1");
});

test("a message that was sent shows, and the field is empty again", (t) => {
  t.type("Ask Launch Pad or start a thread", "Ship it Thursday");
  t.press("Send");
  t.sees("Ship it Thursday", "Messages");
  t.disabled("Send");
});

test("the call can be muted, deafened and left", (t) => {
  t.press("Mute");
  t.sees("Unmute");
  t.press("Deafen");
  t.sees("Undeafen");
  t.press("Leave call");
  t.seesNo("Standup", "In a call");
});
