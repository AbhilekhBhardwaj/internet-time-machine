"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Home, LayoutGrid, Trophy, X } from "lucide-react";
import { useState } from "react";
import { archiveIdFor, getApp } from "@/lib/apps";
import { ERA_META } from "@/lib/eras";
import { progress } from "@/lib/discoveries";
import { activeWindow, visibleWindows } from "@/lib/windows";
import { useOs } from "@/store/os";
import { AppIcon } from "./icons";
import { Wallpaper } from "./Wallpaper";
import { WindowFrame } from "./WindowFrame";
import { AppView } from "./apps/registry";
import { DesktopIcons } from "./Desktop";

export function MobileShell() {
  const era = useOs((s) => s.era), wins = useOs((s) => s.wins), unlocked = useOs((s) => s.unlocked);
  const goHome = useOs((s) => s.goHome), setTT = useOs((s) => s.setTimeTravelOpen), openApp = useOs((s) => s.openApp), focus = useOs((s) => s.focusApp), close = useOs((s) => s.closeApp);
  const [recents, setRecents] = useState(false);
  const mine = wins.wins.filter((w) => w.era === era);
  const vis = new Set(visibleWindows(wins, era, true).map((w) => w.id));
  const active = activeWindow(wins, era)?.id;
  const p = progress(unlocked);
  const bar = era === 1995 ? "b95 text-black" : era === 2005 ? "lu-bar text-white" : era === 2015 ? "bg-white text-neutral-800 border-b border-neutral-200" : "bg-[#0a0c14] text-white border-b border-white/10";
  const nav = era === 1995 ? "b95 text-black" : era === 2005 ? "lu-bar text-white" : era === 2015 ? "bg-white text-neutral-700 border-t border-neutral-200" : "bg-[#0a0c14] text-white/80 border-t border-white/10";
  return (
    <div className={`os-${era} fixed inset-0 flex flex-col`} data-testid="desktop" data-era={era} data-mobile="true">
      <div className={`${bar} z-[7000] flex h-12 shrink-0 items-center gap-2 px-2`}>
        <button data-testid="era-chip" aria-label={`Year ${era}. Switch era`} onClick={() => setTT(true)} className="flex h-10 items-center gap-1.5 rounded-full bg-black/15 px-3 text-sm font-bold"><Clock size={16} />{era}</button>
        <span className="min-w-0 flex-1 truncate text-center text-xs font-semibold opacity-80">{ERA_META[era].os}</span>
        <button data-testid="disc-counter" aria-label={`Discoveries ${p.done} of ${p.total}`} onClick={() => openApp(archiveIdFor(era))} className="flex h-10 items-center gap-1.5 rounded-full bg-black/15 px-3 text-sm font-bold"><Trophy size={15} />{p.done}/{p.total}</button>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <Wallpaper era={era} />
        <div className="absolute inset-0 overflow-auto"><div className={era === 1995 || era === 2026 ? "[&_span]:!text-white" : era === 2005 ? "" : ""}><DesktopIcons grid /></div></div>
        {mine.map((w) => { const app = getApp(w.id); return app ? <WindowFrame key={w.id} win={w} app={app} active={active === w.id} hidden={!vis.has(w.id)} mobile><AppView id={w.id} era={era} /></WindowFrame> : null; })}
        <AnimatePresence>
          {recents && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[6000] bg-black/60 p-3" onClick={() => setRecents(false)}>
              <div data-testid="recents" className="mx-auto mt-2 max-w-md rounded-xl bg-white p-3 text-neutral-900" onClick={(e) => e.stopPropagation()}>
                <h3 className="mb-2 text-sm font-bold">Open apps</h3>
                {mine.length === 0 && <p className="py-3 text-sm text-neutral-500">No apps open. Tap an icon on the home screen.</p>}
                {mine.map((w) => { const a = getApp(w.id)!; return (
                  <div key={w.id} className="flex items-center gap-3 border-b py-2 last:border-0">
                    <button className="flex flex-1 items-center gap-3 text-left" onClick={() => { focus(w.id); setRecents(false); }}><AppIcon id={w.id} era={era} size={30} /><span className="text-sm">{a.title}</span></button>
                    <button aria-label={`Close ${a.title}`} className="grid h-10 w-10 place-items-center" onClick={() => close(w.id)}><X size={18} /></button>
                  </div>); })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className={`${nav} safe-b z-[7000] flex h-14 shrink-0 items-stretch justify-around`}>
        {[
          { id: "home", label: "Home", icon: <Home size={20} />, fn: () => { goHome(); setRecents(false); } },
          { id: "apps", label: `Apps${mine.length ? ` (${mine.length})` : ""}`, icon: <LayoutGrid size={20} />, fn: () => setRecents((r) => !r) },
          { id: "time", label: "Travel", icon: <Clock size={20} />, fn: () => setTT(true) },
        ].map((b) => <button key={b.id} data-testid={`nav-${b.id}`} onClick={b.fn} className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold">{b.icon}{b.label}</button>)}
      </div>
    </div>
  );
}
