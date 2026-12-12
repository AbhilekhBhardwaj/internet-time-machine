"use client";
import { Check, Lock, RotateCcw, Trophy } from "lucide-react";
import { useState } from "react";
import { DISCOVERIES, eraProgress, progress } from "@/lib/discoveries";
import { ERAS, type Era } from "@/lib/eras";
import { useOs } from "@/store/os";

const SKIN: Record<Era, { root: string; card: string; lock: string; sub: string; chip: string; chipOn: string; btn: string }> = {
  1995: { root: "bg-[#c0c0c0] text-black", card: "b95-in bg-white", lock: "text-neutral-500", sub: "text-neutral-600", chip: "b95-btn !min-w-0 !px-2", chipOn: "b95-btn !min-w-0 !px-2 font-bold", btn: "b95-btn" },
  2005: { root: "bg-[#ece9d8] text-black", card: "rounded border border-[#8aa5d8] bg-white", lock: "text-neutral-500", sub: "text-neutral-600", chip: "lu-btn", chipOn: "glossy !py-0.5", btn: "glossy" },
  2015: { root: "bg-neutral-50 text-neutral-900", card: "rounded-lg bg-white shadow-sm ring-1 ring-black/5", lock: "text-neutral-400", sub: "text-neutral-500", chip: "rounded-full px-3 py-1 text-xs bg-neutral-200", chipOn: "rounded-full px-3 py-1 text-xs bg-neutral-900 text-white", btn: "rounded-full bg-[#1da1f2] px-4 py-2 text-sm font-semibold text-white" },
  2026: { root: "text-white", card: "rounded-xl bg-white/[.05] ring-1 ring-white/10", lock: "text-white/35", sub: "text-white/55", chip: "rounded-full px-3 py-1 text-xs bg-white/10", chipOn: "rounded-full px-3 py-1 text-xs bg-[#6366f1]", btn: "rounded-full bg-[#6366f1] px-4 py-2 text-sm font-semibold" },
};

export function Archive({ era }: { era: Era }) {
  const unlocked = useOs((s) => s.unlocked), visited = useOs((s) => s.visited), reset = useOs((s) => s.resetProgress), openEnding = useOs((s) => s.openCompletion);
  const [filter, setFilter] = useState<Era | "all" | "any">("all"), [confirm, setConfirm] = useState(false);
  const k = SKIN[era], p = progress(unlocked);
  const list = DISCOVERIES.filter((d) => filter === "all" || d.era === filter);
  const log = DISCOVERIES.filter((d) => unlocked[d.id]).sort((a, b) => unlocked[b.id] - unlocked[a.id]);
  const R = 30, C = 2 * Math.PI * R;
  return (
    <div className={`@container h-full overflow-auto p-4 ${k.root}`} data-testid="archive">
      <div className="flex items-center gap-4">
        <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`${p.pct}% complete`} className="shrink-0">
          <circle cx="38" cy="38" r={R} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="7" />
          <circle cx="38" cy="38" r={R} fill="none" stroke={era === 1995 ? "#000080" : "#6366f1"} strokeWidth="7" strokeDasharray={C} strokeDashoffset={C * (1 - p.pct / 100)} transform="rotate(-90 38 38)" />
          <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor">{p.pct}%</text>
        </svg>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Trophy size={18} className="text-amber-500" />Discoveries</h2>
          <p data-testid="archive-count" className={k.sub}><b>{p.done}/{p.total}</b> main discoveries · {p.allDone}/{p.all} including bonus</p>
          <p className={`text-xs ${k.sub}`}>Eras visited: {visited.length}/4 · {ERAS.map((y) => { const e = eraProgress(unlocked, y); return `${y} ${e.done}/${e.total}`; }).join(" · ")}</p>
        </div>
        {p.done === p.total && <button data-testid="archive-ending" className={k.btn} onClick={openEnding}>View ending</button>}
      </div>
      <div className="my-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by era">
        {(["all", ...ERAS, "any"] as const).map((f) => <button key={f} data-testid={`archive-filter-${f}`} aria-pressed={filter === f} onClick={() => setFilter(f)} className={filter === f ? k.chipOn : k.chip}>{f === "all" ? "All" : f === "any" ? "Any era" : f}</button>)}
      </div>
      <ul className="grid gap-2 @xl:grid-cols-2" data-testid="archive-list">
        {list.map((d) => {
          const got = !!unlocked[d.id];
          return (
            <li key={d.id} data-testid={`disc-${d.id}`} data-unlocked={got} className={`flex gap-3 p-3 ${k.card}`}>
              <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${got ? "bg-emerald-500 text-white" : `bg-black/10 ${k.lock}`}`}>{got ? <Check size={16} /> : <Lock size={14} />}</span>
              <div className="min-w-0">
                <div className="text-sm font-bold">{got || !d.secret ? d.title : "???"} {d.bonus && <span className="ml-1 rounded bg-amber-400/90 px-1 text-[9px] font-bold uppercase text-black">bonus</span>}</div>
                <p className={`text-xs ${got ? k.sub : k.lock}`}>{got ? d.desc : d.hint}</p>
                <p className={`mt-0.5 text-[10px] uppercase tracking-wider ${k.sub}`}>{d.era === "any" ? "Any era" : d.era}{got ? ` · ${new Date(unlocked[d.id]).toLocaleDateString()}` : ""}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <h3 className="mb-1 mt-5 text-sm font-bold">Journey log</h3>
      <ol className={`space-y-0.5 text-xs ${k.sub}`} data-testid="archive-log">
        {log.length === 0 ? <li>Nothing yet. Open an app and start exploring.</li> : log.map((d) => <li key={d.id}>✔ {d.title} <span className="opacity-60">({new Date(unlocked[d.id]).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })})</span></li>)}
      </ol>
      <div className="mt-5 border-t border-black/10 pt-3">
        {!confirm ? (
          <button data-testid="archive-reset" onClick={() => setConfirm(true)} className={`flex items-center gap-1.5 text-xs underline ${k.sub}`}><RotateCcw size={12} />Reset all progress</button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs"><span>Erase every discovery?</span><button data-testid="archive-reset-confirm" onClick={() => { reset(); setConfirm(false); }} className={k.btn}>Yes, reset</button><button onClick={() => setConfirm(false)} className={k.chip}>Cancel</button></div>
        )}
      </div>
    </div>
  );
}
