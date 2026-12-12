"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { useEffect } from "react";
import { archiveIdFor } from "@/lib/apps";
import { getDiscovery, progress } from "@/lib/discoveries";
import { sfx } from "@/lib/sound";
import { useOs, type Toast } from "@/store/os";

function ToastItem({ t }: { t: Toast }) {
  const dismiss = useOs((s) => s.dismissToast), era = useOs((s) => s.era), unlocked = useOs((s) => s.unlocked), open = useOs((s) => s.openApp);
  const d = getDiscovery(t.discoveryId);
  useEffect(() => { sfx.chime(); const id = setTimeout(() => dismiss(t.id), 4800); return () => clearTimeout(id); }, [t.id, dismiss]);
  if (!d) return null;
  const p = progress(unlocked);
  const skin = era === 1995 ? "b95 text-black rounded-none" : era === 2005 ? "rounded-lg border-2 border-[#0a3fc7] bg-gradient-to-b from-[#fffbe0] to-[#f4e8a0] text-[#3a2a00] shadow-xl" : era === 2015 ? "rounded-lg bg-white text-neutral-800 shadow-2xl ring-1 ring-black/5" : "glass rounded-2xl text-white";
  return (
    <motion.button layout initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} data-testid="toast" data-discovery={d.id}
      onClick={() => { open(archiveIdFor(era)); dismiss(t.id); }} className={`pointer-events-auto flex w-[min(340px,92vw)] items-start gap-3 p-3 text-left ${skin}`}>
      <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${era === 1995 ? "bg-[#000080] text-yellow-300" : "bg-gradient-to-br from-amber-300 to-orange-500 text-white"}`}><Trophy size={18} /></span>
      <span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-widest opacity-60">Discovery unlocked · {p.allDone}/{p.all}</span><span className="block text-sm font-bold">{d.title}</span><span className="block text-xs opacity-75">{d.desc}</span></span>
    </motion.button>
  );
}

export function Toasts() {
  const toasts = useOs((s) => s.toasts), mobile = useOs((s) => s.isMobile);
  return (
    <div className={`pointer-events-none fixed z-[9000] flex flex-col gap-2 ${mobile ? "left-1/2 top-14 -translate-x-1/2 items-center" : "right-3 top-3 items-end"}`} aria-live="polite" data-testid="toasts">
      <AnimatePresence>{toasts.map((t) => <ToastItem key={t.id} t={t} />)}</AnimatePresence>
    </div>
  );
}
