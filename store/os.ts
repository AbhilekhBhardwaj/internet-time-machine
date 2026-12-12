import { create } from "zustand";
import { ERAS, ERA_META, MOBILE_BREAKPOINT, isEra, type Era } from "@/lib/eras";
import { appsForEra, archiveIdFor, getApp } from "@/lib/apps";
import { getDiscovery, isComplete, isDiscoveryId, type Unlocked } from "@/lib/discoveries";
import { KEY, clearAll, loadJSON, saveJSON } from "@/lib/storage";
import * as W from "@/lib/windows";

export type Phase = "intro" | "boot" | "desktop";
export interface Toast { id: number; discoveryId: string }
export interface Transition { from: Era; to: Era; committed: boolean }

interface Progress { v: 1; era: Era; visited: Era[]; unlocked: Unlocked; online: boolean; completionSeen: boolean }

const isProgress = (v: unknown): v is Progress => {
  if (!v || typeof v !== "object") return false;
  const p = v as Record<string, unknown>;
  return p.v === 1 && isEra(p.era) && Array.isArray(p.visited) && !!p.unlocked && typeof p.unlocked === "object";
};

export function loadProgress(): Progress {
  const base: Progress = { v: 1, era: 1995, visited: [], unlocked: {}, online: false, completionSeen: false };
  const p = loadJSON<Progress | null>(KEY("progress"), null, (v): v is Progress | null => v === null || isProgress(v));
  if (!p) return base;
  const unlocked: Unlocked = {};
  for (const [k, t] of Object.entries(p.unlocked)) if (isDiscoveryId(k) && typeof t === "number") unlocked[k] = t;
  return { v: 1, era: p.era, visited: p.visited.filter(isEra), unlocked, online: p.online === true, completionSeen: p.completionSeen === true };
}

export interface OsState {
  phase: Phase;
  era: Era;
  /** Era selected on the intro timeline. */
  startEra: Era;
  hasProgress: boolean;
  visited: Era[];
  unlocked: Unlocked;
  online: boolean;
  sound: boolean;
  wins: W.WinSet;
  viewport: W.Viewport;
  isMobile: boolean;
  toasts: Toast[];
  toastSeq: number;
  startOpen: boolean;
  timeTravelOpen: boolean;
  transition: Transition | null;
  showCompletion: boolean;
  completionSeen: boolean;

  setStartEra: (e: Era) => void;
  beginBoot: () => void;
  finishBoot: () => void;
  skipIntro: () => void;
  travel: (to: Era) => boolean;
  commitTravel: () => void;
  endTransition: () => void;
  setViewport: (w: number, h: number) => void;
  openApp: (id: string) => void;
  closeApp: (id: string) => void;
  minimizeApp: (id: string) => void;
  focusApp: (id: string) => void;
  toggleMax: (id: string) => void;
  moveApp: (id: string, x: number, y: number) => void;
  goHome: () => void;
  unlock: (id: string) => boolean;
  dismissToast: (id: number) => void;
  setSound: (on: boolean) => void;
  setOnline: (on: boolean) => void;
  setStartOpen: (on: boolean) => void;
  setTimeTravelOpen: (on: boolean) => void;
  closeCompletion: () => void;
  openCompletion: () => void;
  resetProgress: () => void;
}

const viewportFor = (w: number, h: number, era: Era): W.Viewport => ({ w, h, reserved: w < MOBILE_BREAKPOINT ? 0 : ERA_META[era].taskbar });

export function createOsStore() {
  const saved = loadProgress();
  const hasProgress = Object.keys(saved.unlocked).length > 0 || saved.visited.length > 0;
  const sound = loadJSON<boolean>(KEY("sound"), false, (v): v is boolean => typeof v === "boolean");

  const store = create<OsState>()((set, get) => ({
    phase: "intro",
    era: saved.era,
    startEra: saved.era,
    hasProgress,
    visited: saved.visited,
    unlocked: saved.unlocked,
    online: saved.online,
    sound,
    wins: W.emptyWins(),
    viewport: viewportFor(1280, 800, saved.era),
    isMobile: false,
    toasts: [],
    toastSeq: 0,
    startOpen: false,
    timeTravelOpen: false,
    transition: null,
    showCompletion: false,
    completionSeen: saved.completionSeen,

    setStartEra: (e) => set({ startEra: e }),
    beginBoot: () => set({ phase: "boot" }),
    finishBoot: () => {
      const era = get().startEra;
      set({ phase: "desktop", era, viewport: viewportFor(get().viewport.w, get().viewport.h, era), startOpen: false });
      markVisited(era);
    },
    skipIntro: () => get().finishBoot(),

    travel: (to) => {
      const s = get();
      if (s.transition || to === s.era) return false;
      set({ transition: { from: s.era, to, committed: false }, startOpen: false, timeTravelOpen: false });
      return true;
    },
    commitTravel: () => {
      const t = get().transition;
      if (!t || t.committed) return;
      set({ era: t.to, transition: { ...t, committed: true }, viewport: viewportFor(get().viewport.w, get().viewport.h, t.to) });
      markVisited(t.to);
    },
    endTransition: () => {
      if (get().transition && !get().transition!.committed) get().commitTravel();
      set({ transition: null });
    },

    setViewport: (w, h) => {
      const s = get();
      const vp = viewportFor(w, h, s.era);
      set({ viewport: vp, isMobile: w < MOBILE_BREAKPOINT, wins: W.reclampAll(s.wins, vp) });
    },
    openApp: (id) => {
      const app = getApp(id);
      if (!app) return;
      const s = get();
      set({ wins: W.openWindow(s.wins, app, s.viewport), startOpen: false });
      if (id === "dos") get().unlock("dos");
    },
    closeApp: (id) => set({ wins: W.closeWindow(get().wins, id) }),
    minimizeApp: (id) => set({ wins: W.minimizeWindow(get().wins, id) }),
    focusApp: (id) => set({ wins: W.focusWindow(get().wins, id), startOpen: false }),
    toggleMax: (id) => set({ wins: W.toggleMaximize(get().wins, id, get().viewport) }),
    moveApp: (id, x, y) => set({ wins: W.moveWindow(get().wins, id, x, y, get().viewport) }),
    goHome: () => set({ wins: W.goHome(get().wins, get().era), startOpen: false }),

    unlock: (id) => {
      const s = get();
      if (!isDiscoveryId(id) || s.unlocked[id]) return false;
      const unlocked = { ...s.unlocked, [id]: Date.now() };
      const seq = s.toastSeq + 1;
      const complete = isComplete(unlocked) && !s.completionSeen;
      set({ unlocked, toasts: [...s.toasts, { id: seq, discoveryId: id }].slice(-3), toastSeq: seq, showCompletion: complete || s.showCompletion, completionSeen: s.completionSeen || complete });
      return true;
    },
    dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    setSound: (on) => set({ sound: on }),
    setOnline: (on) => set({ online: on }),
    setStartOpen: (on) => set({ startOpen: on }),
    setTimeTravelOpen: (on) => set({ timeTravelOpen: on }),
    closeCompletion: () => set({ showCompletion: false }),
    openCompletion: () => set({ showCompletion: true }),
    resetProgress: () => {
      clearAll();
      set({ unlocked: {}, visited: [get().era], online: false, completionSeen: false, showCompletion: false, toasts: [], hasProgress: false });
      markVisited(get().era);
    },
  }));

  function markVisited(era: Era) {
    const s = store.getState();
    if (!s.visited.includes(era)) {
      const visited = [...s.visited, era];
      store.setState({ visited });
    }
    if (ERAS.every((e) => store.getState().visited.includes(e))) store.getState().unlock("time-traveler");
  }

  store.subscribe((s, prev) => {
    if (s.era !== prev.era || s.visited !== prev.visited || s.unlocked !== prev.unlocked || s.online !== prev.online || s.completionSeen !== prev.completionSeen) {
      saveJSON(KEY("progress"), { v: 1, era: s.era, visited: s.visited, unlocked: s.unlocked, online: s.online, completionSeen: s.completionSeen } satisfies Progress);
    }
    if (s.sound !== prev.sound) saveJSON(KEY("sound"), s.sound);
  });

  return store;
}

export const useOs = createOsStore();
export { appsForEra, archiveIdFor, getDiscovery };
