"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Power, Search, Trophy, Volume2, VolumeX, Wifi, Terminal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { appsForEra, archiveIdFor, getApp, type AppDef } from "@/lib/apps";
import { ERAS, ERA_META, type Era } from "@/lib/eras";
import { progress } from "@/lib/discoveries";
import { activeWindow } from "@/lib/windows";
import { setSoundEnabled, sfx } from "@/lib/sound";
import { useOs } from "@/store/os";
import { AppIcon } from "./icons";

function ClockText() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id); }, []);
  return <span data-testid="clock">{now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>;
}

function useTaskApps(era: Era): { app: AppDef; open: boolean; active: boolean }[] {
  const wins = useOs((s) => s.wins);
  const act = activeWindow(wins, era)?.id;
  return wins.wins.filter((w) => w.era === era).sort((a, b) => a.id.localeCompare(b.id)).map((w) => ({ app: getApp(w.id)!, open: !w.minimized, active: act === w.id })).filter((x) => x.app);
}

export function Taskbar() {
  const era = useOs((s) => s.era), start = useOs((s) => s.startOpen), setStart = useOs((s) => s.setStartOpen);
  const unlocked = useOs((s) => s.unlocked), online = useOs((s) => s.online), sound = useOs((s) => s.sound), setSound = useOs((s) => s.setSound);
  const openApp = useOs((s) => s.openApp), focus = useOs((s) => s.focusApp), minimize = useOs((s) => s.minimizeApp), setTT = useOs((s) => s.setTimeTravelOpen);
  const tasks = useTaskApps(era);
  const p = progress(unlocked);
  const toggleSound = () => { setSound(!sound); setSoundEnabled(!sound); if (!sound) setTimeout(() => sfx.chime(), 30); };
  const onTask = (id: string, open: boolean, active: boolean) => { sfx.click(); if (open && active) minimize(id); else focus(id); };

  const tray = (cls: string, btn: string) => (
    <div className={cls}>
      {online && era <= 2005 && <span title="Connected" className="grid place-items-center"><Wifi size={14} aria-label="Online" /></span>}
      <button data-testid="sound-toggle-tray" aria-label={sound ? "Mute sound" : "Enable sound"} aria-pressed={sound} onClick={toggleSound} className={btn}>{sound ? <Volume2 size={14} /> : <VolumeX size={14} />}</button>
      <button data-testid="disc-counter" aria-label={`Discoveries ${p.done} of ${p.total}`} title="Open discoveries" onClick={() => openApp(archiveIdFor(era))} className={`${btn} gap-1`}><Trophy size={13} /> <span>{p.done}/{p.total}</span></button>
      <button data-testid="year-button" aria-label={`Current year ${era}. Open time machine`} onClick={() => { sfx.click(); setTT(true); }} className={`${btn} gap-1 font-bold`}><Clock size={13} /> {era}</button>
      <ClockText />
    </div>
  );

  const startBtn = (e: React.MouseEvent) => { e.stopPropagation(); sfx.click(); setStart(!start); };

  return (
    <>
      <AnimatePresence>{start && <StartMenu key="sm" />}</AnimatePresence>
      {era === 1995 && (
        <div className="b95 relative z-[7000] flex h-[30px] shrink-0 items-center gap-1 px-[3px] py-[2px]" data-testid="taskbar" onPointerDown={(e) => e.stopPropagation()}>
          <button data-testid="start-button" aria-pressed={start} onClick={startBtn} className="b95-btn flex !min-w-0 items-center gap-1 !px-2 font-bold">
            <svg width="16" height="14" viewBox="0 0 16 14" className="px" aria-hidden><rect width="7" height="6" fill="#e22" /><rect x="8" width="7" height="6" fill="#2a2" /><rect y="7" width="7" height="6" fill="#22e" /><rect x="8" y="7" width="7" height="6" fill="#ee2" /></svg>Start
          </button>
          <div className="mx-0.5 h-5 w-[2px] b95-sunk" />
          <div className="flex min-w-0 flex-1 gap-1">
            {tasks.map(({ app, open, active }) => (
              <button key={app.id} data-testid={`task-${app.id}`} aria-pressed={open && active} onClick={() => onTask(app.id, open, active)} className={`b95-btn flex min-w-0 max-w-[160px] flex-1 items-center gap-1 !px-1.5 ${open && active ? "font-bold" : ""}`}>
                <AppIcon id={app.id} era={era} size={14} /><span className="truncate">{app.title}</span>
              </button>
            ))}
          </div>
          {tray("b95-sunk flex h-[24px] items-center gap-2 px-2", "flex items-center")}
        </div>
      )}
      {era === 2005 && (
        <div className="lu-bar relative z-[7000] flex h-[34px] shrink-0 items-center gap-1 pr-0" data-testid="taskbar" onPointerDown={(e) => e.stopPropagation()}>
          <button data-testid="start-button" aria-pressed={start} onClick={startBtn} className="lu-start flex h-full items-center gap-1.5 pl-3 pr-5"><span className="grid h-5 w-5 grid-cols-2 gap-px rounded-full bg-white/90 p-[3px]"><i className="bg-red-500" /><i className="bg-green-500" /><i className="bg-blue-500" /><i className="bg-yellow-400" /></span>start</button>
          <div className="ml-1 flex min-w-0 flex-1 gap-1 py-[3px]">
            {tasks.map(({ app, open, active }) => (
              <button key={app.id} data-testid={`task-${app.id}`} onClick={() => onTask(app.id, open, active)} className={`lu-task flex h-full min-w-0 max-w-[170px] flex-1 items-center gap-1.5 px-2 ${open && active ? "active" : ""}`}>
                <AppIcon id={app.id} era={era} size={16} /><span className="truncate">{app.title}</span>
              </button>
            ))}
          </div>
          {tray("flex h-full items-center gap-2.5 border-l border-[#0c3593] bg-gradient-to-b from-[#1290e8] to-[#0b6bd0] px-3 text-white shadow-[inset_1px_0_0_#5cb4ff]", "flex items-center")}
        </div>
      )}
      {era === 2015 && (
        <div className="relative z-[7000] flex h-[52px] shrink-0 items-center gap-1 border-t border-neutral-200 bg-white/95 px-2 backdrop-blur" data-testid="taskbar" onPointerDown={(e) => e.stopPropagation()}>
          <button data-testid="start-button" aria-pressed={start} onClick={startBtn} aria-label="Apps" className={`grid h-10 w-10 place-items-center rounded-md ${start ? "bg-neutral-200" : "hover:bg-neutral-100"}`}><span className="grid h-5 w-5 grid-cols-2 gap-[3px]">{[0, 1, 2, 3].map((i) => <i key={i} className="rounded-[2px]" style={{ background: ["#1da1f2", "#ff6b81", "#2ed573", "#ffa502"][i] }} />)}</span></button>
          <div className="mx-1 h-6 w-px bg-neutral-200" />
          {tasks.map(({ app, open, active }) => (
            <button key={app.id} data-testid={`task-${app.id}`} aria-label={app.title} title={app.title} onClick={() => onTask(app.id, open, active)} className={`relative grid h-10 w-11 place-items-center rounded-md ${open && active ? "bg-neutral-100" : "hover:bg-neutral-100"}`}>
              <AppIcon id={app.id} era={era} size={28} /><span className={`absolute bottom-0.5 h-[3px] rounded ${open ? "w-5 bg-[#1da1f2]" : "w-2 bg-neutral-400"}`} />
            </button>
          ))}
          <div className="flex-1" />
          {tray("flex items-center gap-3 pr-1 text-[13px] text-neutral-600", "flex items-center rounded px-1.5 py-1 hover:bg-neutral-100")}
        </div>
      )}
      {era === 2026 && (
        <div className="relative z-[7000] flex h-[76px] shrink-0 items-center justify-center gap-2 px-3 pb-3" data-testid="taskbar" onPointerDown={(e) => e.stopPropagation()}>
          <div className="glass flex items-center gap-1.5 rounded-2xl px-2 py-1.5">
            <button data-testid="start-button" aria-pressed={start} onClick={startBtn} aria-label="Launcher" className={`grid h-11 w-11 place-items-center rounded-xl ${start ? "bg-white/15" : "hover:bg-white/10"}`}><Search size={18} /></button>
            <div className="mx-0.5 h-6 w-px bg-white/10" />
            {appsForEra(era).map((app) => {
              const t = tasks.find((x) => x.app.id === app.id);
              return (
                <button key={app.id} data-testid={`task-${app.id}`} aria-label={app.title} title={app.title} onClick={() => (t ? onTask(app.id, t.open, t.active) : openApp(app.id))} className="group relative grid h-11 w-11 place-items-center rounded-xl hover:bg-white/10">
                  <span className="transition-transform group-hover:-translate-y-1"><AppIcon id={app.id} era={era} size={34} /></span>
                  {t && <span className={`absolute -bottom-0.5 h-1 w-1 rounded-full ${t.open ? "bg-[#8b9bff]" : "bg-white/40"}`} />}
                </button>
              );
            })}
          </div>
          {tray("glass flex h-[54px] items-center gap-3 rounded-2xl px-3 text-[13px] text-white/80", "flex items-center rounded px-1.5 py-1 hover:bg-white/10")}
        </div>
      )}
    </>
  );
}

/* ------------------------------ Start menu ------------------------------ */
export function StartMenu() {
  const era = useOs((s) => s.era), open = useOs((s) => s.openApp), setStart = useOs((s) => s.setStartOpen), setTT = useOs((s) => s.setTimeTravelOpen), unlocked = useOs((s) => s.unlocked);
  const travel = useOs((s) => s.travel);
  const [run, setRun] = useState(false), [q, setQ] = useState("");
  const apps = appsForEra(era).concat(unlocked.dos && era === 1995 ? [getApp("dos")!] : []);
  const launch = (id: string) => { sfx.open(); open(id); };
  const shutdown = () => { setStart(false); useOs.setState({ phase: "intro", wins: { wins: [], zTop: 1 } }); };
  const wrap = "absolute z-[7500]";

  if (era === 1995) {
    return (
      <>
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.08 }} data-testid="start-menu" className={`${wrap} b95 bottom-[30px] left-0 flex w-[230px] p-[3px]`} onPointerDown={(e) => e.stopPropagation()}>
          <div className="b95-title mr-1 flex w-[26px] items-end justify-center pb-2 !bg-gradient-to-t from-[#000080] to-[#1084d0]"><span className="text-[18px] font-bold [text-orientation:mixed] [writing-mode:vertical-rl] rotate-180">WinNine <span className="font-normal">95</span></span></div>
          <ul className="flex-1 py-1">
            {apps.map((a) => <li key={a.id}><button data-testid={`menu-${a.id}`} onClick={() => launch(a.id)} className="flex w-full items-center gap-2 px-2 py-1.5 text-left hover:bg-[#000080] hover:text-white"><AppIcon id={a.id} era={era} size={22} />{a.title}</button></li>)}
            <li className="my-1 border-t border-[#808080] border-b border-b-white" />
            <li><button data-testid="menu-time" onClick={() => { setStart(false); setTT(true); }} className="flex w-full items-center gap-2 px-2 py-1.5 text-left hover:bg-[#000080] hover:text-white"><Clock size={20} />Time Machine…</button></li>
            <li><button data-testid="menu-run" onClick={() => setRun(true)} className="flex w-full items-center gap-2 px-2 py-1.5 text-left hover:bg-[#000080] hover:text-white"><Terminal size={20} />Run…</button></li>
            <li><button data-testid="menu-shutdown" onClick={shutdown} className="flex w-full items-center gap-2 px-2 py-1.5 text-left hover:bg-[#000080] hover:text-white"><Power size={20} />Shut Down…</button></li>
          </ul>
        </motion.div>
        {run && <RunDialog onClose={() => { setRun(false); setStart(false); }} />}
      </>
    );
  }
  if (era === 2005) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} data-testid="start-menu" className={`${wrap} bottom-[34px] left-0 w-[340px] overflow-hidden rounded-t-lg border-2 border-[#0a3fc7] bg-white shadow-2xl`} onPointerDown={(e) => e.stopPropagation()}>
        <div className="lu-menu-head flex items-center gap-3 px-3 py-2.5 text-[15px] font-bold"><span className="grid h-9 w-9 place-items-center rounded border-2 border-white/80 bg-gradient-to-br from-yellow-200 to-orange-400 text-lg">☺</span>You</div>
        <div className="grid grid-cols-[1fr_130px]">
          <ul className="py-1">{apps.map((a) => <li key={a.id}><button data-testid={`menu-${a.id}`} onClick={() => launch(a.id)} className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] hover:bg-[#2f71cd] hover:text-white"><AppIcon id={a.id} era={era} size={26} />{a.title}</button></li>)}</ul>
          <ul className="border-l border-[#9bb4e0] bg-[#d3e5fa] py-1 text-[12px] font-bold text-[#0d2b6b]">
            <li><button data-testid="menu-time" onClick={() => { setStart(false); setTT(true); }} className="flex w-full items-center gap-1.5 px-3 py-2 text-left hover:bg-[#2f71cd] hover:text-white"><Clock size={14} />Time Machine</button></li>
            <li><button onClick={() => open(archiveIdFor(era))} className="flex w-full items-center gap-1.5 px-3 py-2 text-left hover:bg-[#2f71cd] hover:text-white"><Trophy size={14} />Discoveries</button></li>
          </ul>
        </div>
        <div className="lu-menu-head flex justify-end px-3 py-1.5"><button data-testid="menu-shutdown" onClick={shutdown} className="flex items-center gap-1.5 text-[12px] hover:underline"><span className="grid h-5 w-5 place-items-center rounded bg-gradient-to-b from-[#f09a82] to-[#c8381b]"><Power size={12} /></span>Turn Off</button></div>
      </motion.div>
    );
  }
  if (era === 2015) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.14 }} data-testid="start-menu" className={`${wrap} bottom-[56px] left-2 w-[340px] rounded-lg bg-white p-4 shadow-[0_18px_50px_rgba(10,20,50,.3)] ring-1 ring-black/5`} onPointerDown={(e) => e.stopPropagation()}>
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">Apps</div>
        <div className="grid grid-cols-3 gap-2">{apps.map((a) => <button key={a.id} data-testid={`menu-${a.id}`} onClick={() => launch(a.id)} className="flex flex-col items-center gap-1.5 rounded-md p-2 hover:bg-neutral-100"><AppIcon id={a.id} era={era} size={42} /><span className="text-center text-xs">{a.title}</span></button>)}</div>
        <div className="mt-4 flex gap-2 border-t pt-3"><button data-testid="menu-time" onClick={() => { setStart(false); setTT(true); }} className="flex flex-1 items-center justify-center gap-2 rounded-md bg-[#1da1f2] py-2 text-sm font-semibold text-white hover:bg-[#1a8fd9]"><Clock size={15} />Travel through time</button><button data-testid="menu-shutdown" aria-label="Shut down" onClick={shutdown} className="grid w-10 place-items-center rounded-md hover:bg-neutral-100"><Power size={16} /></button></div>
      </motion.div>
    );
  }
  const f = apps.filter((a) => a.title.toLowerCase().includes(q.toLowerCase()));
  const hops = ERAS.filter((y) => y !== era && `travel to ${y}`.includes(q.toLowerCase()) && q.length > 0);
  return (
    <motion.div initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.16 }} data-testid="start-menu" className={`${wrap} glass bottom-[84px] left-1/2 w-[min(440px,94vw)] -translate-x-1/2 rounded-2xl p-3`} onPointerDown={(e) => e.stopPropagation()}>
      <label className="mb-2 flex items-center gap-2 rounded-xl bg-white/[.06] px-3 py-2.5 ring-1 ring-white/10"><Search size={16} className="text-white/50" /><input data-testid="launcher-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps, or type “travel to 1995”" className="w-full bg-transparent text-sm outline-none placeholder:text-white/35" /></label>
      <ul className="max-h-72 overflow-auto">
        {f.map((a) => <li key={a.id}><button data-testid={`menu-${a.id}`} onClick={() => launch(a.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/10"><AppIcon id={a.id} era={era} size={30} /><span>{a.title}</span></button></li>)}
        {hops.map((y) => <li key={y}><button onClick={() => travel(y)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/10"><span className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-white/10"><Clock size={15} /></span>Travel to {y} · {ERA_META[y].name}</button></li>)}
        {f.length === 0 && hops.length === 0 && <li className="px-2 py-3 text-sm text-white/40">Nothing matches.</li>}
      </ul>
      <div className="mt-2 flex gap-2 border-t border-white/10 pt-2"><button data-testid="menu-time" onClick={() => { setStart(false); setTT(true); }} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-sm hover:bg-white/15"><Clock size={15} />Time machine</button><button data-testid="menu-shutdown" aria-label="Shut down" onClick={shutdown} className="grid w-10 place-items-center rounded-lg hover:bg-white/10"><Power size={16} /></button></div>
    </motion.div>
  );
}

function RunDialog({ onClose }: { onClose: () => void }) {
  const open = useOs((s) => s.openApp);
  const [v, setV] = useState(""), [err, setErr] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const go = () => {
    const c = v.trim().toLowerCase().replace(/\.(exe|com)$/, "");
    if (["command", "cmd", "dos"].includes(c)) { open("dos"); onClose(); }
    else if (c === "notepad") { open("notepad"); onClose(); }
    else if (["winmine", "mines"].includes(c)) { open("mines"); onClose(); }
    else if (c === "winver") setErr("WinNine 95 · Version 4.00.950 · Memory: 8,192 KB free. Copyright © none of your business.");
    else { sfx.error(); setErr(`Cannot find '${v}'. Make sure you typed the name correctly, and then try again.`); }
  };
  return (
    <div className="fixed inset-0 z-[7600] grid place-items-center" onPointerDown={(e) => e.stopPropagation()}>
      <div role="dialog" aria-label="Run" data-testid="run-dialog" className="b95 w-[360px] max-w-[94vw] p-[3px]">
        <div className="b95-title flex items-center px-1 py-[2px] font-bold"><span className="flex-1">Run</span><button aria-label="Close Run" onClick={onClose} className="b95-btn !min-w-0 !p-0 h-[14px] w-4 text-black">×</button></div>
        <div className="flex gap-3 p-3"><Terminal size={32} /><p className="flex-1">Type the name of a program, folder or document, and WinNine will open it for you.</p></div>
        <div className="flex items-center gap-2 px-3 pb-2"><label htmlFor="run-in">Open:</label><input id="run-in" ref={ref} data-testid="run-input" value={v} onChange={(e) => { setV(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && go()} className="b95-field flex-1" /></div>
        {err && <p data-testid="run-error" className="px-3 pb-2 text-[11px]">{err}</p>}
        <div className="flex justify-end gap-2 p-3 pt-1"><button data-testid="run-ok" onClick={go} className="b95-btn">OK</button><button onClick={onClose} className="b95-btn">Cancel</button></div>
      </div>
    </div>
  );
}
