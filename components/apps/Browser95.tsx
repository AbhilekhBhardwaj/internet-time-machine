"use client";
import { ArrowLeft, ArrowRight, Home, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GUESTS } from "@/lib/content";
import { sfx } from "@/lib/sound";
import { useOs } from "@/store/os";
import { isArr, usePersisted } from "../hooks";
import { useGuests } from "./Apps95";

const HOME = "www.pixelgarden.web";
export const normUrl = (s: string) => s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
type Go = (u: string) => void;

const A = ({ to, go, children }: { to: string; go: Go; children: React.ReactNode }) => (
  <a href={`http://${to}`} onClick={(e) => { e.preventDefault(); go(to); }} className="text-[#0000ee] underline visited:text-[#551a8b]">{children}</a>
);
const Under = () => <div className="mx-auto my-2 w-fit border-y-[6px] border-dashed border-[#e6b800] bg-[#ffe66d] px-4 py-1 text-xs font-bold text-black">🚧 UNDER CONSTRUCTION 🚧</div>;

/* ---- The Pixel Garden ---- */
const FLOWERS = ["", "🌱", "🌷", "🌻", "🌹", "🌼"];
function Garden({ go }: { go: Go }) {
  const [plot, setPlot] = usePersisted<number[]>("garden", Array(40).fill(0), (v): v is number[] => isArr<number>(v) && v.length === 40);
  const [visits, setVisits] = usePersisted<number>("visits95", 0, (v): v is number => typeof v === "number");
  const counted = useRef(false);
  useEffect(() => { if (!counted.current) { counted.current = true; setVisits((v) => v + 1); } }, [setVisits]);
  return (
    <div className="min-h-full p-3 text-center" style={{ fontFamily: "'Times New Roman', serif", background: "#e8ffe8" }} data-testid="site-garden">
      <div className="rainbow95 mx-auto mb-2 h-2" />
      <h1 className="text-3xl font-bold text-[#006400]" style={{ fontFamily: "Georgia, serif" }}>🌻 Welcome to The Pixel Garden 🌻</h1>
      <p className="overflow-hidden text-sm text-[#800000]"><span className="marquee95">~*~ New this week: the garden below is INTERACTIVE!!! Click a plot to plant, water and pick! ~*~</span></p>
      <Under />
      <div className="mx-auto grid w-fit grid-cols-8 gap-[2px] border-4 border-[#6b4f2a] bg-[#6b4f2a] p-[2px]" role="grid" aria-label="Garden plot">
        {plot.map((c, i) => <button key={i} data-testid={`plot-${i}`} aria-label={`Plot ${i + 1}: ${c ? "planted" : "empty"}`} onClick={() => { sfx.click(); setPlot((p) => p.map((x, k) => (k === i ? (x + 1) % FLOWERS.length : x))); }} className="grid h-8 w-8 place-items-center bg-[#8a6a3a] text-lg hover:bg-[#a07f48]">{FLOWERS[c]}</button>)}
      </div>
      <p className="mt-1 text-xs text-neutral-600" data-testid="garden-count">{plot.filter(Boolean).length} / 40 plots planted · click again to grow</p>
      <hr className="my-3 border-[#006400]" />
      <p className="text-sm">Visit my other pages: <A to="www.webdirectory.web" go={go}>Retro Web Directory</A> · <A to="www.cyberguestbook.web" go={go}>Guestbook</A> · <A to="www.daveshotlist.web" go={go}>Dave&apos;s Hotlist</A></p>
      <p className="mt-3 text-sm">You are visitor number <span className="mono inline-block bg-black px-1 text-lg text-[#0f0]" data-testid="visitor-count">{String(1337 + visits).padStart(6, "0")}</span></p>
      <p className="mt-2 text-[11px] text-neutral-500">Best viewed in Web Navigator 2.0 at 640×480 · This page last updated 08/24/95</p>
    </div>
  );
}

/* ---- Retro Web Directory ---- */
const DIR = [
  { cat: "Arts & Fun", sites: [{ t: "The Pixel Garden", u: HOME, d: "A garden you can actually plant." }, { t: "Dave's Cool Links", u: "www.daveshotlist.web", d: "Hotlist of the finest links." }] },
  { cat: "Community", sites: [{ t: "Cyber Guestbook", u: "www.cyberguestbook.web", d: "Say hi to strangers." }] },
  { cat: "Computers & Internet", sites: [{ t: "Retro Web Directory", u: "www.webdirectory.web", d: "You are here." }] },
];
function Directory({ go }: { go: Go }) {
  const [q, setQ] = useState("");
  const rows = DIR.flatMap((c) => c.sites.map((s) => ({ ...s, cat: c.cat }))).filter((s) => !q || `${s.t} ${s.d} ${s.cat}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-full bg-white p-3" style={{ fontFamily: "Arial, sans-serif" }} data-testid="site-directory">
      <div className="bg-[#000080] p-2 text-white"><span className="text-2xl font-black italic">Retro</span><span className="text-2xl font-black text-yellow-300">Web</span> <span className="text-xs">Directory of the World Wide Web</span></div>
      <form className="my-2 flex gap-1" onSubmit={(e) => e.preventDefault()}><input aria-label="Search the directory" data-testid="dir-search" value={q} onChange={(e) => setQ(e.target.value)} className="b95-field min-w-0 flex-1" placeholder="Search 4 whole websites…" /><button className="b95-btn">Search</button></form>
      <ul className="space-y-1.5 text-sm">{rows.map((s) => <li key={s.u}><b>{s.cat}:</b> <A to={s.u} go={go}>{s.t}</A> – {s.d}</li>)}{rows.length === 0 && <li className="text-neutral-500">No results. The web is still small.</li>}</ul>
      <p className="mt-6 text-center text-[10px] text-neutral-400">© 1995 Retro Web Directory · <A to="www.cyberguestbook.web" go={go}>Sign our guestbook</A> · Submit a site · <A to="www.basement.web" go={go}><span data-testid="hidden-dot" aria-label="Hidden link" className="inline-block px-1.5 text-neutral-300">·</span></A></p>
    </div>
  );
}

/* ---- Cyber Guestbook (site) ---- */
function GuestSite({ go }: { go: Go }) {
  const [mine] = useGuests();
  const open = useOs((s) => s.openApp);
  const rows = [...mine, ...GUESTS.map((g) => ({ ...g, date: "1995" }))].slice(0, 4);
  return (
    <div className="min-h-full bg-[#fff8dc] p-3 text-sm" data-testid="site-guestbook" style={{ fontFamily: "'Times New Roman', serif" }}>
      <h1 className="text-center text-2xl font-bold text-[#800000]">Cyber Guestbook</h1>
      <p className="text-center">The {rows.length} most recent visitors:</p>
      <ul className="mx-auto my-2 max-w-md space-y-1">{rows.map((g, i) => <li key={i} className="border border-[#c9a45a] bg-white p-1.5"><b>{g.name}</b>: {g.msg}</li>)}</ul>
      <p className="text-center"><button data-testid="site-sign" className="b95-btn" onClick={() => open("guestbook")}>Sign the Guestbook…</button></p>
      <p className="mt-3 text-center text-xs"><A to={HOME} go={go}>Back to The Pixel Garden</A></p>
    </div>
  );
}

/* ---- Dave's Hotlist ---- */
const FACTS = ["Did you know? The first banner ad appeared in 1994.", "Fact: A 14.4k modem downloads a floppy disk in about 15 minutes.", "Tip: Press Ctrl+D to bookmark. Your bookmarks list will become a monster.", "Hot: Someone is putting a coffee pot on the web. We'll watch it forever."];
function Hotlist({ go }: { go: Go }) {
  const [i, setI] = useState(-1);
  return (
    <div className="min-h-full bg-[#101040] p-3 text-center text-sm text-[#e0e0ff]" data-testid="site-hotlist" style={{ fontFamily: "'Comic Sans MS', 'Comic Neue', cursive" }}>
      <h1 className="text-2xl font-bold text-[#ffff66]">★ DAVE&apos;S COOL LINKS ★</h1>
      <p className="blink95 text-xs text-[#ff66ff]">NEW!!</p>
      <ul className="my-2 space-y-1"><li><A to={HOME} go={go}>The Pixel Garden</A> ★★★★★</li><li><A to="www.webdirectory.web" go={go}>Retro Web Directory</A> ★★★★</li><li><A to="www.cyberguestbook.web" go={go}>Cyber Guestbook</A> ★★★</li></ul>
      <button data-testid="hotlist-fact" className="b95-btn" onClick={() => setI((x) => (x + 1) % FACTS.length)}>Click for a surprise!</button>
      {i >= 0 && <p data-testid="hotlist-fact-text" className="mt-2 text-[#9dffb4]">{FACTS[i]}</p>}
      <p className="mt-3 text-[10px] text-[#8080c0]">Dave is not responsible for the content of other pages.</p>
    </div>
  );
}

/* ---- Hidden: The Basement ---- */
function Basement({ go }: { go: Go }) {
  const unlock = useOs((s) => s.unlock);
  useEffect(() => { unlock("hidden-site"); }, [unlock]);
  return (
    <div className="mono min-h-full bg-black p-4 text-[13px] text-[#33ff66]" data-testid="site-basement">
      <h1 className="mb-2 text-xl font-bold">THE BASEMENT</h1>
      <p>You weren&apos;t supposed to find this. No directory lists it. No search engine knows it. There is no counter, because nobody comes here.</p>
      <p className="mt-3">If you are the curious type, open <b>Notepad</b> and type the magic word from the old adventure games.</p>
      <p className="mt-1 text-[#1a9940]">(Hint: it has five letters, and it does nothing.)</p>
      <p className="mt-4"><A to={HOME} go={go}>← back upstairs</A></p>
    </div>
  );
}

const SITES: Record<string, React.ComponentType<{ go: Go }>> = {
  [HOME]: Garden,
  "www.webdirectory.web": Directory,
  "www.cyberguestbook.web": GuestSite,
  "www.daveshotlist.web": Hotlist,
  "www.basement.web": Basement,
};
const TITLES: Record<string, string> = { [HOME]: "The Pixel Garden", "www.webdirectory.web": "Retro Web Directory", "www.cyberguestbook.web": "Cyber Guestbook", "www.daveshotlist.web": "Dave's Cool Links", "www.basement.web": "The Basement" };

/* ---- Web Navigator ---- */
export function Browser95() {
  const online = useOs((s) => s.online), openApp = useOs((s) => s.openApp);
  const [hist, setHist] = useState<{ list: string[]; i: number }>({ list: [HOME], i: 0 });
  const [loading, setLoading] = useState(false);
  const [addr, setAddr] = useState(HOME);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const url = hist.list[hist.i];
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const load = (apply: () => void) => {
    setLoading(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { apply(); setLoading(false); }, 700);
  };
  const go: Go = (raw) => {
    const u = normUrl(raw) || HOME;
    sfx.click();
    setAddr(u);
    load(() => setHist((h) => ({ list: [...h.list.slice(0, h.i + 1), u], i: h.i + 1 })));
  };
  const back = () => { if (hist.i > 0) { setAddr(hist.list[hist.i - 1]); load(() => setHist((h) => ({ ...h, i: h.i - 1 }))); } };
  const fwd = () => { if (hist.i < hist.list.length - 1) { setAddr(hist.list[hist.i + 1]); load(() => setHist((h) => ({ ...h, i: h.i + 1 }))); } };
  const Site = SITES[url];

  return (
    <div className="flex h-full flex-col bg-[#c0c0c0]" data-testid="browser95">
      <div className="flex items-center gap-1 border-b border-[#808080] p-1">
        <button data-testid="b95-back" aria-label="Back" disabled={hist.i === 0} onClick={back} className="b95-btn flex !min-w-0 items-center gap-1 !px-2"><ArrowLeft size={14} />Back</button>
        <button data-testid="b95-forward" aria-label="Forward" disabled={hist.i >= hist.list.length - 1} onClick={fwd} className="b95-btn flex !min-w-0 items-center gap-1 !px-2"><ArrowRight size={14} />Forward</button>
        <button data-testid="b95-home" aria-label="Home" onClick={() => go(HOME)} className="b95-btn flex !min-w-0 items-center gap-1 !px-2"><Home size={14} />Home</button>
        <button data-testid="b95-reload" aria-label="Reload" onClick={() => load(() => {})} className="b95-btn !min-w-0 !px-2"><RotateCw size={14} /></button>
      </div>
      <form className="flex items-center gap-1 p-1" onSubmit={(e) => { e.preventDefault(); go(addr); }}>
        <label htmlFor="b95-addr" className="px-1">Address:</label>
        <input id="b95-addr" data-testid="b95-addr" value={addr} onChange={(e) => setAddr(e.target.value)} className="b95-field min-w-0 flex-1" spellCheck={false} />
        <button type="submit" data-testid="b95-go" className="b95-btn !min-w-0">Go</button>
        <div className={`b95-sunk grid h-8 w-8 shrink-0 place-items-center bg-white text-lg ${loading ? "animate-spin" : ""}`} aria-hidden data-testid="b95-throbber" data-loading={loading}>🌐</div>
      </form>
      <div className="b95-in mx-1 min-h-0 flex-1 overflow-auto bg-white" data-testid="b95-page" data-url={url} data-loading={loading}>
        {loading ? (
          <div className="grid h-full place-items-center text-center text-neutral-600"><div><div className="mb-2 animate-pulse text-3xl">⏳</div>Opening {addr}…<div className="b95-in mx-auto mt-2 h-3 w-48 overflow-hidden p-[2px]"><div className="h-full w-1/3 animate-[marquee_1s_linear_infinite] bg-[#000080]" /></div></div></div>
        ) : !online ? (
          <div className="p-6" data-testid="b95-offline"><h2 className="mb-2 text-lg font-bold">Cannot open the Internet site</h2><p className="mb-3">You are not connected to the Internet. A dial-up connection is required before Web Navigator can show you this page.</p><button data-testid="b95-connect" className="b95-btn" onClick={() => openApp("dialup")}>Connect…</button></div>
        ) : Site ? (
          <Site go={go} />
        ) : (
          <div className="p-6" data-testid="b95-404"><h2 className="mb-2 text-lg font-bold">The page cannot be found</h2><p className="mb-2">Web Navigator could not locate <b className="mono">{url}</b>. Check the address, or try the <A to="www.webdirectory.web" go={go}>Retro Web Directory</A>.</p><p className="text-xs text-neutral-500">Error 404: this server has gone to lunch.</p></div>
        )}
      </div>
      <div className="b95-sunk m-1 flex justify-between px-1.5 py-0.5 text-[11px]"><span data-testid="b95-status">{loading ? "Contacting host…" : online ? `Done · ${TITLES[url] ?? "Not found"}` : "Offline"}</span><span>{online ? "🌐 28.8 kbps" : "⚠ no connection"}</span></div>
    </div>
  );
}
