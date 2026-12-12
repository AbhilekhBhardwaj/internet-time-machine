import { beforeEach, describe, expect, it } from "vitest";
import { DISCOVERIES, isComplete, progress } from "@/lib/discoveries";
import { ERAS } from "@/lib/eras";
import { __resetStorageCache, KEY } from "@/lib/storage";
import { createOsStore } from "@/store/os";

/** A tiny in-memory localStorage. */
function installStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const ls = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() { return data.size; },
    clear: () => data.clear(),
  };
  Object.defineProperty(ls, "__data", { value: data });
  // `Object.keys(localStorage)` is used by clearAll, so expose the keys too.
  const proxy = new Proxy(ls, { ownKeys: () => [...data.keys()], getOwnPropertyDescriptor: (_t, k) => (data.has(String(k)) ? { enumerable: true, configurable: true, value: data.get(String(k)) } : undefined) });
  (globalThis as unknown as { localStorage: unknown }).localStorage = proxy;
  __resetStorageCache();
  return data;
}
function removeStorage() {
  delete (globalThis as unknown as { localStorage?: unknown }).localStorage;
  __resetStorageCache();
}

beforeEach(() => installStorage());

const enter = (s: ReturnType<typeof createOsStore>) => { s.getState().setViewport(1280, 800); s.getState().finishBoot(); };
const travelTo = (s: ReturnType<typeof createOsStore>, e: 1995 | 2005 | 2015 | 2026) => { s.getState().travel(e); s.getState().commitTravel(); s.getState().endTransition(); };

describe("intro and boot", () => {
  it("starts on the intro, sound off, era 1995", () => {
    const st = createOsStore().getState();
    expect(st.phase).toBe("intro");
    expect(st.sound).toBe(false);
    expect(st.era).toBe(1995);
  });
  it("boot leads to the desktop in the chosen era", () => {
    const s = createOsStore();
    s.getState().setStartEra(2015);
    s.getState().beginBoot();
    expect(s.getState().phase).toBe("boot");
    s.getState().finishBoot();
    expect(s.getState()).toMatchObject({ phase: "desktop", era: 2015 });
    expect(s.getState().visited).toContain(2015);
  });
  it("skip intro goes straight to the desktop", () => {
    const s = createOsStore();
    s.getState().skipIntro();
    expect(s.getState().phase).toBe("desktop");
  });
});

describe("era switching", () => {
  it("travel() starts a transition; the era changes only on commit", () => {
    const s = createOsStore();
    enter(s);
    expect(s.getState().travel(2005)).toBe(true);
    expect(s.getState().era).toBe(1995);
    expect(s.getState().transition).toMatchObject({ from: 1995, to: 2005, committed: false });
    s.getState().commitTravel();
    expect(s.getState().era).toBe(2005);
    s.getState().endTransition();
    expect(s.getState().transition).toBeNull();
  });
  it("ignores travelling to the current era or during a transition", () => {
    const s = createOsStore();
    enter(s);
    expect(s.getState().travel(1995)).toBe(false);
    s.getState().travel(2005);
    expect(s.getState().travel(2015)).toBe(false);
  });
  it("endTransition commits a pending travel so the user never gets stuck", () => {
    const s = createOsStore();
    enter(s);
    s.getState().travel(2026);
    s.getState().endTransition();
    expect(s.getState().era).toBe(2026);
    expect(s.getState().transition).toBeNull();
  });
  it("can travel freely between all four eras in any order", () => {
    const s = createOsStore();
    enter(s);
    for (const e of [2026, 1995, 2015, 2005, 2026]) { travelTo(s, e as 2026); expect(s.getState().era).toBe(e); }
  });
  it("saved discoveries and windows survive era changes", () => {
    const s = createOsStore();
    enter(s);
    s.getState().unlock("dialup");
    s.getState().openApp("notepad");
    travelTo(s, 2015);
    expect(s.getState().unlocked.dialup).toBeTruthy();
    travelTo(s, 1995);
    expect(s.getState().wins.wins.some((w) => w.id === "notepad")).toBe(true);
  });
  it("reserves a different taskbar height per era", () => {
    const s = createOsStore();
    enter(s);
    const h95 = s.getState().viewport.reserved;
    travelTo(s, 2026);
    expect(s.getState().viewport.reserved).toBeGreaterThan(h95);
  });
});

describe("discovery unlocking", () => {
  it("unlocks once, records a timestamp and queues a toast", () => {
    const s = createOsStore();
    enter(s);
    expect(s.getState().unlock("guestbook")).toBe(true);
    expect(s.getState().unlocked.guestbook).toBeGreaterThan(0);
    expect(s.getState().toasts.map((t) => t.discoveryId)).toEqual(["guestbook"]);
    expect(s.getState().unlock("guestbook")).toBe(false);
    expect(s.getState().toasts).toHaveLength(1);
  });
  it("ignores unknown ids", () => {
    const s = createOsStore();
    expect(s.getState().unlock("not-a-thing")).toBe(false);
    expect(Object.keys(s.getState().unlocked)).toHaveLength(0);
  });
  it("visiting all four eras unlocks Time Traveler (no randomness)", () => {
    const s = createOsStore();
    enter(s);
    expect(s.getState().unlocked["time-traveler"]).toBeUndefined();
    for (const e of [2005, 2015, 2026] as const) travelTo(s, e);
    expect(s.getState().unlocked["time-traveler"]).toBeTruthy();
  });
  it("opening the hidden DOS app unlocks its discovery", () => {
    const s = createOsStore();
    enter(s);
    s.getState().openApp("dos");
    expect(s.getState().unlocked.dos).toBeTruthy();
  });
  it("dismissing a toast removes it", () => {
    const s = createOsStore();
    s.getState().unlock("dialup");
    s.getState().dismissToast(s.getState().toasts[0].id);
    expect(s.getState().toasts).toHaveLength(0);
  });
  it("keeps at most three toasts on screen", () => {
    const s = createOsStore();
    ["dialup", "guestbook", "notepad", "mines", "xyzzy"].forEach((d) => s.getState().unlock(d));
    expect(s.getState().toasts.length).toBeLessThanOrEqual(3);
  });
});

describe("achievement completion", () => {
  const required = DISCOVERIES.filter((d) => !d.bonus);
  it("is not complete until every non-bonus discovery is unlocked", () => {
    const s = createOsStore();
    required.slice(0, -1).forEach((d) => s.getState().unlock(d.id));
    expect(isComplete(s.getState().unlocked)).toBe(false);
    expect(s.getState().showCompletion).toBe(false);
  });
  it("shows the completion screen exactly once when the last one unlocks", () => {
    const s = createOsStore();
    required.forEach((d) => s.getState().unlock(d.id));
    expect(isComplete(s.getState().unlocked)).toBe(true);
    expect(s.getState().showCompletion).toBe(true);
    s.getState().closeCompletion();
    s.getState().unlock("minesweeper-win");
    s.getState().unlock("konami");
    expect(s.getState().showCompletion).toBe(false);
  });
  it("bonus discoveries do not count toward completion", () => {
    const p = progress({ "minesweeper-win": 1, konami: 1 });
    expect(p.done).toBe(0);
    expect(p.allDone).toBe(2);
  });
  it("progress percentages are consistent", () => {
    const s = createOsStore();
    expect(progress(s.getState().unlocked).pct).toBe(0);
    required.forEach((d) => s.getState().unlock(d.id));
    expect(progress(s.getState().unlocked)).toMatchObject({ pct: 100, done: required.length, total: required.length });
  });
  it("every discovery has an era, a hint and a description", () => {
    for (const d of DISCOVERIES) { expect(d.hint.length).toBeGreaterThan(5); expect(d.desc.length).toBeGreaterThan(5); }
    expect(new Set(DISCOVERIES.map((d) => d.id)).size).toBe(DISCOVERIES.length);
    for (const e of ERAS) expect(DISCOVERIES.some((d) => d.era === e)).toBe(true);
  });
  it("reset erases discoveries and the saved record", () => {
    const s = createOsStore();
    enter(s);
    s.getState().unlock("dialup");
    s.getState().resetProgress();
    expect(Object.keys(s.getState().unlocked)).toHaveLength(0);
    expect(s.getState().showCompletion).toBe(false);
  });
});

describe("localStorage persistence", () => {
  it("restores era, visited eras, discoveries and online state in a new store", () => {
    const a = createOsStore();
    enter(a);
    a.getState().unlock("guestbook");
    a.getState().setOnline(true);
    travelTo(a, 2015);
    const b = createOsStore().getState();
    expect(b.era).toBe(2015);
    expect(b.visited).toEqual(expect.arrayContaining([1995, 2015]));
    expect(b.unlocked.guestbook).toBeTruthy();
    expect(b.online).toBe(true);
    expect(b.hasProgress).toBe(true);
  });
  it("remembers the sound preference (default off)", () => {
    const a = createOsStore();
    expect(a.getState().sound).toBe(false);
    a.getState().setSound(true);
    expect(createOsStore().getState().sound).toBe(true);
  });
  it("survives corrupted JSON", () => {
    installStorage({ [KEY("progress")]: "{{{not json", [KEY("sound")]: "nope" });
    const st = createOsStore().getState();
    expect(st.era).toBe(1995);
    expect(st.sound).toBe(false);
    expect(Object.keys(st.unlocked)).toHaveLength(0);
  });
  it("rejects a well-formed but invalid record and drops unknown discovery ids", () => {
    installStorage({ [KEY("progress")]: JSON.stringify({ v: 1, era: 1999, visited: [], unlocked: {} }) });
    expect(createOsStore().getState().era).toBe(1995);
    installStorage({ [KEY("progress")]: JSON.stringify({ v: 1, era: 2005, visited: [2005, 3000], unlocked: { dialup: 5, bogus: 7, notepad: "x" }, online: true }) });
    const st = createOsStore().getState();
    expect(st.era).toBe(2005);
    expect(st.visited).toEqual([2005]);
    expect(Object.keys(st.unlocked)).toEqual(["dialup"]);
  });
  it("still works when localStorage is unavailable", () => {
    removeStorage();
    const s = createOsStore();
    enter(s);
    expect(() => s.getState().unlock("dialup")).not.toThrow();
    expect(s.getState().unlocked.dialup).toBeTruthy();
  });
  it("still works when localStorage throws on write (quota / private mode)", () => {
    installStorage();
    (globalThis as unknown as { localStorage: Storage }).localStorage.setItem = () => { throw new Error("QuotaExceededError"); };
    __resetStorageCache();
    const s = createOsStore();
    expect(() => s.getState().unlock("dialup")).not.toThrow();
  });
});

describe("mobile navigation", () => {
  it("flags mobile below the breakpoint and desktop above it", () => {
    const s = createOsStore();
    s.getState().setViewport(390, 800);
    expect(s.getState().isMobile).toBe(true);
    expect(s.getState().viewport.reserved).toBe(0);
    s.getState().setViewport(1024, 768);
    expect(s.getState().isMobile).toBe(false);
    s.getState().setViewport(820, 1180);
    expect(s.getState().isMobile).toBe(false);
  });
  it("home / open / switch behave like a phone", () => {
    const s = createOsStore();
    enter(s);
    s.getState().setViewport(390, 800);
    s.getState().openApp("notepad");
    s.getState().openApp("mines");
    const top = () => [...s.getState().wins.wins].filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id;
    expect(top()).toBe("mines");
    s.getState().goHome();
    expect(top()).toBeUndefined();
    s.getState().focusApp("notepad");
    expect(top()).toBe("notepad");
    s.getState().closeApp("notepad");
    expect(s.getState().wins.wins.map((w) => w.id)).toEqual(["mines"]);
  });
  it("era switching stays available on mobile", () => {
    const s = createOsStore();
    s.getState().setViewport(390, 800);
    enter(s);
    s.getState().setViewport(390, 800);
    travelTo(s, 2026);
    expect(s.getState().era).toBe(2026);
    expect(s.getState().isMobile).toBe(true);
  });
});

describe("application state", () => {
  it("start menu and time-travel panel toggle independently", () => {
    const s = createOsStore();
    s.getState().setStartOpen(true);
    s.getState().setTimeTravelOpen(true);
    expect(s.getState()).toMatchObject({ startOpen: true, timeTravelOpen: true });
    s.getState().travel(2005);
    expect(s.getState()).toMatchObject({ startOpen: false, timeTravelOpen: false });
  });
  it("opening an app closes the start menu", () => {
    const s = createOsStore();
    enter(s);
    s.getState().setStartOpen(true);
    s.getState().openApp("notepad");
    expect(s.getState().startOpen).toBe(false);
  });
  it("opening an unknown app does nothing", () => {
    const s = createOsStore();
    s.getState().openApp("nope");
    expect(s.getState().wins.wins).toHaveLength(0);
  });
});
