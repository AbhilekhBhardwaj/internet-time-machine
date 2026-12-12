"use client";
import { ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CLIPS, FORUM_CATS, FRIENDS, POSTS, THREADS, type Comment, type Post } from "@/lib/content";
import { TRACKS, createMusicPlayer, type MusicPlayer } from "@/lib/sound";
import { useOs } from "@/store/os";
import { fmtNum, isArr, isObj, usePersisted } from "../hooks";
import { SceneThumb, VideoPlayer } from "./CanvasVideo";

const isComments = (v: unknown): v is Record<string, Comment[]> => isObj<Record<string, Comment[]>>(v);
const isNumMap = (v: unknown): v is Record<string, number> => isObj<Record<string, number>>(v);

/* ============================ ClipVault ============================ */
export function ClipVault() {
  const unlock = useOs((s) => s.unlock);
  const [cur, setCur] = useState(CLIPS[0].id), [q, setQ] = useState("");
  const [extra, setExtra] = usePersisted<Record<string, Comment[]>>("clip-comments", {}, isComments);
  const [bump, setBump] = usePersisted<Record<string, number>>("clip-views", {}, isNumMap);
  const [rate, setRate] = usePersisted<Record<string, number>>("clip-rating", {}, isNumMap);
  const [text, setText] = useState("");
  const clip = CLIPS.find((c) => c.id === cur)!;
  const list = CLIPS.filter((c) => c.id !== cur && (!q || `${c.title} ${c.by} ${c.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  const comments = [...(extra[cur] ?? []), ...clip.comments];
  const post = () => { if (!text.trim()) return; setExtra((e) => ({ ...e, [cur]: [{ u: "You", t: text.trim().slice(0, 200) }, ...(e[cur] ?? [])] })); setText(""); };
  return (
    <div className="@container flex h-full flex-col bg-white" style={{ fontFamily: "Verdana, Tahoma, sans-serif", fontSize: 12 }} data-testid="clipvault">
      <div className="flex items-center gap-3 bg-gradient-to-b from-[#f4f4f4] to-[#d8d8d8] px-3 py-1.5 border-b border-[#aaa]">
        <span className="text-xl font-black italic text-[#c4161c]">Clip<span className="rounded bg-[#c4161c] px-1 text-white">Vault</span></span>
        <form className="flex flex-1 gap-1" onSubmit={(e) => e.preventDefault()}><input aria-label="Search clips" data-testid="cv-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 rounded border border-[#999] px-1.5 py-0.5" /><button className="lu-btn">Search</button></form>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3 @2xl:flex-row">
        <div className="min-w-0 flex-1">
          <h2 className="mb-1 text-base font-bold text-[#0033cc]" data-testid="cv-title">{clip.title}</h2>
          <VideoPlayer key={clip.id} scene={clip.scene} title={clip.title} variant="2005" className="aspect-[4/3] max-h-[300px] w-full border border-[#777]" onPlay={() => { unlock("video-watch"); setBump((b) => ({ ...b, [cur]: (b[cur] ?? 0) + 1 })); }} />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <span>From: <b className="text-[#0033cc]">{clip.by}</b> · <span data-testid="cv-views">{fmtNum(clip.views + (bump[cur] ?? 0))}</span> views</span>
            <span className="flex items-center" aria-label="Rate this clip">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRate((r) => ({ ...r, [cur]: n }))}><Star size={16} className={n <= (rate[cur] ?? 0) ? "fill-[#f5a623] text-[#f5a623]" : "text-[#aaa]"} /></button>)}</span>
          </div>
          <p className="mt-1">{clip.desc}</p>
          <p className="mt-1 text-[#666]">Tags: {clip.tags.map((t) => <span key={t} className="mr-1 text-[#0033cc] underline">{t}</span>)}</p>
          <h3 className="mt-3 border-b border-[#ccc] font-bold">Comments ({comments.length})</h3>
          <form className="my-2 flex gap-1" onSubmit={(e) => { e.preventDefault(); post(); }}><input data-testid="cv-comment" aria-label="Add a comment" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" className="min-w-0 flex-1 rounded border border-[#999] px-1.5 py-1" maxLength={200} /><button data-testid="cv-post" className="glossy !py-0.5">Post</button></form>
          <ul className="space-y-1.5">{comments.map((c, i) => <li key={i} className="rounded bg-[#eef3fb] px-2 py-1"><b className="text-[#0033cc]">{c.u}</b>: {c.t}</li>)}</ul>
        </div>
        <aside className="shrink-0 @2xl:w-[210px]">
          <h3 className="mb-1 font-bold">Related Videos</h3>
          <ul className="grid grid-cols-2 gap-2 @2xl:grid-cols-1">{list.map((c) => <li key={c.id}><button data-testid={`cv-clip-${c.id}`} onClick={() => setCur(c.id)} className="flex w-full gap-2 text-left hover:bg-[#eef3fb]"><SceneThumb scene={c.scene} className="h-[45px] w-[80px] shrink-0 border border-[#888]" /><span className="min-w-0"><b className="line-clamp-2 text-[11px] text-[#0033cc]">{c.title}</b><span className="block text-[10px] text-[#666]">{fmtNum(c.views)} views</span></span></button></li>)}{list.length === 0 && <li className="text-[#666]">No matching videos.</li>}</ul>
        </aside>
      </div>
    </div>
  );
}

/* ============================ Blog ============================ */
const isPosts = (v: unknown): v is Post[] => isArr<Post>(v) && v.every((p) => p && typeof p.id === "string" && typeof p.title === "string" && Array.isArray(p.body));
export function Blog() {
  const unlock = useOs((s) => s.unlock);
  const [mine, setMine] = usePersisted<Post[]>("blog-posts", [], isPosts);
  const [extra, setExtra] = usePersisted<Record<string, Comment[]>>("blog-comments", {}, isComments);
  const all = [...mine, ...POSTS];
  const [id, setId] = useState(all[0].id), [compose, setCompose] = useState(false), [c, setC] = useState("");
  const [f, setF] = useState({ title: "", mood: "happy", music: TRACKS[0].title, body: "" }), [err, setErr] = useState("");
  const idx = Math.max(0, all.findIndex((p) => p.id === id)), post = all[idx];
  const publish = () => {
    if (!f.title.trim() || !f.body.trim()) { setErr("Give your post a title and some text."); return; }
    const np: Post = { id: `u${mine.length + 1}-${f.title.length}-${f.body.length}`, title: f.title.trim().slice(0, 80), date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), mood: f.mood, music: f.music, body: f.body.trim().split(/\n+/), comments: [] };
    setMine((m) => [np, ...m]); setId(np.id); setCompose(false); setErr(""); setF({ title: "", mood: "happy", music: TRACKS[0].title, body: "" }); unlock("blog-publish");
  };
  const comments = [...(extra[post.id] ?? []), ...post.comments];
  return (
    <div className="@container flex h-full flex-col @xl:flex-row" style={{ fontFamily: "Verdana, Tahoma, sans-serif", fontSize: 12, background: "#0b0b2a url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ccircle cx='8' cy='12' r='1' fill='%23fff' opacity='.6'/%3E%3Ccircle cx='40' cy='34' r='1.2' fill='%23aaf' opacity='.6'/%3E%3Ccircle cx='22' cy='52' r='.8' fill='%23fff' opacity='.5'/%3E%3C/svg%3E\")" }} data-testid="blog">
      <aside className="shrink-0 border-b border-[#5a5acc] bg-[#14144a]/90 p-3 text-[#cfd2ff] @xl:w-[190px] @xl:border-b-0 @xl:border-r">
        <div className="mb-2 text-lg font-bold text-[#ffd966]">Static Dreams</div>
        <p className="mb-2 text-[11px]">A blog by <b>Max</b>. Mood: <i>{POSTS[0].mood}</i>. Listening to: <i>{POSTS[0].music}</i></p>
        <button data-testid="blog-new" className="glossy orange mb-2 w-full" onClick={() => setCompose(true)}>✎ New Post</button>
        <h3 className="mb-1 font-bold text-[#ffd966]">Archive</h3>
        <ul className="max-h-[120px] space-y-1 overflow-auto @xl:max-h-none">{all.map((p) => <li key={p.id}><button data-testid={`blog-entry-${p.id}`} onClick={() => { setId(p.id); setCompose(false); }} className={`text-left hover:underline ${p.id === post.id && !compose ? "font-bold text-white" : ""}`}>» {p.title}</button></li>)}</ul>
      </aside>
      <main className="min-w-0 flex-1 overflow-auto p-3">
        {compose ? (
          <form className="rounded border-2 border-[#5a5acc] bg-[#f3f3ff] p-3 text-black" onSubmit={(e) => { e.preventDefault(); publish(); }} data-testid="blog-compose">
            <h2 className="mb-2 text-base font-bold text-[#222288]">Write a new entry</h2>
            <label className="block">Title<input data-testid="blog-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="mt-0.5 w-full rounded border border-[#888] px-1.5 py-1" maxLength={80} /></label>
            <div className="my-2 flex gap-3"><label>Mood <select value={f.mood} onChange={(e) => setF({ ...f, mood: e.target.value })} className="rounded border border-[#888]">{["happy", "sleepy", "nostalgic", "angry", "creative", "bored"].map((m) => <option key={m}>{m}</option>)}</select></label><label>Music <select value={f.music} onChange={(e) => setF({ ...f, music: e.target.value })} className="rounded border border-[#888]">{TRACKS.map((t) => <option key={t.title}>{t.title}</option>)}</select></label></div>
            <label className="block">Entry<textarea data-testid="blog-body" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} rows={7} className="mt-0.5 w-full rounded border border-[#888] px-1.5 py-1" /></label>
            {err && <p role="alert" className="mt-1 text-red-700">{err}</p>}
            <div className="mt-2 flex gap-2"><button data-testid="blog-publish" className="glossy green">Publish</button><button type="button" className="lu-btn" onClick={() => setCompose(false)}>Cancel</button></div>
          </form>
        ) : (
          <article className="rounded border-2 border-[#5a5acc] bg-[#f3f3ff] p-4 text-black" data-testid="blog-post">
            <h2 className="text-xl font-bold text-[#222288]" data-testid="blog-post-title">{post.title}</h2>
            <p className="mb-3 text-[11px] text-[#666]">{post.date} · mood: {post.mood} · ♪ {post.music}</p>
            {post.body.map((p, i) => <p key={i} className="mb-2 leading-relaxed">{p}</p>)}
            <div className="my-3 flex justify-between border-y border-[#bbb] py-1.5"><button disabled={idx >= all.length - 1} onClick={() => setId(all[idx + 1].id)} className="lu-btn flex items-center gap-1 disabled:opacity-40" data-testid="blog-prev"><ChevronLeft size={13} />Older</button><button disabled={idx === 0} onClick={() => setId(all[idx - 1].id)} className="lu-btn flex items-center gap-1 disabled:opacity-40" data-testid="blog-next">Newer<ChevronRight size={13} /></button></div>
            <h3 className="font-bold">Comments ({comments.length})</h3>
            <ul className="my-1 space-y-1">{comments.map((cm, i) => <li key={i} className="rounded bg-white px-2 py-1"><b className="text-[#222288]">{cm.u}</b>: {cm.t}</li>)}</ul>
            <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); if (!c.trim()) return; setExtra((x) => ({ ...x, [post.id]: [{ u: "You", t: c.trim().slice(0, 200) }, ...(x[post.id] ?? [])] })); setC(""); }}><input aria-label="Leave a comment" data-testid="blog-comment" value={c} onChange={(e) => setC(e.target.value)} placeholder="Leave a comment…" className="min-w-0 flex-1 rounded border border-[#888] px-1.5 py-1" /><button className="glossy">Post</button></form>
          </article>
        )}
      </main>
    </div>
  );
}

/* ============================ WaveAmp ============================ */
export function WaveAmp() {
  const unlock = useOs((s) => s.unlock);
  const [i, setI] = useState(0), [playing, setPlaying] = useState(false), [vol, setVol] = useState(0.7), [elapsed, setElapsed] = useState(0);
  const player = useRef<MusicPlayer | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const get = () => (player.current ??= createMusicPlayer());
  useEffect(() => () => { player.current?.dispose(); player.current = null; }, []);
  const iRef = useRef(0), elRef = useRef(0);
  const select = (n: number) => { iRef.current = n; elRef.current = 0; setI(n); setElapsed(0); };
  const play = (n: number) => { get().play(n); select(n); setPlaying(true); unlock("music-play"); };
  const next = (d: number) => { const n = (i + d + TRACKS.length) % TRACKS.length; if (playing) play(n); else select(n); };
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      elRef.current += 1;
      if (elRef.current >= 30) { const n = (iRef.current + 1) % TRACKS.length; player.current?.play(n); iRef.current = n; elRef.current = 0; setI(n); setElapsed(0); }
      else setElapsed(elRef.current);
    }, 1000);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const c = canvas.current?.getContext("2d");
      if (c) {
        c.fillStyle = "#000"; c.fillRect(0, 0, 120, 40);
        const an = player.current?.analyser();
        if (an && playing) {
          const d = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d);
          for (let b = 0; b < 20; b++) { const v = d[b + 1] / 255; c.fillStyle = v > 0.7 ? "#ff5050" : v > 0.4 ? "#ffd040" : "#40ff60"; c.fillRect(b * 6, 40 - v * 40, 5, v * 40); }
        } else { c.fillStyle = "#154"; for (let b = 0; b < 20; b++) c.fillRect(b * 6, 38, 5, 2); }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const tr = TRACKS[i];
  const mm = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const btn = "grid h-8 w-10 place-items-center rounded-sm border border-[#555] bg-gradient-to-b from-[#6a6a78] to-[#2e2e38] text-[#dfe] hover:brightness-125 active:brightness-75";
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#3a3a48] to-[#1c1c24] p-2 text-[#9bf7b5]" data-testid="waveamp" data-playing={playing} style={{ fontFamily: "Tahoma, sans-serif" }}>
      <div className="flex gap-2 rounded border border-[#111] bg-black p-2 shadow-[inset_0_0_10px_#020]">
        <canvas ref={canvas} width={120} height={40} className="h-10 w-[120px]" aria-label="Spectrum analyser" data-testid="wa-spectrum" />
        <div className="min-w-0 flex-1"><div className="overflow-hidden whitespace-nowrap text-sm font-bold"><span className={playing ? "marquee95" : ""} data-testid="wa-title">{i + 1}. {tr.artist} - {tr.title}</span></div><div className="mono text-lg" data-testid="wa-time">{mm(elapsed)}</div><div className="text-[10px] opacity-70">{tr.bpm} BPM · synthesised live</div></div>
      </div>
      <div className="my-2 flex items-center gap-1">
        <button className={btn} aria-label="Previous track" data-testid="wa-prev" onClick={() => next(-1)}><SkipBack size={14} /></button>
        <button className={btn} aria-label={playing ? "Pause" : "Play"} data-testid="wa-play" onClick={() => { if (playing) { get().pause(); setPlaying(false); } else play(i); }}>{playing ? <Pause size={14} /> : <Play size={14} />}</button>
        <button className={btn} aria-label="Next track" data-testid="wa-next" onClick={() => next(1)}><SkipForward size={14} /></button>
        <label className="ml-2 flex flex-1 items-center gap-1.5 text-[11px]">VOL<input data-testid="wa-volume" aria-label="Volume" type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => { const v = Number(e.target.value); setVol(v); get().setVolume(v); }} className="flex-1 accent-[#40ff60]" /></label>
      </div>
      <ul className="min-h-0 flex-1 overflow-auto rounded border border-[#111] bg-black p-1 text-[12px]" data-testid="wa-playlist">
        {TRACKS.map((t, n) => <li key={t.title}><button data-testid={`wa-track-${n}`} onClick={() => play(n)} className={`flex w-full justify-between px-1.5 py-1 text-left ${n === i ? "bg-[#1b4a2a] text-white" : "hover:bg-[#12261a]"}`}><span>{n + 1}. {t.artist} - {t.title}</span><span className="opacity-60">0:30</span></button></li>)}
      </ul>
    </div>
  );
}

/* ============================ BoardZone ============================ */
export function Forum() {
  const unlock = useOs((s) => s.unlock);
  const [replies, setReplies] = usePersisted<Record<string, Comment[]>>("forum-replies", {}, isComments);
  const [view, setView] = useState<{ cat?: string; thread?: string }>({});
  const [text, setText] = useState("");
  const cat = FORUM_CATS.find((c) => c.id === view.cat), thread = THREADS.find((t) => t.id === view.thread);
  const crumb = (
    <div className="bg-[#d3e0f6] px-3 py-1.5 text-[11px]" data-testid="forum-crumbs">
      <button className="text-[#0033cc] underline" onClick={() => setView({})}>BoardZone</button>
      {cat && <> » <button className="text-[#0033cc] underline" onClick={() => setView({ cat: cat.id })}>{cat.name}</button></>}
      {thread && <> » <b>{thread.title}</b></>}
    </div>
  );
  const posts = thread ? [...thread.replies, ...(replies[thread.id] ?? [])] : [];
  return (
    <div className="flex h-full flex-col bg-white" style={{ fontFamily: "Verdana, Tahoma, sans-serif", fontSize: 12 }} data-testid="forum">
      <div className="lu-menu-head px-3 py-2 text-base font-bold">BoardZone <span className="text-[11px] font-normal opacity-80">· the friendliest forums on the web</span></div>
      {crumb}
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {!cat && !thread && (
          <table className="w-full border border-[#8aa5d8] text-left"><thead className="bg-[#2f71cd] text-white"><tr><th className="p-1.5">Forum</th><th className="w-16 p-1.5">Threads</th></tr></thead><tbody>
            {FORUM_CATS.map((c, n) => <tr key={c.id} className={n % 2 ? "bg-[#f0f5fd]" : "bg-white"}><td className="p-1.5"><button data-testid={`forum-cat-${c.id}`} className="text-sm font-bold text-[#0033cc] underline" onClick={() => setView({ cat: c.id })}>{c.name}</button><div className="text-[11px] text-[#555]">{c.desc}</div></td><td className="p-1.5">{THREADS.filter((t) => t.cat === c.id).length}</td></tr>)}
          </tbody></table>
        )}
        {cat && !thread && (
          <table className="w-full border border-[#8aa5d8] text-left"><thead className="bg-[#2f71cd] text-white"><tr><th className="p-1.5">Topic</th><th className="w-16 p-1.5">Replies</th><th className="w-16 p-1.5">Views</th></tr></thead><tbody>
            {THREADS.filter((t) => t.cat === cat.id).map((t, n) => <tr key={t.id} className={n % 2 ? "bg-[#f0f5fd]" : "bg-white"}><td className="p-1.5"><button data-testid={`forum-thread-${t.id}`} className="font-bold text-[#0033cc] underline" onClick={() => setView({ cat: cat.id, thread: t.id })}>{t.pinned ? "📌 " : ""}{t.title}</button><div className="text-[11px] text-[#555]">by {t.by}</div></td><td className="p-1.5">{t.replies.length + (replies[t.id]?.length ?? 0)}</td><td className="p-1.5">{fmtNum(t.views)}</td></tr>)}
          </tbody></table>
        )}
        {thread && (
          <div data-testid="forum-thread">
            <h2 className="mb-2 text-base font-bold text-[#0d2b6b]">{thread.title}</h2>
            <ul className="space-y-2">{posts.map((p, i) => <li key={i} className="flex gap-2 border border-[#8aa5d8]"><div className="w-24 shrink-0 bg-[#d3e0f6] p-2 text-center"><div className="mx-auto mb-1 grid h-10 w-10 place-items-center rounded bg-gradient-to-br from-[#5b9bff] to-[#1f5bd6] text-lg font-bold text-white">{p.u[0].toUpperCase()}</div><b className="text-[11px]">{p.u}</b></div><p className="flex-1 p-2" data-testid="forum-post">{p.t}</p></li>)}</ul>
            <form className="mt-3" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; setReplies((r) => ({ ...r, [thread.id]: [...(r[thread.id] ?? []), { u: "You", t: text.trim().slice(0, 400) }] })); setText(""); unlock("forum-reply"); }}>
              <label className="block font-bold" htmlFor="fr">Post a reply</label>
              <textarea id="fr" data-testid="forum-reply-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="my-1 w-full rounded border border-[#888] p-1.5" maxLength={400} />
              <button data-testid="forum-reply-submit" className="glossy">Post Reply</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================ MySpot Profile ============================ */
interface Prof { name: string; mood: string; about: string; song: string; avatar: number; wall: Comment[] }
const AVATARS = [["😎", "#ff7a7a"], ["🐱", "#ffcf6a"], ["👾", "#8be08b"], ["🎸", "#8ec3ff"], ["🦄", "#d8a2ff"], ["🌻", "#ffb347"]] as const;
const DEF: Prof = { name: "You", mood: "curious", about: "Hi!! This is my page. I like music, computers and staying up too late. Leave a comment and I'll add you back.", song: TRACKS[2].title, avatar: 0, wall: [{ u: "Admin Alex", t: "Welcome to MySpot! Your first friend is me." }] };
const isProf = (v: unknown): v is Prof => isObj<Prof>(v) && typeof (v as Prof).name === "string" && typeof (v as Prof).about === "string" && Array.isArray((v as Prof).wall);
export function Profile() {
  const unlock = useOs((s) => s.unlock);
  const [prof, setProf] = usePersisted<Prof>("profile", DEF, isProf);
  const [edit, setEdit] = useState(false), [draft, setDraft] = useState(prof), [c, setC] = useState("");
  const av = AVATARS[prof.avatar % AVATARS.length];
  const save = () => {
    const changed = JSON.stringify({ ...draft, wall: [] }) !== JSON.stringify({ ...prof, wall: [] });
    setProf({ ...draft, name: draft.name.trim() || "You", wall: prof.wall }); setEdit(false);
    if (changed) unlock("profile-edit");
  };
  return (
    <div className="@container h-full overflow-auto bg-[#fff0f7]" style={{ fontFamily: "Verdana, Tahoma, sans-serif", fontSize: 12 }} data-testid="profile">
      <div className="bg-[#ff6aa6] px-3 py-1.5 font-bold text-white">MySpot <span className="text-[11px] font-normal">· a place for friends</span><span className="float-right text-[11px]">Home | Browse | Mail | <b>Profile</b></span></div>
      <div className="flex flex-col gap-3 p-3 @xl:flex-row">
        <div className="shrink-0 @xl:w-[200px]">
          <h2 className="text-lg font-bold text-[#c2185b]" data-testid="profile-name">{prof.name}</h2>
          <div className="my-1 grid aspect-square w-[130px] place-items-center rounded border-2 border-[#ff6aa6] text-6xl" style={{ background: av[1] }} data-testid="profile-avatar">{av[0]}</div>
          <p className="text-[11px]">Mood: <b data-testid="profile-mood">{prof.mood}</b></p>
          <p className="text-[11px]">♪ <b>{prof.song}</b></p>
          <button data-testid="profile-edit" className="glossy mt-2" onClick={() => { setDraft(prof); setEdit(true); }}>Edit Profile</button>
          <div className="mt-3 rounded border border-[#ff6aa6] bg-white p-2 text-[11px]"><b>Contacting {prof.name}</b><br />Send message · Add to friends · Forward to friend</div>
        </div>
        <div className="min-w-0 flex-1">
          {edit ? (
            <form className="rounded border-2 border-[#ff6aa6] bg-white p-3" data-testid="profile-form" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <h3 className="mb-2 font-bold text-[#c2185b]">Edit your profile</h3>
              <label className="block">Display name<input data-testid="pf-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={24} className="mt-0.5 w-full rounded border border-[#888] px-1.5 py-1" /></label>
              <label className="mt-2 block">Mood<input data-testid="pf-mood" value={draft.mood} onChange={(e) => setDraft({ ...draft, mood: e.target.value })} maxLength={24} className="mt-0.5 w-full rounded border border-[#888] px-1.5 py-1" /></label>
              <label className="mt-2 block">Profile song<select value={draft.song} onChange={(e) => setDraft({ ...draft, song: e.target.value })} className="mt-0.5 w-full rounded border border-[#888] px-1 py-1">{TRACKS.map((t) => <option key={t.title}>{t.title}</option>)}</select></label>
              <label className="mt-2 block">About me<textarea data-testid="pf-about" value={draft.about} onChange={(e) => setDraft({ ...draft, about: e.target.value })} rows={4} maxLength={400} className="mt-0.5 w-full rounded border border-[#888] p-1.5" /></label>
              <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label="Avatar">{AVATARS.map(([e, bg], n) => <button type="button" key={n} role="radio" aria-checked={draft.avatar === n} aria-label={`Avatar ${n + 1}`} data-testid={`pf-avatar-${n}`} onClick={() => setDraft({ ...draft, avatar: n })} className={`grid h-10 w-10 place-items-center rounded text-2xl ${draft.avatar === n ? "ring-2 ring-[#c2185b]" : ""}`} style={{ background: bg }}>{e}</button>)}</div>
              <div className="mt-3 flex gap-2"><button data-testid="pf-save" className="glossy green">Save</button><button type="button" className="lu-btn" onClick={() => setEdit(false)}>Cancel</button></div>
            </form>
          ) : (
            <>
              <section className="rounded border border-[#ff6aa6] bg-white"><h3 className="bg-[#ffd0e4] px-2 py-1 font-bold text-[#c2185b]">About me</h3><p className="p-2" data-testid="profile-about">{prof.about}</p></section>
              <section className="mt-3 rounded border border-[#ff6aa6] bg-white"><h3 className="bg-[#ffd0e4] px-2 py-1 font-bold text-[#c2185b]">Top 8 Friends</h3><ul className="grid grid-cols-4 gap-2 p-2 text-center text-[11px]">{FRIENDS.map((f, n) => <li key={f}><div className="mx-auto mb-0.5 grid h-10 w-10 place-items-center rounded text-lg" style={{ background: AVATARS[n % 6][1] }}>{AVATARS[n % 6][0]}</div>{f}</li>)}</ul></section>
              <section className="mt-3 rounded border border-[#ff6aa6] bg-white"><h3 className="bg-[#ffd0e4] px-2 py-1 font-bold text-[#c2185b]">Comments ({prof.wall.length})</h3>
                <form className="flex gap-1 p-2" onSubmit={(e) => { e.preventDefault(); if (!c.trim()) return; setProf({ ...prof, wall: [{ u: "You", t: c.trim().slice(0, 200) }, ...prof.wall] }); setC(""); }}><input aria-label="Write on your wall" value={c} onChange={(e) => setC(e.target.value)} placeholder="Write something on your wall…" className="min-w-0 flex-1 rounded border border-[#888] px-1.5 py-1" /><button className="glossy">Post</button></form>
                <ul className="space-y-1 p-2 pt-0">{prof.wall.map((w, n) => <li key={n} className="rounded bg-[#fff0f7] px-2 py-1"><b>{w.u}</b>: {w.t}</li>)}</ul></section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
