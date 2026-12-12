"use client";
import { motion } from "framer-motion";
import { FastForward, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { ERAS, ERA_META } from "@/lib/eras";
import { progress } from "@/lib/discoveries";
import { setSoundEnabled, sfx } from "@/lib/sound";
import { useOs } from "@/store/os";

export function Intro() {
  const startEra = useOs((s) => s.startEra), setStartEra = useOs((s) => s.setStartEra), begin = useOs((s) => s.beginBoot), skip = useOs((s) => s.skipIntro);
  const sound = useOs((s) => s.sound), setSound = useOs((s) => s.setSound), hasProgress = useOs((s) => s.hasProgress), unlocked = useOs((s) => s.unlocked);
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick((t) => t + 1), 1300); return () => clearInterval(id); }, []);
  const flip = ERAS[tick % 4];
  const toggle = () => { setSound(!sound); setSoundEnabled(!sound); if (!sound) setTimeout(() => sfx.chime(), 30); };
  const p = progress(unlocked);

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-[#03040a] text-white" data-testid="intro">
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 38%, rgba(70,90,255,.28), transparent 70%), radial-gradient(40% 30% at 50% 100%, rgba(0,255,200,.12), transparent)" }} />
      <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "48px 48px", maskImage: "radial-gradient(70% 60% at 50% 50%, #000, transparent)" }} />

      <div className="absolute left-3 top-3 z-10"><button data-testid="skip-intro" onClick={() => { sfx.click(); skip(); }} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10"><FastForward size={14} />Skip intro</button></div>
      <div className="absolute right-3 top-3 z-10"><button data-testid="sound-toggle" aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"} onClick={toggle} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10">{sound ? <Volume2 size={14} /> : <VolumeX size={14} />}Sound {sound ? "on" : "off"}</button></div>

      <div className="relative mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center gap-5 px-4 py-16 text-center">
        {/* time machine: portal rings with a CRT inside */}
        <div className="relative grid h-[230px] w-[230px] place-items-center sm:h-[300px] sm:w-[300px]" aria-hidden>
          <div className="absolute inset-0 rounded-full border border-dashed border-cyan-300/40" style={{ animation: "spin-slow 40s linear infinite" }} />
          <div className="absolute inset-4 rounded-full border-2 border-t-violet-400 border-r-transparent border-b-cyan-300 border-l-transparent" style={{ animation: "spin-slow 9s linear infinite reverse" }} />
          <div className="absolute inset-9 rounded-full border border-dotted border-fuchsia-300/50" style={{ animation: "spin-slow 22s linear infinite" }} />
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="relative">
            <div className="w-[150px] rounded-[18px] bg-gradient-to-b from-[#e4dcc4] to-[#b9b095] p-3 shadow-[0_20px_50px_rgba(0,0,0,.7),inset_0_2px_0_rgba(255,255,255,.5)] sm:w-[190px]">
              <div className="crt relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[12px] bg-[#041208] shadow-[inset_0_0_24px_rgba(0,0,0,.9)]">
                <div className="mono text-center text-[#6dff9c]" style={{ textShadow: "0 0 10px #1aff6a" }}>
                  <motion.div key={flip} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold sm:text-4xl">{flip}</motion.div>
                  <div className="text-[9px] tracking-widest opacity-80">C:\&gt;TIME.EXE<span className="blink95">_</span></div>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between px-1"><span className="h-1.5 w-8 rounded bg-black/25" /><span className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_6px_#22c55e]" /></div>
            </div>
            <div className="mx-auto h-3 w-16 rounded-b bg-[#a69d83]" /><div className="mx-auto h-1.5 w-28 rounded bg-[#8d856c]" />
          </motion.div>
        </div>

        <div>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-[clamp(1.6rem,6vw,3.4rem)] font-black leading-[1.05] tracking-[0.12em]" style={{ textShadow: "0 0 30px rgba(120,140,255,.55)" }}>THE INTERNET<br />TIME MACHINE</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-3 text-sm text-white/65 sm:text-base">Travel through the internet, one decade at a time.</motion.p>
        </div>

        <div role="radiogroup" aria-label="Choose a starting year" className="relative mt-1 grid w-full max-w-2xl grid-cols-4 gap-2">
          <div className="absolute left-[12.5%] right-[12.5%] top-[14px] h-px bg-white/15" aria-hidden />
          {ERAS.map((y) => {
            const on = y === startEra;
            return (
              <button key={y} role="radio" aria-checked={on} data-testid={`intro-era-${y}`} onClick={() => { sfx.click(); setStartEra(y); }} className="group relative flex flex-col items-center gap-1.5 text-center">
                <span className={`z-10 h-[28px] w-[28px] rounded-full border-2 transition ${on ? "border-cyan-300 bg-cyan-300 shadow-[0_0_18px_#67e8f9]" : "border-white/30 bg-[#03040a] group-hover:border-white/70"}`} />
                <span className={`text-lg font-bold tabular-nums sm:text-2xl ${on ? "text-white" : "text-white/50"}`}>{y}</span>
                <span className={`hidden text-[11px] sm:block ${on ? "text-cyan-200" : "text-white/35"}`}>{ERA_META[y].name}</span>
              </button>
            );
          })}
        </div>

        <motion.button data-testid="enter" onClick={() => { sfx.travel(startEra); begin(); }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="mt-2 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-8 py-3.5 text-sm font-black tracking-[0.2em] text-black shadow-[0_0_40px_rgba(103,232,249,.4)]">ENTER THE INTERNET</motion.button>
        <p className="text-xs text-white/40">{hasProgress ? `Progress saved · ${p.done}/${p.total} discoveries. Starting in ${startEra}.` : `Starting in ${startEra} · ${ERA_META[startEra].os}`}</p>
      </div>
    </div>
  );
}
