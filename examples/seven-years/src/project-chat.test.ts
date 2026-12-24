import { test } from "doomed/test";

test("the screen has the server, the coordinator and the project's threads", (t) => {
  t.sees("Acme Studio");
  t.sees("Where are we on streaks? I want it out this week.");
  t.sees("LP-14 Merge the deep link fix into main");
  t.sees("LP-16 Weekly streak summary email");
  t.sees("Working, 3");
  t.disabled("Send");
});

test("the library opens next to the chat", (t) => {
  t.press("Library", { in: "Project panel" });
  t.seesNo("LP-7 Import habits from a CSV");
  t.sees("Habit streaks spec");
  t.press("Docs, 3");
  t.seesNo("Habit streaks spec");
});

test("the board has a column for each state, and Done when asked", (t) => {
  t.press("Board");
  t.sees("LP-16 Weekly streak summary email", "Queued");
  t.sees("LP-14 Merge the deep link fix into main", "Needs you");
  t.seesNo("LP-2 Habit data model");
  t.press("Show Done, 3");
  t.sees("LP-2 Habit data model", "Done");
});

test("Review opens the thread, which can be approved, and Undo takes that back", (t) => {
  t.press("Review");
  t.sees("4 passed");
  t.press("Approve");
  t.sees("Approved. Lands in 2 min.");
  t.press("Undo");
  t.enabled("Approve");
  t.press("Back");
  t.sees("While you were away, 2h 14m");
});

test("a message stays in the thread where it was sent", (t) => {
  t.press("LP-7 Import habits from a CSV");
  t.sees("No messages yet.");
  t.type("Message Ledger", "Start with the header row");
  t.press("Send");
  t.sees("Start with the header row", "Messages");
  t.press("Next thread");
  t.seesNo("Start with the header row");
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

test("the inbox answers the bot's question, and what is done goes away", (t) => {
  t.press("Inbox, Needs you");
  t.sees("LP-14 Merge the deep link fix into main", "Messages");
  t.press("Pick an empty state");
  t.press("Use B");
  t.sees("You picked B, Waving robots. Pixel builds it now.");
  t.press("Mark done");
  t.seesNo("Pick an empty state");
  t.sees("Maya mentioned you in #design");
});

test("a reply in the inbox goes to the thread", (t) => {
  t.press("Inbox, Needs you");
  t.type("Reply to Scout in LP-14", "Does it work on a phone?");
  t.press("Send");
  t.press("Open the thread");
  t.sees("Does it work on a phone?", "Messages");
});

test("each channel and each person has their own messages", (t) => {
  t.press("general");
  t.type("Message #general", "Thanks, Sam");
  t.press("Send");
  t.sees("Thanks, Sam", "Messages");
  t.press("design");
  t.seesNo("Thanks, Sam");
  t.press("Direct messages");
  t.sees("maya@acme.studio");
  t.press("Sam");
  t.seesNo("Thanks, Sam");
  t.press("Hide profile");
  t.seesNo("sam@acme.studio");
});

test("the settings change the theme and the accent", (t) => {
  t.press("Settings");
  t.press("Dark");
  if (t.theme !== "dark") throw new Error(`The theme is ${t.theme}`);
  t.press("Shuffle");
  if (!t.palettes.me) throw new Error("The accent didn't change");
  t.press("Account");
  t.sees("This page isn’t built yet.");
});

test("the sidebar and the panel hide and come back", (t) => {
  t.press("Hide sidebar");
  t.seesNo("Acme Studio");
  t.press("Show sidebar");
  t.sees("Acme Studio");
  t.press("Hide panel");
  t.seesNo("LP-7 Import habits from a CSV");
  t.press("Library");
  t.sees("Habit streaks spec");
});
