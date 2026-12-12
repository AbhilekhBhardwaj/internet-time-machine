"use client";
import { useEffect, useState } from "react";
import { appsForEra, getApp } from "@/lib/apps";
import { activeWindow, visibleWindows } from "@/lib/windows";
import { useOs } from "@/store/os";
import { AppIcon } from "./icons";
import { Wallpaper } from "./Wallpaper";
import { WindowFrame } from "./WindowFrame";
import { Taskbar } from "./Taskbar";
import { MobileShell } from "./MobileShell";
import { AppView } from "./apps/registry";

export function useCoarse() {
  const [coarse, setCoarse] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const f = () => setCoarse(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return coarse;
}

export function DesktopIcons({ grid = false }: { grid?: boolean }) {
  const era = useOs((s) => s.era), open = useOs((s) => s.openApp), unlocked = useOs((s) => s.unlocked);
  const coarse = useCoarse();
  const [sel, setSel] = useState<string | null>(null);
  const apps = appsForEra(era).concat(unlocked.dos && era === 1995 ? [getApp("dos")!] : []);
  const singleClick = coarse || era >= 2015 || grid;
  const label = era === 1995 ? "text-white" : era === 2005 ? "text-white [text-shadow:1px_1px_2px_#000]" : era === 2015 ? "text-neutral-700" : "text-white/90";
  return (
    <div className={grid ? "grid grid-cols-3 gap-x-2 gap-y-5 p-4 sm:grid-cols-4" : "absolute inset-0 flex flex-col flex-wrap content-start gap-1 p-2"} onPointerDown={() => setSel(null)}>
      {apps.map((a) => (
        <button key={a.id} data-testid={`icon-${a.id}`} aria-label={`Open ${a.title}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => { setSel(a.id); if (singleClick) open(a.id); }}
          onDoubleClick={() => open(a.id)}
          className={`flex flex-col items-center gap-1 rounded p-1.5 text-center ${grid ? "w-full" : "w-[84px]"} ${sel === a.id && !singleClick ? (era === 1995 ? "[&_span]:bg-[#000080] [&_span]:text-white [&_span]:outline-dotted [&_span]:outline-1 [&_span]:outline-yellow-200" : "bg-white/25 ring-1 ring-white/50") : "hover:bg-white/10"}`}>
          <AppIcon id={a.id} era={era} size={grid ? 48 : era === 1995 ? 32 : 44} />
          <span className={`px-0.5 text-[12px] leading-tight ${label}`}>{a.title}</span>
        </button>
      ))}
    </div>
  );
}

export function Desktop() {
  const era = useOs((s) => s.era), wins = useOs((s) => s.wins), isMobile = useOs((s) => s.isMobile), setStart = useOs((s) => s.setStartOpen);
  if (isMobile) return <MobileShell />;
  const mine = wins.wins.filter((w) => w.era === era);
  const vis = new Set(visibleWindows(wins, era, false).map((w) => w.id));
  const active = activeWindow(wins, era)?.id;
  return (
    <div className={`os-${era} fixed inset-0 flex flex-col`} data-testid="desktop" data-era={era}>
      <div className="relative min-h-0 flex-1 overflow-hidden" onPointerDown={() => setStart(false)}>
        <Wallpaper era={era} />
        <DesktopIcons />
        {mine.length === 0 && <p className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-xs ${era === 2026 ? "text-white/40" : era === 1995 ? "text-white/70" : "text-black/40"}`}>{era <= 2005 ? "Double-click an icon to open it." : "Click an icon to open it."}</p>}
        {mine.map((w) => {
          const app = getApp(w.id);
          if (!app) return null;
          return <WindowFrame key={w.id} win={w} app={app} active={active === w.id} hidden={!vis.has(w.id)} mobile={false}><AppView id={w.id} era={era} /></WindowFrame>;
        })}
      </div>
      <Taskbar />
    </div>
  );
}
