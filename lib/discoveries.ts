import type { Era } from "./eras";

export interface Discovery {
  id: string;
  era: Era | "any";
  title: string;
  /** Shown once unlocked. */
  desc: string;
  /** Shown while locked. */
  hint: string;
  /** Secrets show "???" until found. */
  secret?: boolean;
  /** Bonus entries don't block the completion screen. */
  bonus?: boolean;
}

export const DISCOVERIES: readonly Discovery[] = [
  { id: "dialup", era: 1995, title: "Connected", desc: "You survived the dial-up handshake. Nobody could pick up the phone for the next ten minutes.", hint: "Open Dial-up Networking and connect to the internet." },
  { id: "guestbook", era: 1995, title: "Signed the Guestbook", desc: "Your name now lives forever on a page with a visitor counter.", hint: "Leave a message in the Cyber Guestbook." },
  { id: "notepad", era: 1995, title: "Saved a Note", desc: "Plain text: the original cloud-free storage.", hint: "Write something in Notepad and save it." },
  { id: "mines", era: 1995, title: "Retro Gamer", desc: "You cleared your first square. The workday was effectively over.", hint: "Play a round of Mine Sweeper." },
  { id: "minesweeper-win", era: 1995, title: "Bomb Disposal", desc: "Every mine flagged, every safe square cleared.", hint: "Win a game of Mine Sweeper.", bonus: true },
  { id: "hidden-site", era: 1995, title: "Off the Map", desc: "You found a website that was never listed in any directory.", hint: "Some pages are only reachable if you know where to look in the Retro Web Directory.", secret: true },
  { id: "xyzzy", era: 1995, title: "A Strange Message", desc: "Nothing happens. Except, of course, it does.", hint: "Old text adventures had a magic word. Try it in Notepad.", secret: true },
  { id: "dos", era: 1995, title: "Command Line", desc: "You opened a hidden application: the MS-DOS Prompt.", hint: "Start → Run… accepts more than just program names.", secret: true },

  { id: "video-watch", era: 2005, title: "Broadcast Yourself (Watching)", desc: "You pressed play on a 240p video and it only buffered twice.", hint: "Watch a video on ClipVault." },
  { id: "blog-publish", era: 2005, title: "Published Author", desc: "Your thoughts are now on the internet, with a mood and a song.", hint: "Publish a post on Static Dreams." },
  { id: "music-play", era: 2005, title: "It Really Whips", desc: "You pressed play on the music player.", hint: "Play a track in WaveAmp." },
  { id: "forum-reply", era: 2005, title: "Thread Participant", desc: "You replied. The moderators are watching.", hint: "Reply to a thread on BoardZone." },
  { id: "profile-edit", era: 2005, title: "Under Construction", desc: "Customised your profile. Glitter text optional.", hint: "Edit your MySpot profile and save it." },

  { id: "feed-like", era: 2015, title: "Double Tap", desc: "You liked something. A tiny heart appeared.", hint: "Like a post in Loop." },
  { id: "feed-post", era: 2015, title: "Posted", desc: "Your hot take is live.", hint: "Publish a post in Loop." },
  { id: "photo-comment", era: 2015, title: "Nice Pic!", desc: "You commented on a photo with extreme enthusiasm.", hint: "Comment on a photo in Lumen." },
  { id: "trend-open", era: 2015, title: "Trending", desc: "You followed a topic down the rabbit hole.", hint: "Open a trending topic in Pulse." },

  { id: "ai-chat", era: 2026, title: "Hello, Atlas", desc: "You asked the assistant a question and got an answer without ten blue links.", hint: "Ask Atlas something." },
  { id: "ai-secret", era: 2026, title: "The Answer", desc: "You asked the question. The answer is, famously, 42.", hint: "Ask Atlas the answer to life, the universe and everything.", secret: true },
  { id: "bookmark", era: 2026, title: "Bookmarked", desc: "A page worth keeping.", hint: "Bookmark a page in Orbit." },
  { id: "stream-play", era: 2026, title: "Now Streaming", desc: "You pressed play on something. Instantly. No buffering.", hint: "Play a title in Reel." },

  { id: "time-traveler", era: "any", title: "Time Traveler", desc: "You have been to every era of the internet.", hint: "Visit all four years: 1995, 2005, 2015 and 2026." },
  { id: "konami", era: "any", title: "Cheat Code", desc: "↑ ↑ ↓ ↓ ← → ← → B A. Some things never change.", hint: "There is a famous cheat code. The desktop knows it.", secret: true, bonus: true },
];

const IDS = new Set(DISCOVERIES.map((d) => d.id));
export const isDiscoveryId = (id: string): boolean => IDS.has(id);
export const getDiscovery = (id: string): Discovery | undefined => DISCOVERIES.find((d) => d.id === id);

export type Unlocked = Record<string, number>;
const required = DISCOVERIES.filter((d) => !d.bonus);

export function progress(unlocked: Unlocked): { done: number; total: number; pct: number; all: number; allDone: number } {
  const done = required.filter((d) => unlocked[d.id]).length;
  const allDone = DISCOVERIES.filter((d) => unlocked[d.id]).length;
  return { done, total: required.length, pct: Math.round((done / required.length) * 100), all: DISCOVERIES.length, allDone };
}
export const isComplete = (unlocked: Unlocked): boolean => required.every((d) => unlocked[d.id]);
export const eraProgress = (unlocked: Unlocked, era: Era) => {
  const list = DISCOVERIES.filter((d) => d.era === era && !d.bonus);
  return { done: list.filter((d) => unlocked[d.id]).length, total: list.length };
};
