"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import type { Era } from "@/lib/eras";
import { ERA_META } from "@/lib/eras";
import { sfx } from "@/lib/sound";
import { useOs } from "@/store/os";

const STREAKS = Array.from({ length: 36 }, (_, i) => ({ left: 4 + ((i * 29) % 92), delay: (i % 9) * 0.07, ty: (i % 2 ? 1 : -1) * (180 + ((i * 53) % 260)), c: i % 3 ? "#7c8cff" : "#22d3ee" }));

export function Transition() {
  const t = useOs((s) => s.transition), commit = useOs((s) => s.commitTravel), end = useOs((s) => s.endTransition);
  const reduce = useReducedMotion();
  const dur = reduce ? 0.7 : 2.0;
  const [shown, setShown] = useState<number | null>(null);

  const key = t ? `${t.from}->${t.to}` : null;
  useEffect(() => {
    if (!t) return;
    sfx.travel(t.to);
    const a = setTimeout(commit, dur * 0.48 * 1000);
    const b = setTimeout(end, dur * 1000 + 60);
    // count the year from the origin to the destination
    const start = performance.now();
    const id = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / (dur * 0.5 * 1000));
      setShown(Math.round(t.from + (t.to - t.from) * (1 - Math.pow(1 - p, 3))));
    }, 40);
    return () => { clearTimeout(a); clearTimeout(b); clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const to: Era | undefined = t?.to;
  return (
    <AnimatePresence>
      {t && to && (
        <motion.div key={key} data-testid="transition" data-to={to} className="fixed inset-0 z-[9500] overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: dur, times: [0, 0.4, 0.62, 1], ease: "easeInOut" }} aria-live="polite">
          {to === 1995 && (
            <div className="crt absolute inset-0 bg-black">
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "repeating-linear-gradient(0deg, #fff 0 2px, #000 2px 5px)", animation: "static95 .25s linear infinite" }} />
              <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-white/25 to-transparent" style={{ animation: "scan 1s linear infinite" }} />
              <div className="mono absolute inset-0 grid place-items-center text-center text-[#9dffb4]" style={{ textShadow: "0 0 12px #3f6" }}><div><div className="text-6xl font-bold sm:text-8xl">{shown ?? t.from}</div><div className="mt-3 text-sm sm:text-lg">CONNECTING TO 1995<span className="blink95">...</span></div><div className="mt-1 text-xs opacity-70">ATDT 555-0199  ·  CARRIER 28800</div></div></div>
            </div>
          )}
          {to === 2005 && (
            <div className="absolute inset-0 bg-gradient-to-b from-[#1e63d6] to-[#7cc2ff]">
              <div className="absolute left-1/2 top-1/2 h-[160vmax] w-[160vmax] -translate-x-1/2 -translate-y-1/2 opacity-60" style={{ background: "repeating-conic-gradient(from 0deg, rgba(255,255,255,.35) 0 6deg, transparent 6deg 18deg)", animation: "spin-slow 6s linear infinite" }} />
              {Array.from({ length: 14 }, (_, i) => <span key={i} className="absolute rounded-full border border-white/70 bg-white/20" style={{ left: `${(i * 37) % 95}%`, top: `${(i * 53) % 90}%`, width: 30 + (i % 5) * 22, height: 30 + (i % 5) * 22 }} />)}
              <div className="absolute inset-0 grid place-items-center text-center text-white" style={{ fontFamily: "Tahoma, Verdana, sans-serif", textShadow: "2px 3px 6px rgba(0,30,120,.7)" }}><div><div className="text-6xl font-black italic sm:text-8xl">{shown ?? t.from}</div><div className="mt-2 text-lg font-bold sm:text-2xl">Welcome to Web 2.0!</div></div></div>
            </div>
          )}
          {to === 2015 && (
            <div className="absolute inset-0 bg-white">
              {["#ff6b81", "#ffa502", "#2ed573", "#1da1f2"].map((c, i) => <motion.div key={c} className="absolute inset-y-0" style={{ left: `${i * 25}%`, width: "25%", background: c }} initial={{ y: i % 2 ? "-100%" : "100%" }} animate={{ y: ["0%", "0%", i % 2 ? "100%" : "-100%"] }} transition={{ duration: dur, times: [0.15, 0.6, 1], ease: "easeInOut" }} />)}
              <div className="absolute inset-0 grid place-items-center text-center"><div><div className="text-6xl font-extralight text-white mix-blend-normal sm:text-9xl" style={{ fontFamily: "Roboto, 'Segoe UI', sans-serif" }}>{shown ?? t.from}</div><div className="mt-2 text-lg font-light tracking-[0.3em] text-white sm:text-2xl">LIKE · SHARE · SCROLL</div></div></div>
            </div>
          )}
          {to === 2026 && (
            <div className="absolute inset-0 bg-[#04050c]">
              <div className="absolute inset-0" style={{ background: "radial-gradient(50% 40% at 50% 50%, rgba(124,140,255,.35), transparent 70%)" }} />
              {STREAKS.map((s, i) => <span key={i} className="absolute top-1/2 h-40 w-px" style={{ left: `${s.left}%`, background: `linear-gradient(transparent, ${s.c}, transparent)`, ["--ty" as string]: `${s.ty}px`, animation: `warp 1.1s ${s.delay}s ease-out infinite`, boxShadow: `0 0 10px ${s.c}` }} />)}
              <div className="absolute inset-0 grid place-items-center text-center"><div><div className="bg-gradient-to-b from-white to-[#7c8cff] bg-clip-text text-6xl font-extralight tracking-tight text-transparent sm:text-9xl">{shown ?? t.from}</div><div className="mt-2 text-sm tracking-[0.4em] text-white/60 sm:text-lg">{ERA_META[2026].name.toUpperCase()}</div></div></div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
