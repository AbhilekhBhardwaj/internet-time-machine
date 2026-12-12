"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, X } from "lucide-react";
import { ERAS, ERA_META } from "@/lib/eras";
import { eraProgress } from "@/lib/discoveries";
import { useOs } from "@/store/os";
import { sfx } from "@/lib/sound";

const SWATCH: Record<number, string> = { 1995: "linear-gradient(135deg,#008080,#000080)", 2005: "linear-gradient(135deg,#3f8cf3,#4aa22a)", 2015: "linear-gradient(135deg,#ffd6dd,#cfe8ff)", 2026: "linear-gradient(135deg,#5b4bff,#00d4ff)" };

export function TimeTravel() {
  const open = useOs((s) => s.timeTravelOpen), era = useOs((s) => s.era), visited = useOs((s) => s.visited), unlocked = useOs((s) => s.unlocked);
  const setOpen = useOs((s) => s.setTimeTravelOpen), travel = useOs((s) => s.travel), busy = useOs((s) => !!s.transition);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[8000] grid place-items-center bg-black/70 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onPointerDown={() => setOpen(false)}>
          <motion.div role="dialog" aria-label="Time travel" data-testid="time-panel" initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, opacity: 0 }}
            className="max-h-full w-full max-w-3xl overflow-auto rounded-2xl border border-white/10 bg-[#0b0d14] p-4 text-white shadow-2xl sm:p-6" onPointerDown={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center gap-3">
              <Clock className="text-cyan-300" />
              <div className="flex-1"><h2 className="text-lg font-bold tracking-wide">TIME MACHINE</h2><p className="text-xs text-white/50">Your discoveries and documents come with you.</p></div>
              <button aria-label="Close time machine" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><X /></button>
            </div>
            <div className="relative mb-5 hidden h-1 rounded bg-white/10 sm:block"><div className="absolute inset-y-0 left-0 rounded bg-gradient-to-r from-cyan-300 to-violet-400" style={{ width: `${(ERAS.indexOf(era) / 3) * 100}%` }} /></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ERAS.map((y) => {
                const m = ERA_META[y], p = eraProgress(unlocked, y), here = y === era;
                return (
                  <button key={y} data-testid={`travel-${y}`} disabled={here || busy} onClick={() => { sfx.click(); travel(y); }}
                    className={`group relative overflow-hidden rounded-xl border p-4 text-left transition ${here ? "border-cyan-300/70 bg-cyan-300/10" : "border-white/10 bg-white/[.03] hover:border-white/30 hover:bg-white/[.07]"}`}>
                    <span className="absolute inset-y-0 right-0 w-24 opacity-70" style={{ background: SWATCH[y], maskImage: "linear-gradient(90deg, transparent, #000)" }} />
                    <div className="relative flex items-baseline gap-3"><span className="text-4xl font-black tabular-nums">{y}</span>{here && <span className="rounded bg-cyan-300 px-1.5 py-0.5 text-[10px] font-bold text-black">YOU ARE HERE</span>}{visited.includes(y) && !here && <Check size={16} className="text-emerald-400" aria-label="visited" />}</div>
                    <div className="relative mt-1 font-semibold">{m.name}</div>
                    <div className="relative text-xs text-white/55">{m.blurb}</div>
                    <div className="relative mt-2 text-[11px] text-white/40">{p.done}/{p.total} discoveries</div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
