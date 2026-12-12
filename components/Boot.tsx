"use client";
import { useEffect, useState } from "react";
import { ERA_META } from "@/lib/eras";
import { sfx } from "@/lib/sound";
import { useOs } from "@/store/os";

export function Boot() {
  const era = useOs((s) => s.startEra), finish = useOs((s) => s.finishBoot);
  const lines = [
    "THE INTERNET TIME MACHINE BIOS v2.6",
    "Copyright (C) every year ever",
    "Memory test .......... 640K OK",
    "Detecting flux capacitor .......... OK",
    "Mounting timeline ..... 1995 2005 2015 2026",
    "Loading drivers: MODEM.SYS SCREECH.SYS FEED.SYS ATLAS.SYS",
    `Setting destination ... ${era}`,
    `Launching ${ERA_META[era].os} ...`,
  ];
  const [n, setN] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setN((x) => x + 1), reduce ? 120 : 330);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { if (n > 0 && n <= lines.length) sfx.click(); }, [n, lines.length]);
  useEffect(() => { if (n >= lines.length + 2) finish(); }, [n, lines.length, finish]);
  useEffect(() => {
    const k = () => finish();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [finish]);
  const pct = Math.min(100, Math.round((n / (lines.length + 1)) * 100));
  return (
    <div className="crt fixed inset-0 bg-black p-5 font-mono text-[13px] text-[#9dffb4] sm:p-10 sm:text-base" data-testid="boot" style={{ textShadow: "0 0 6px rgba(80,255,130,.6)" }}>
      {lines.slice(0, n).map((l, i) => <div key={i}>{l}</div>)}
      <span className="blink95">█</span>
      <div className="mt-6 max-w-md"><div className="mb-1 text-xs opacity-70">BOOT {pct}%</div><div className="h-3 border border-[#9dffb4]/60 p-[2px]"><div className="h-full bg-[#9dffb4] transition-all" style={{ width: `${pct}%` }} /></div></div>
      <button data-testid="skip-boot" onClick={finish} className="absolute bottom-5 right-5 rounded border border-[#9dffb4]/50 px-3 py-2 text-xs hover:bg-[#9dffb4]/10">Skip ▸</button>
    </div>
  );
}
