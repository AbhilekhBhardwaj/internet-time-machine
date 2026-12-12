"use client";
import { AnimatePresence, motion } from "framer-motion";
import { PartyPopper } from "lucide-react";
import { useEffect, useState } from "react";
import { archiveIdFor } from "@/lib/apps";
import { DISCOVERIES } from "@/lib/discoveries";
import { useOs } from "@/store/os";

export function Completion() {
  const show = useOs((s) => s.showCompletion), close = useOs((s) => s.closeCompletion), open = useOs((s) => s.openApp), era = useOs((s) => s.era), unlocked = useOs((s) => s.unlocked);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!show) return;
    // Wait for the final achievement toast to be seen; opening it from the archive is instant.
    const id = setTimeout(() => setReady(true), useOs.getState().toasts.length > 0 ? 1800 : 0);
    return () => { clearTimeout(id); setReady(false); };
  }, [show]);
  const bonus = DISCOVERIES.filter((d) => d.bonus && unlocked[d.id]).length;
  return (
    <AnimatePresence>
      {show && ready && (
        <motion.div role="dialog" aria-label="Journey complete" data-testid="completion" className="fixed inset-0 z-[9800] grid place-items-center overflow-hidden bg-black/85 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {Array.from({ length: 40 }, (_, i) => <span key={i} className="pointer-events-none absolute -top-6 h-3 w-2 rounded-sm" style={{ left: `${(i * 37) % 100}%`, background: ["#22d3ee", "#a78bfa", "#fbbf24", "#f472b6", "#34d399"][i % 5], animation: `fall ${3 + (i % 5) * 0.7}s ${(i % 10) * 0.25}s linear infinite` }} />)}
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-gradient-to-b from-[#12162a] to-[#080a14] p-8 text-center text-white shadow-2xl">
            <PartyPopper className="mx-auto mb-3 text-amber-300" size={44} />
            <h2 className="text-2xl font-black tracking-wide sm:text-3xl">YOU&apos;VE SEEN IT ALL</h2>
            <p className="mt-3 text-sm text-white/70">Dial-up screeches, glossy buttons, endless feeds and an assistant that answers back. You travelled across thirty years of the internet and found everything hiding in it.</p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-xl bg-white/5 p-3"><div className="text-2xl font-black text-cyan-300">4</div>eras visited</div><div className="rounded-xl bg-white/5 p-3"><div className="text-2xl font-black text-violet-300">{Object.keys(unlocked).length}</div>discoveries</div><div className="rounded-xl bg-white/5 p-3"><div className="text-2xl font-black text-amber-300">{bonus}</div>bonus secrets</div></div>
            <p className="mt-5 text-xs italic text-white/45">&ldquo;Before the algorithm, there was the internet.&rdquo;</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button data-testid="completion-continue" onClick={close} className="rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 px-6 py-2.5 text-sm font-bold text-black">Keep exploring</button>
              <button onClick={() => { close(); open(archiveIdFor(era)); }} className="rounded-full border border-white/20 px-6 py-2.5 text-sm hover:bg-white/10">Open the archive</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
