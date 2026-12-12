"use client";
import { Bookmark, ChevronLeft, Compass, Plus, Search, Send, Sparkles, Star, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ATLAS_SUGGESTIONS, TITLES, type Title } from "@/lib/content";
import { matchKb } from "@/lib/atlas";
import { ERAS, ERA_META, type Era } from "@/lib/eras";
import { sfx } from "@/lib/sound";
import { useOs } from "@/store/os";
import { isArr, usePersisted } from "../hooks";
import { SceneThumb, VideoPlayer } from "./CanvasVideo";

const md = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <strong key={i} className="font-semibold text-white">{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>));
const isStrs = (v: unknown): v is string[] => isArr<string>(v) && v.every((x) => typeof x === "string");

/* ============================ Atlas ============================ */
interface Msg { role: "user" | "ai"; text: string }
const AiAvatar = () => <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a78bfa] to-[#6366f1]"><Sparkles size={14} /></span>;

export function Assistant() {
  const unlock = useOs((s) => s.unlock);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "Hi, I'm **Atlas**. I know a little about how the internet changed from 1995 to today. Ask me anything, or tap a suggestion." }]);
  const [typing, setTyping] = useState<{ full: string; n: number } | null>(null);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, typing]);
  useEffect(() => {
    if (!typing) return;
    if (typing.n >= typing.full.length) {
      const full = typing.full;
      const id = setTimeout(() => { setMsgs((m) => [...m, { role: "ai", text: full }]); setTyping(null); }, 0);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setTyping({ ...typing, n: Math.min(typing.full.length, typing.n + 4) }), 16);
    return () => clearTimeout(id);
  }, [typing]);
  const ask = (q: string) => {
    const text = q.trim();
    if (!text || typing) return;
    sfx.click();
    const r = matchKb(text);
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setTyping({ full: r.text, n: 0 });
    unlock("ai-chat");
    if (r.secret) unlock(r.secret);
  };
  return (
    <div className="flex h-full flex-col" data-testid="assistant">
      <ul className="min-h-0 flex-1 space-y-3 overflow-auto p-4" data-testid="atlas-log">
        {msgs.map((m, i) => (
          <li key={i} data-role={m.role} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "ai" && <AiAvatar />}
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed ${m.role === "user" ? "bg-[#4f46e5] text-white" : "bg-white/[.07] text-white/80 ring-1 ring-white/10"}`}>{md(m.text)}</div>
          </li>
        ))}
        {typing && (
          <li className="flex gap-2.5"><AiAvatar />
            <div data-testid="atlas-typing" className="max-w-[85%] rounded-2xl bg-white/[.07] px-3.5 py-2.5 text-[14px] leading-relaxed text-white/80 ring-1 ring-white/10">{md(typing.full.slice(0, typing.n))}<span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-white/60 align-middle" /></div>
          </li>
        )}
        <div ref={end} />
      </ul>
      <div className="flex gap-2 overflow-x-auto px-4 pb-2">{ATLAS_SUGGESTIONS.map((s) => <button key={s} data-testid="atlas-suggestion" onClick={() => ask(s)} disabled={!!typing} className="shrink-0 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 disabled:opacity-40">{s}</button>)}</div>
      <form className="flex items-center gap-2 border-t border-white/10 p-3" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <input data-testid="atlas-input" aria-label="Ask Atlas" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about internet history…" className="min-w-0 flex-1 rounded-xl bg-white/[.06] px-4 py-3 text-sm outline-none ring-1 ring-white/10 placeholder:text-white/35 focus:ring-[#8b9bff]" />
        <button data-testid="atlas-send" aria-label="Send" disabled={!input.trim() || !!typing} className="grid h-11 w-11 place-items-center rounded-xl bg-[#6366f1] disabled:opacity-40"><Send size={16} /></button>
      </form>
    </div>
  );
}

/* ============================ Orbit ============================ */
interface Page { url: string; title: string; kw: string; snippet: string }
const PAGES: Page[] = [
  { url: "orbit://home", title: "New tab", kw: "", snippet: "" },
  { url: "kiln.dev/blog", title: "Why every website felt different in 1995", kw: "1995 websites design homepage blog handmade", snippet: "Before templates, every homepage was a one-off. Here is what we lost and what we gained." },
  { url: "wavefront.news", title: "Wavefront News", kw: "news headlines internet today", snippet: "Today's top stories from the open web." },
  { url: "orbit://timeline", title: "A timeline of the internet", kw: "history timeline eras 1995 2005 2015 2026", snippet: "Four eras in four taps. Travel to any of them." },
  { url: "orbit://about", title: "About Orbit", kw: "about browser orbit", snippet: "Orbit is a small browser living inside the time machine." },
];
const titleOf = (u: string) => PAGES.find((p) => p.url === u)?.title ?? (u.startsWith("orbit://search") ? `Search: ${decodeURIComponent(u.split("q=")[1] ?? "")}` : u === "orbit://bookmarks" ? "Bookmarks" : u.replace(/^error:\/\//, ""));

export function resolveOrbit(raw: string): string {
  const s = raw.trim();
  if (!s) return "orbit://home";
  const n = s.toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const hit = PAGES.find((p) => p.url === n || p.url === `orbit://${n}`);
  if (hit) return hit.url;
  if (n === "orbit://bookmarks") return n;
  if (/^orbit:\/\//.test(n)) return "orbit://about";
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(n)) return `error://${n}`;
  return `orbit://search?q=${encodeURIComponent(s)}`;
}

const NEWS: [string, string][] = [
  ["Local library reports surge in “how did people live before search”", "Librarians say visitors keep asking for the old encyclopedias, mostly to prove they were slow."],
  ["Dial-up hobbyists meet in person, immediately forget how to talk without lag", "The meetup featured a 56k handshake sound played on loop. Attendees cried a little."],
  ["Assistants now answer 40% of questions before you finish asking", "Researchers note the remaining 60% are about what to have for dinner."],
  ["The humble guestbook is back, says nobody", "A small number of makers are adding visitor counters to personal sites for fun."],
];
function News() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-2xl p-6" data-testid="orbit-news"><h1 className="mb-1 text-2xl font-semibold">Wavefront News</h1><p className="mb-4 text-xs text-white/40">Top stories · updated now</p>
      <ul className="space-y-2">{NEWS.map(([h, b], i) => <li key={i} className="rounded-xl bg-white/[.05] ring-1 ring-white/10"><button aria-expanded={open === i} data-testid={`news-${i}`} className="w-full p-4 text-left font-medium" onClick={() => setOpen(open === i ? null : i)}>{h}</button>{open === i && <p className="px-4 pb-4 text-sm text-white/60">{b}</p>}</li>)}</ul>
    </div>
  );
}

export function Browser26() {
  const unlock = useOs((s) => s.unlock), travel = useOs((s) => s.travel);
  const [tabs, setTabs] = useState([{ id: 1, url: "orbit://home" }]), [active, setActive] = useState(1), [seq, setSeq] = useState(2);
  const [bms, setBms] = usePersisted<string[]>("bookmarks26", [], isStrs);
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];
  const [input, setInput] = useState(""), [loading, setLoading] = useState(false), [yr, setYr] = useState<Era>(1995);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const shown = (u: string) => (u === "orbit://home" ? "" : u.replace(/^error:\/\//, ""));
  const go = (raw: string) => {
    const url = resolveOrbit(raw);
    sfx.click();
    setInput(shown(url));
    setTabs((t) => t.map((x) => (x.id === tab.id ? { ...x, url } : x)));
    setLoading(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLoading(false), 380);
  };
  const newTab = () => { const id = seq; setSeq(id + 1); setTabs((t) => [...t, { id, url: "orbit://home" }]); setActive(id); setInput(""); };
  const closeTab = (id: number) => {
    if (tabs.length === 1) { setTabs([{ id: tabs[0].id, url: "orbit://home" }]); setInput(""); return; }
    const rest = tabs.filter((t) => t.id !== id);
    setTabs(rest);
    if (active === id) { setActive(rest[0].id); setInput(shown(rest[0].url)); }
  };
  const url = tab.url, bm = bms.includes(url);
  const toggleBm = () => {
    if (url === "orbit://home" || url.startsWith("error://")) return;
    if (bm) setBms(bms.filter((b) => b !== url)); else { setBms([...bms, url]); unlock("bookmark"); }
  };
  const q = url.startsWith("orbit://search") ? decodeURIComponent(url.split("q=")[1] ?? "") : "";

  let page: React.ReactNode;
  if (url === "orbit://home") {
    page = (
      <div className="mx-auto max-w-xl px-5 py-10 text-center">
        <div className="mb-5 flex items-center justify-center gap-2 text-3xl font-light tracking-tight"><Compass className="text-[#8b9bff]" size={30} />Orbit</div>
        <form onSubmit={(e) => { e.preventDefault(); go((new FormData(e.currentTarget).get("q") as string) ?? ""); }} className="flex items-center gap-2 rounded-full bg-white/[.07] px-4 py-3 ring-1 ring-white/10 focus-within:ring-[#8b9bff]"><Search size={16} className="text-white/40" /><input name="q" data-testid="orbit-home-search" aria-label="Search the web" placeholder="Search or type a URL" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/35" /></form>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{PAGES.slice(1, 5).map((p) => <button key={p.url} data-testid={`orbit-tile-${p.url}`} onClick={() => go(p.url)} className="rounded-xl bg-white/[.05] p-3 text-left text-xs ring-1 ring-white/10 hover:bg-white/10"><span className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#6366f1] to-[#22d3ee] text-sm font-bold">{p.title[0]}</span><span className="line-clamp-2 text-white/80">{p.title}</span></button>)}</div>
      </div>
    );
  } else if (url.startsWith("orbit://search")) {
    const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    const res = PAGES.slice(1).filter((p) => toks.some((t) => `${p.title} ${p.kw}`.toLowerCase().includes(t)));
    page = (
      <div className="mx-auto max-w-2xl p-5" data-testid="orbit-results"><p className="mb-4 text-xs text-white/40">{res.length} local results for “{q}”</p>
        <ul className="space-y-5">{res.map((p) => <li key={p.url}><div className="text-xs text-white/40">{p.url}</div><button data-testid="orbit-result" onClick={() => go(p.url)} className="text-left text-lg text-[#8b9bff] hover:underline">{p.title}</button><p className="text-sm text-white/60">{p.snippet}</p></li>)}</ul>
        {res.length === 0 && <p className="text-white/50">No results. Try “1995”, “news” or “timeline”.</p>}</div>
    );
  } else if (url === "kiln.dev/blog") {
    page = (
      <article className="mx-auto max-w-2xl p-6 text-[15px] leading-relaxed text-white/75" data-testid="orbit-article"><p className="text-xs uppercase tracking-widest text-[#8b9bff]">kiln.dev · essay</p><h1 className="my-2 text-3xl font-semibold leading-tight text-white">Why every website felt different in 1995</h1><p className="mb-4 text-sm text-white/40">9 min read</p>
        <p className="mb-4">In 1995 a homepage was a place you built, not a profile you filled in. It had a background tile, a counter, a guestbook and an animated mailbox, because you could. Nobody had told us what a website should look like yet.</p>
        <h2 className="mb-2 mt-6 text-xl font-semibold text-white">What we lost</h2><p className="mb-4">Weirdness. When every page runs on the same templates, the web becomes a good-looking shopping mall. Personal sites were more like hand-painted shopfronts: wobbly, specific and occasionally unforgettable.</p>
        <h2 className="mb-2 mt-6 text-xl font-semibold text-white">What we gained</h2><p>Speed, accessibility and reach. A page that once took a minute to load now arrives before you finish the click. The trick is keeping some of the hand-built spirit in it.</p>
        <button onClick={() => travel(1995)} className="mt-6 rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15">Visit 1995 →</button></article>
    );
  } else if (url === "wavefront.news") {
    page = <News />;
  } else if (url === "orbit://timeline") {
    page = (
      <div className="mx-auto max-w-2xl p-6" data-testid="orbit-timeline"><h1 className="mb-4 text-2xl font-semibold">A timeline of the internet</h1>
        <div className="mb-4 flex gap-2">{ERAS.map((y) => <button key={y} data-testid={`tl-${y}`} aria-pressed={yr === y} onClick={() => setYr(y)} className={`flex-1 rounded-xl py-2 text-sm font-semibold ${yr === y ? "bg-[#6366f1]" : "bg-white/[.06] hover:bg-white/10"}`}>{y}</button>)}</div>
        <div className="rounded-2xl bg-white/[.05] p-5 ring-1 ring-white/10"><div className="text-4xl font-black text-[#8b9bff]">{yr}</div><div className="text-lg font-semibold">{ERA_META[yr].name}</div><p className="mt-1 text-white/60">{ERA_META[yr].blurb}</p>{yr !== 2026 && <button onClick={() => travel(yr)} className="mt-4 rounded-full bg-gradient-to-r from-[#6366f1] to-[#22d3ee] px-4 py-2 text-sm font-semibold">Travel to {yr}</button>}</div></div>
    );
  } else if (url === "orbit://bookmarks") {
    page = (
      <div className="mx-auto max-w-xl p-6" data-testid="orbit-bookmarks"><h1 className="mb-4 text-2xl font-semibold">Bookmarks</h1>
        {bms.length === 0 ? <p className="text-white/50">No bookmarks yet. Click the star in the address bar.</p> : <ul className="space-y-2">{bms.map((b) => <li key={b} className="flex items-center gap-2 rounded-xl bg-white/[.05] px-3 py-2"><button className="flex-1 text-left" onClick={() => go(b)}>{titleOf(b)}<span className="block text-xs text-white/40">{b}</span></button><button aria-label={`Remove bookmark ${titleOf(b)}`} onClick={() => setBms(bms.filter((x) => x !== b))}><X size={16} /></button></li>)}</ul>}</div>
    );
  } else if (url === "orbit://about") {
    page = <div className="mx-auto max-w-xl p-8 text-white/70"><h1 className="mb-2 text-2xl font-semibold text-white">About Orbit</h1><p>A tiny browser that lives inside the time machine. Tabs, bookmarks and search all work, but only over a handful of pages.</p></div>;
  } else {
    page = <div className="mx-auto max-w-md p-10 text-center" data-testid="orbit-error"><div className="mb-2 text-5xl">🛰️</div><h1 className="text-xl font-semibold">Can&apos;t reach this page</h1><p className="mt-2 text-sm text-white/50">{url.replace("error://", "")} isn&apos;t part of this timeline. Try one of the pages on the New Tab screen.</p><button onClick={() => go("orbit://home")} className="mt-4 rounded-full bg-white/10 px-4 py-2 text-sm">New tab</button></div>;
  }

  return (
    <div className="flex h-full flex-col" data-testid="orbit">
      <div className="flex items-end gap-1 overflow-x-auto bg-black/30 px-2 pt-1.5" role="tablist">
        {tabs.map((t) => (
          <div key={t.id} role="tab" aria-selected={t.id === active} data-testid={`orbit-tab-${t.id}`} className={`flex min-w-[96px] max-w-[170px] items-center gap-1 rounded-t-lg px-2.5 py-1.5 text-xs ${t.id === active ? "bg-[#12151f]" : "bg-white/[.04] hover:bg-white/[.08]"}`}>
            <button className="min-w-0 flex-1 truncate text-left" onClick={() => { setActive(t.id); setInput(shown(t.url)); }}>{titleOf(t.url)}</button>
            <button aria-label={`Close tab ${titleOf(t.url)}`} onClick={() => closeTab(t.id)} className="opacity-50 hover:opacity-100"><X size={12} /></button>
          </div>
        ))}
        <button data-testid="orbit-newtab" aria-label="New tab" onClick={newTab} className="mb-1 grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-white/10"><Plus size={15} /></button>
      </div>
      <form className="flex items-center gap-2 bg-[#12151f] px-2 py-1.5" onSubmit={(e) => { e.preventDefault(); go(input); }}>
        <button type="button" aria-label="Home" onClick={() => go("orbit://home")} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><ChevronLeft size={16} /></button>
        <input data-testid="orbit-omnibox" aria-label="Address bar" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search or enter address" spellCheck={false} className="min-w-0 flex-1 rounded-full bg-white/[.06] px-4 py-2 text-sm outline-none ring-1 ring-white/10 focus:ring-[#8b9bff]" />
        <button type="button" data-testid="orbit-bookmark" aria-pressed={bm} aria-label={bm ? "Remove bookmark" : "Bookmark this page"} onClick={toggleBm} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><Star size={16} className={bm ? "fill-amber-300 text-amber-300" : ""} /></button>
        <button type="button" aria-label="Bookmarks" data-testid="orbit-bookmarks-btn" onClick={() => go("orbit://bookmarks")} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><Bookmark size={16} /></button>
      </form>
      <div className="flex gap-1 overflow-x-auto border-b border-white/5 bg-[#12151f] px-2 pb-1.5" data-testid="orbit-bar">{bms.length === 0 && <span className="px-1 py-0.5 text-xs text-white/30">Press ☆ to bookmark a page. Bookmarks show up here.</span>}{bms.map((b) => <button key={b} onClick={() => go(b)} className="shrink-0 rounded-md px-2 py-0.5 text-xs text-white/60 hover:bg-white/10">★ {titleOf(b).slice(0, 22)}</button>)}</div>
      <div className="relative min-h-0 flex-1 overflow-auto bg-[#0c0f18]" data-testid="orbit-page" data-url={url}>{loading && <div className="absolute inset-x-0 top-0 h-0.5 animate-pulse bg-gradient-to-r from-[#6366f1] to-[#22d3ee]" />}{page}</div>
    </div>
  );
}

/* ============================ Reel (streaming) ============================ */
const Poster = ({ t, className = "" }: { t: Title; className?: string }) => (
  <div className={`relative overflow-hidden rounded-xl ${className}`} style={{ background: `linear-gradient(160deg, hsl(${t.hue} 70% 45%), hsl(${t.hue} 60% 12%))` }}>
    <SceneThumb scene={t.scene} className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-screen" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 p-2.5"><div className="text-sm font-bold leading-tight">{t.title}</div><div className="text-[10px] text-white/60">{t.genre} · {t.year}</div></div>
  </div>
);
function Row({ label, items, pick }: { label: string; items: Title[]; pick: (id: string) => void }) {
  return (
    <section className="px-5 pt-5"><h3 className="mb-2 text-sm font-semibold text-white/80">{label}</h3>
      <ul className="flex gap-3 overflow-x-auto pb-2">{items.map((t) => <li key={t.id} className="shrink-0"><button data-testid={`title-${t.id}`} aria-label={`${t.title} details`} onClick={() => pick(t.id)} className="block transition hover:scale-[1.04]"><Poster t={t} className="aspect-[2/3] w-[120px]" /></button></li>)}</ul></section>
  );
}
export function Streaming() {
  const unlock = useOs((s) => s.unlock);
  const [sel, setSel] = useState<string | null>(null), [playing, setPlaying] = useState(false);
  const [list, setList] = usePersisted<string[]>("mylist", [], isStrs);
  const [seen, setSeen] = usePersisted<string[]>("continue", [], isStrs);
  const t = TITLES.find((x) => x.id === sel);
  if (t && playing) {
    return (
      <div className="flex h-full flex-col bg-black" data-testid="reel-player">
        <div className="flex items-center gap-2 px-3 py-2"><button data-testid="reel-close" aria-label="Back to details" onClick={() => setPlaying(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><ChevronLeft /></button><b>{t.title}</b></div>
        <VideoPlayer scene={t.scene} title={t.title} variant="2026" className="min-h-0 flex-1" onPlay={() => { unlock("stream-play"); if (!seen.includes(t.id)) setSeen([t.id, ...seen]); }} />
      </div>
    );
  }
  if (t) {
    return (
      <div className="@container flex h-full flex-col" data-testid="reel-detail">
        <div className="flex items-center gap-2 px-3 py-2"><button data-testid="reel-back" aria-label="Back to browse" onClick={() => setSel(null)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><ChevronLeft /></button><span className="text-sm text-white/60">Back</span></div>
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto p-5 @xl:flex-row">
          <Poster t={t} className="aspect-[2/3] w-[160px] shrink-0 self-center @xl:w-[220px] @xl:self-start" />
          <div className="min-w-0 flex-1"><h2 className="text-3xl font-semibold tracking-tight" data-testid="reel-title">{t.title}</h2><p className="mt-1 text-sm text-white/50">{t.genre} · {t.year} · {t.runtime}</p><p className="mt-4 leading-relaxed text-white/75">{t.synopsis}</p><p className="mt-3 text-sm text-white/50">Starring {t.cast.join(", ")}</p>
            <div className="mt-6 flex gap-3"><button data-testid="reel-play" onClick={() => setPlaying(true)} className="rounded-full bg-white px-6 py-2.5 text-sm font-bold text-black hover:bg-white/90">▶ Play</button><button data-testid="reel-list" aria-pressed={list.includes(t.id)} onClick={() => setList(list.includes(t.id) ? list.filter((x) => x !== t.id) : [...list, t.id])} className="rounded-full border border-white/20 px-5 py-2.5 text-sm hover:bg-white/10">{list.includes(t.id) ? "✓ In My List" : "+ My List"}</button></div></div>
        </div>
      </div>
    );
  }
  const rows = Array.from(new Set(TITLES.map((x) => x.row)));
  const hero = TITLES[0];
  const mine = Array.from(new Set([...seen, ...list])).map((id) => TITLES.find((x) => x.id === id)).filter((x): x is Title => !!x);
  return (
    <div className="h-full overflow-auto" data-testid="reel">
      <button data-testid="reel-hero" onClick={() => setSel(hero.id)} className="relative block h-[220px] w-full overflow-hidden text-left" style={{ background: `linear-gradient(120deg, hsl(${hero.hue} 70% 35%), #05060d)` }}>
        <SceneThumb scene={hero.scene} className="absolute inset-0 h-full w-full object-cover opacity-50" /><div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6"><div className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8b9bff]">Featured</div><div className="text-4xl font-semibold tracking-tight">{hero.title}</div><div className="mt-1 max-w-sm text-sm text-white/65">{hero.synopsis}</div></div>
      </button>
      {mine.length > 0 && <Row label="Continue watching & My List" items={mine} pick={setSel} />}
      {rows.map((r) => <Row key={r} label={r} items={TITLES.filter((x) => x.row === r)} pick={setSel} />)}
    </div>
  );
}
