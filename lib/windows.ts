import type { Era } from "./eras";

export interface Rect { x: number; y: number; w: number; h: number }
export interface WinState extends Rect {
  id: string;
  era: Era;
  z: number;
  minimized: boolean;
  maximized: boolean;
  restore?: Rect;
}
export interface WinSet { wins: WinState[]; zTop: number }
/** `reserved` = px at the bottom taken by the taskbar/dock. */
export interface Viewport { w: number; h: number; reserved: number }

export const emptyWins = (): WinSet => ({ wins: [], zTop: 1 });
const MIN_VISIBLE_X = 96;
const TITLE_H = 32;

/** Keeps a rectangle reachable: its title bar can never leave the usable area. */
export function clampRect(r: Rect, vp: Viewport): Rect {
  const usableH = Math.max(120, vp.h - vp.reserved);
  const w = Math.max(220, Math.min(r.w, vp.w));
  const h = Math.max(140, Math.min(r.h, usableH));
  const x = Math.min(Math.max(r.x, MIN_VISIBLE_X - w), Math.max(0, vp.w - MIN_VISIBLE_X));
  const y = Math.min(Math.max(r.y, 0), Math.max(0, usableH - TITLE_H));
  return { x, y, w, h };
}

export function openWindow(set: WinSet, app: { id: string; era: Era; w: number; h: number }, vp: Viewport): WinSet {
  const existing = set.wins.find((w) => w.id === app.id);
  if (existing) return focusWindow(set, app.id);
  const n = set.wins.filter((w) => w.era === app.era).length;
  const usableH = vp.h - vp.reserved;
  const w = Math.min(app.w, vp.w - 16);
  const h = Math.min(app.h, usableH - 16);
  const x = Math.max(8, Math.min(Math.round((vp.w - w) / 2) + (n % 6) * 28 - 56, vp.w - w - 8));
  const y = Math.max(8, Math.min(Math.round((usableH - h) / 3) + (n % 6) * 26, usableH - h - 8));
  const z = set.zTop + 1;
  return { zTop: z, wins: [...set.wins, { id: app.id, era: app.era, x, y, w, h, z, minimized: false, maximized: false }] };
}

export const closeWindow = (set: WinSet, id: string): WinSet => ({ ...set, wins: set.wins.filter((w) => w.id !== id) });

export function focusWindow(set: WinSet, id: string): WinSet {
  const w = set.wins.find((x) => x.id === id);
  if (!w) return set;
  const z = set.zTop + 1;
  return { zTop: z, wins: set.wins.map((x) => (x.id === id ? { ...x, z, minimized: false } : x)) };
}

export const minimizeWindow = (set: WinSet, id: string): WinSet => ({ ...set, wins: set.wins.map((w) => (w.id === id ? { ...w, minimized: true } : w)) });

export function toggleMaximize(set: WinSet, id: string, vp: Viewport): WinSet {
  const next = focusWindow(set, id);
  return {
    ...next,
    wins: next.wins.map((w) => {
      if (w.id !== id) return w;
      if (w.maximized) return { ...w, ...(w.restore ?? clampRect(w, vp)), maximized: false, restore: undefined };
      return { ...w, maximized: true, restore: { x: w.x, y: w.y, w: w.w, h: w.h } };
    }),
  };
}

export function moveWindow(set: WinSet, id: string, x: number, y: number, vp: Viewport): WinSet {
  return { ...set, wins: set.wins.map((w) => (w.id === id && !w.maximized ? { ...w, ...clampRect({ x, y, w: w.w, h: w.h }, vp) } : w)) };
}

/** Re-clamps every window, e.g. after the browser is resized. */
export const reclampAll = (set: WinSet, vp: Viewport): WinSet => ({
  ...set,
  wins: set.wins.map((w) => (w.maximized ? w : { ...w, ...clampRect(w, vp) })),
});

/** The window with the highest z that is not minimized (in the given era). */
export function activeWindow(set: WinSet, era: Era): WinState | undefined {
  return set.wins.filter((w) => w.era === era && !w.minimized).sort((a, b) => b.z - a.z)[0];
}

/**
 * Desktop: every non-minimized window of this era.
 * Mobile: apps are full-screen, so only the frontmost one is visible.
 */
export function visibleWindows(set: WinSet, era: Era, isMobile: boolean): WinState[] {
  if (isMobile) {
    const a = activeWindow(set, era);
    return a ? [a] : [];
  }
  return set.wins.filter((w) => w.era === era && !w.minimized).sort((a, b) => a.z - b.z);
}

/** Mobile "back to home": minimizes everything so the launcher shows. */
export const goHome = (set: WinSet, era: Era): WinSet => ({ ...set, wins: set.wins.map((w) => (w.era === era ? { ...w, minimized: true } : w)) });
