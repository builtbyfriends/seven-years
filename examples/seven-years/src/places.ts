// What each place in the sidebar is, and where a message goes that is written there.
import { CHANNELS, DEEP_LINK, DIRECT, flatThreads, INBOX, THREADS } from "./project-data";
import type { Section } from "./sidebar";

const ALL_THREADS = flatThreads(THREADS);
const isThread = (place: string) => ALL_THREADS.some(({ thread }) => thread.id === place);
export const personAt = (place: string) => DIRECT.find(({ name }) => name === place);
export const channelAt = (place: string) => CHANNELS.find((name) => name === place);

/** The page where a bot is made. It belongs to Bots. */
export const MAKE_A_BOT = "Make a bot";

/** What is left in the inbox, and the one that is open. */
export function inboxOf({ done, item }: { done: readonly string[]; item: string }) {
  const items = INBOX.filter(({ id }) => !done.includes(id));
  return { items, open: items.find(({ id }) => id === item) ?? items[0] };
}

/** Where a message goes that is written now. In the inbox that is the place that the open item is about. */
export function roomOf(s: { place: string; done: readonly string[]; item: string }): string {
  const place = s.place === "Inbox" ? (inboxOf(s).open?.place ?? "") : s.place;
  return isThread(place) || personAt(place) || channelAt(place) ? place : "Launch Pad";
}

export const sectionOf = (place: string): Section => (place === "Inbox" ? "inbox" : place === "Settings" ? "settings" : personAt(place) || place === "New message" ? "messages" : "server");

/** What the empty composer says. */
export function placeholderOf(room: string, isInInbox: boolean): string {
  const thread = ALL_THREADS.find(({ thread }) => thread.id === room)?.thread;
  if (thread) return isInInbox ? `Reply to ${thread.bot?.name ?? "Launch Pad"} in ${thread.id}` : `Message ${thread.bot?.name ?? "Launch Pad"}`;
  if (channelAt(room)) return `Message #${room}`;
  return personAt(room) ? `Message ${room}` : "Ask Launch Pad or start a thread";
}

interface Answers {
  /** The empty state that the person picked. */
  answer: string;
  /** The person approved the deep link fix. */
  isApproved: boolean;
}

/** Two threads wait for the person. After an answer, the bot has work to do again. */
export const isAnswered = ({ answer, isApproved }: Answers, id: string): boolean => (id === "LP-9" && answer !== "") || (id === DEEP_LINK.id && isApproved);
export const threadsNow = (answers: Answers) => THREADS.map((thread) => (isAnswered(answers, thread.id) ? { ...thread, status: "working" as const } : thread));
