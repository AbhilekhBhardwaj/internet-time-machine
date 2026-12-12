import { describe, expect, it } from "vitest";
import { APPS, appsForEra, getApp } from "@/lib/apps";
import {
  activeWindow, clampRect, closeWindow, emptyWins, focusWindow, goHome, minimizeWindow, moveWindow,
  openWindow, reclampAll, toggleMaximize, visibleWindows, type Viewport,
} from "@/lib/windows";

const vp: Viewport = { w: 1280, h: 800, reserved: 30 };
const app = (id: string) => getApp(id)!;

describe("window management", () => {
  it("opens a window and gives it focus", () => {
    const s = openWindow(emptyWins(), app("notepad"), vp);
    expect(s.wins).toHaveLength(1);
    expect(s.wins[0]).toMatchObject({ id: "notepad", era: 1995, minimized: false, maximized: false });
    expect(activeWindow(s, 1995)?.id).toBe("notepad");
  });

  it("opening an already-open app focuses it instead of duplicating it", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = openWindow(s, app("mines"), vp);
    s = openWindow(s, app("notepad"), vp);
    expect(s.wins).toHaveLength(2);
    expect(activeWindow(s, 1995)?.id).toBe("notepad");
  });

  it("opening a minimized app restores it", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = minimizeWindow(s, "notepad");
    expect(visibleWindows(s, 1995, false)).toHaveLength(0);
    s = openWindow(s, app("notepad"), vp);
    expect(s.wins[0].minimized).toBe(false);
  });

  it("bring-to-front raises z-order", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = openWindow(s, app("mines"), vp);
    expect(activeWindow(s, 1995)?.id).toBe("mines");
    s = focusWindow(s, "notepad");
    expect(activeWindow(s, 1995)?.id).toBe("notepad");
    const z = Object.fromEntries(s.wins.map((w) => [w.id, w.z]));
    expect(z.notepad).toBeGreaterThan(z.mines);
  });

  it("closes a window and the next-highest becomes active", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = openWindow(s, app("mines"), vp);
    s = closeWindow(s, "mines");
    expect(s.wins.map((w) => w.id)).toEqual(["notepad"]);
    expect(activeWindow(s, 1995)?.id).toBe("notepad");
  });

  it("minimize hides, focus restores", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = minimizeWindow(s, "notepad");
    expect(activeWindow(s, 1995)).toBeUndefined();
    s = focusWindow(s, "notepad");
    expect(activeWindow(s, 1995)?.id).toBe("notepad");
  });

  it("maximize stores the old rect and restore brings it back", () => {
    let s = openWindow(emptyWins(), app("browser95"), vp);
    const before = { x: s.wins[0].x, y: s.wins[0].y, w: s.wins[0].w, h: s.wins[0].h };
    s = toggleMaximize(s, "browser95", vp);
    expect(s.wins[0].maximized).toBe(true);
    s = toggleMaximize(s, "browser95", vp);
    expect(s.wins[0]).toMatchObject({ maximized: false, ...before });
  });

  it("a maximized window ignores drag moves", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = toggleMaximize(s, "notepad", vp);
    const moved = moveWindow(s, "notepad", 500, 400, vp);
    expect(moved.wins[0].x).toBe(s.wins[0].x);
  });

  it("windows stay in separate eras", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = openWindow(s, app("feed15"), vp);
    expect(visibleWindows(s, 1995, false).map((w) => w.id)).toEqual(["notepad"]);
    expect(visibleWindows(s, 2015, false).map((w) => w.id)).toEqual(["feed15"]);
  });
});

describe("keeping windows reachable", () => {
  it("clamps a window dragged far off-screen so its title bar stays visible", () => {
    const r = clampRect({ x: -5000, y: -5000, w: 400, h: 300 }, vp);
    expect(r.x + r.w).toBeGreaterThanOrEqual(90);
    expect(r.y).toBe(0);
    const r2 = clampRect({ x: 9000, y: 9000, w: 400, h: 300 }, vp);
    expect(r2.x).toBeLessThanOrEqual(vp.w - 90);
    expect(r2.y).toBeLessThanOrEqual(vp.h - vp.reserved - 30);
  });

  it("never lets a drag push a window out of reach", () => {
    let s = openWindow(emptyWins(), app("notepad"), vp);
    s = moveWindow(s, "notepad", 99999, 99999, vp);
    expect(s.wins[0].x).toBeLessThan(vp.w);
    expect(s.wins[0].y).toBeLessThan(vp.h);
  });

  it("opens windows no larger than a small viewport", () => {
    const small: Viewport = { w: 600, h: 500, reserved: 30 };
    const s = openWindow(emptyWins(), app("videos05"), small);
    expect(s.wins[0].w).toBeLessThanOrEqual(small.w);
    expect(s.wins[0].h).toBeLessThanOrEqual(small.h - small.reserved);
  });

  it("re-clamps every window after the viewport shrinks", () => {
    let s = openWindow(emptyWins(), app("browser95"), vp);
    s = moveWindow(s, "browser95", 1000, 600, vp);
    const small: Viewport = { w: 700, h: 500, reserved: 30 };
    s = reclampAll(s, small);
    expect(s.wins[0].x).toBeLessThanOrEqual(small.w - 90);
    expect(s.wins[0].y).toBeLessThanOrEqual(small.h - small.reserved - 30);
  });
});

describe("mobile navigation model", () => {
  const m: Viewport = { w: 390, h: 800, reserved: 0 };
  it("shows only the frontmost app, full-screen", () => {
    let s = openWindow(emptyWins(), app("notepad"), m);
    s = openWindow(s, app("mines"), m);
    expect(visibleWindows(s, 1995, true).map((w) => w.id)).toEqual(["mines"]);
    s = focusWindow(s, "notepad");
    expect(visibleWindows(s, 1995, true).map((w) => w.id)).toEqual(["notepad"]);
  });
  it("Home minimizes everything so the launcher shows, apps stay open", () => {
    let s = openWindow(emptyWins(), app("notepad"), m);
    s = goHome(s, 1995);
    expect(visibleWindows(s, 1995, true)).toHaveLength(0);
    expect(s.wins).toHaveLength(1);
  });
  it("Home only affects the current era", () => {
    let s = openWindow(emptyWins(), app("notepad"), m);
    s = openWindow(s, app("feed15"), m);
    s = goHome(s, 1995);
    expect(visibleWindows(s, 2015, true).map((w) => w.id)).toEqual(["feed15"]);
  });
});

describe("app registry", () => {
  it("every era has apps and ids are unique", () => {
    for (const e of [1995, 2005, 2015, 2026] as const) expect(appsForEra(e).length).toBeGreaterThanOrEqual(4);
    expect(new Set(APPS.map((a) => a.id)).size).toBe(APPS.length);
  });
  it("matches the brief: 1995 has browser, guestbook, notepad, dial-up and minesweeper", () => {
    const ids = appsForEra(1995).map((a) => a.id);
    for (const id of ["browser95", "guestbook", "notepad", "dialup", "mines"]) expect(ids).toContain(id);
  });
  it("the DOS prompt is hidden from the normal app list", () => {
    expect(appsForEra(1995).map((a) => a.id)).not.toContain("dos");
    expect(appsForEra(1995, true).map((a) => a.id)).toContain("dos");
  });
});
