"use client";
import { Bookmark, ChevronLeft, ChevronRight, Heart, MessageCircle, Search, TrendingUp } from "lucide-react";
import { useState } from "react";
import { FEED, PHOTOS, TOPICS, VIDEOS, VIDEO_CATS, type Comment, type FeedPost } from "@/lib/content";
import { useOs } from "@/store/os";
import { isArr, isObj, usePersisted } from "../hooks";
import { PhotoArt } from "./PhotoArt";
import { SceneThumb, VideoPlayer } from "./CanvasVideo";

const isStrArr = (v: unknown): v is string[] => isArr<string>(v) && v.every((x) => typeof x === "string");
const isCm = (v: unknown): v is Record<string, Comment[]> => isObj<Record<string, Comment[]>>(v);
const Avatar = ({ name, color, size = 40 }: { name: string; color: string; size?: number }) => <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>{name[0]}</span>;

/* ============================ Loop (feed) ============================ */
const isPosts = (v: unknown): v is FeedPost[] => isArr<FeedPost>(v) && v.every((p) => p && typeof p.id === "string" && typeof p.text === "string");
export function Feed() {
  const unlock = useOs((s) => s.unlock);
  const [mine, setMine] = usePersisted<FeedPost[]>("feed-posts", [], isPosts);
  const [liked, setLiked] = usePersisted<string[]>("feed-liked", [], isStrArr);
  const [saved, setSaved] = usePersisted<string[]>("feed-saved", [], isStrArr);
  const [cm, setCm] = usePersisted<Record<string, Comment[]>>("feed-comments", {}, isCm);
  const [tab, setTab] = useState<"home" | "saved">("home"), [text, setText] = useState(""), [openC, setOpenC] = useState<string | null>(null), [ctext, setCtext] = useState("");
  const all = [...mine, ...FEED];
  const shown = tab === "saved" ? all.filter((p) => saved.includes(p.id)) : all;
  const like = (id: string) => { const on = liked.includes(id); setLiked(on ? liked.filter((x) => x !== id) : [...liked, id]); if (!on) unlock("feed-like"); };
  const post = () => {
    if (!text.trim()) return;
    setMine((m) => [{ id: `me${m.length + 1}-${text.length}`, user: "You", handle: "@you", text: text.trim().slice(0, 280), likes: 0, comments: [], when: "now", color: "#1da1f2" }, ...m]);
    setText(""); setTab("home"); unlock("feed-post");
  };
  return (
    <div className="flex h-full flex-col bg-[#e6ecf0]" data-testid="feed">
      <div className="flex border-b bg-white">{(["home", "saved"] as const).map((t) => <button key={t} data-testid={`feed-tab-${t}`} aria-pressed={tab === t} onClick={() => setTab(t)} className={`flex-1 py-2.5 text-sm font-semibold capitalize ${tab === t ? "border-b-2 border-[#1da1f2] text-[#1da1f2]" : "text-neutral-500"}`}>{t === "saved" ? `Saved (${saved.length})` : "Home"}</button>)}</div>
      <div className="min-h-0 flex-1 overflow-auto">
        <div className="m-3 rounded-lg bg-white p-3 shadow-sm">
          <div className="flex gap-3"><Avatar name="You" color="#1da1f2" /><textarea data-testid="feed-compose" aria-label="What's happening?" value={text} onChange={(e) => setText(e.target.value)} placeholder="What's happening?" rows={2} maxLength={280} className="flex-1 resize-none text-[15px] outline-none" /></div>
          <div className="mt-2 flex items-center justify-end gap-3 text-xs text-neutral-400"><span>{280 - text.length}</span><button data-testid="feed-post" disabled={!text.trim()} onClick={post} className="rounded-full bg-[#1da1f2] px-4 py-1.5 text-sm font-bold text-white disabled:opacity-40">Post</button></div>
        </div>
        {shown.length === 0 && <p className="p-8 text-center text-sm text-neutral-500">Nothing saved yet. Tap the bookmark on a post.</p>}
        <ul className="space-y-2 px-3 pb-3">
          {shown.map((p) => {
            const isLiked = liked.includes(p.id), comments = [...(cm[p.id] ?? []), ...p.comments];
            return (
              <li key={p.id} data-testid={`post-${p.id}`} className="rounded-lg bg-white p-3 shadow-sm">
                <div className="flex gap-3"><Avatar name={p.user} color={p.color} />
                  <div className="min-w-0 flex-1"><div className="text-sm"><b>{p.user}</b> <span className="text-neutral-400">{p.handle} · {p.when}</span></div><p className="mt-0.5 break-words text-[15px] leading-snug">{p.text}</p>
                    <div className="mt-2 flex gap-5 text-sm text-neutral-500">
                      <button data-testid={`like-${p.id}`} aria-pressed={isLiked} aria-label={isLiked ? "Unlike" : "Like"} onClick={() => like(p.id)} className={`flex items-center gap-1.5 ${isLiked ? "text-[#e0245e]" : "hover:text-[#e0245e]"}`}><Heart size={17} className={isLiked ? "fill-current" : ""} /><span data-testid={`likes-${p.id}`}>{p.likes + (isLiked ? 1 : 0)}</span></button>
                      <button data-testid={`comment-toggle-${p.id}`} aria-label="Comments" onClick={() => setOpenC(openC === p.id ? null : p.id)} className="flex items-center gap-1.5 hover:text-[#1da1f2]"><MessageCircle size={17} />{comments.length}</button>
                      <button data-testid={`save-${p.id}`} aria-pressed={saved.includes(p.id)} aria-label={saved.includes(p.id) ? "Unsave" : "Save"} onClick={() => setSaved(saved.includes(p.id) ? saved.filter((x) => x !== p.id) : [...saved, p.id])} className={`flex items-center gap-1.5 ${saved.includes(p.id) ? "text-[#1da1f2]" : "hover:text-[#1da1f2]"}`}><Bookmark size={17} className={saved.includes(p.id) ? "fill-current" : ""} /></button>
                    </div>
                    {openC === p.id && (
                      <div className="mt-2 border-t pt-2">
                        <ul className="space-y-1 text-sm">{comments.map((c, i) => <li key={i}><b>{c.u}</b> {c.t}</li>)}</ul>
                        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!ctext.trim()) return; setCm((x) => ({ ...x, [p.id]: [{ u: "You", t: ctext.trim().slice(0, 200) }, ...(x[p.id] ?? [])] })); setCtext(""); }}><input data-testid={`comment-input-${p.id}`} aria-label="Write a comment" value={ctext} onChange={(e) => setCtext(e.target.value)} placeholder="Reply…" className="min-w-0 flex-1 rounded-full bg-neutral-100 px-3 py-1.5 text-sm outline-none" /><button className="text-sm font-bold text-[#1da1f2]">Send</button></form>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ============================ Lumen (photos) ============================ */
export function Photos() {
  const unlock = useOs((s) => s.unlock);
  const [liked, setLiked] = usePersisted<string[]>("photo-liked", [], isStrArr);
  const [cm, setCm] = usePersisted<Record<string, Comment[]>>("photo-comments", {}, isCm);
  const [tab, setTab] = useState<"explore" | "profile">("explore"), [sel, setSel] = useState<number | null>(null), [text, setText] = useState("");
  const photo = sel === null ? null : PHOTOS[sel];
  const grid = (list: typeof PHOTOS) => (
    <ul className="grid grid-cols-3 gap-0.5 sm:gap-1">{list.map((p) => <li key={p.id}><button data-testid={`photo-${p.id}`} aria-label={`Open photo: ${p.caption}`} onClick={() => setSel(PHOTOS.indexOf(p))} className="group relative block aspect-square w-full overflow-hidden"><PhotoArt kind={p.kind} className="h-full w-full transition group-hover:scale-105" />{liked.includes(p.id) && <Heart size={14} className="absolute bottom-1 right-1 fill-white text-white drop-shadow" />}</button></li>)}</ul>
  );
  if (photo) {
    const comments = [...(cm[photo.id] ?? []), ...photo.comments], isLiked = liked.includes(photo.id);
    return (
      <div className="@container flex h-full flex-col bg-white" data-testid="photo-detail">
        <div className="flex items-center gap-2 border-b px-2 py-1.5"><button data-testid="photo-back" aria-label="Back to grid" onClick={() => setSel(null)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-neutral-100"><ChevronLeft /></button><b className="flex-1">{photo.by}</b><button aria-label="Previous photo" onClick={() => setSel((sel! + PHOTOS.length - 1) % PHOTOS.length)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-neutral-100"><ChevronLeft size={18} /></button><button aria-label="Next photo" onClick={() => setSel((sel! + 1) % PHOTOS.length)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-neutral-100"><ChevronRight size={18} /></button></div>
        <div className="flex min-h-0 flex-1 flex-col overflow-auto @xl:flex-row">
          <PhotoArt kind={photo.kind} className="aspect-square w-full shrink-0 @xl:h-full @xl:w-[55%]" />
          <div className="flex min-w-0 flex-1 flex-col p-3">
            <p className="text-sm"><b>{photo.by}</b> {photo.caption}</p>
            <button data-testid="photo-like" aria-pressed={isLiked} onClick={() => setLiked(isLiked ? liked.filter((x) => x !== photo.id) : [...liked, photo.id])} className={`my-2 flex w-fit items-center gap-1.5 text-sm font-semibold ${isLiked ? "text-[#e0245e]" : "text-neutral-600"}`}><Heart size={20} className={isLiked ? "fill-current" : ""} /><span data-testid="photo-likes">{photo.likes + (isLiked ? 1 : 0)}</span> likes</button>
            <ul className="min-h-[3rem] flex-1 space-y-1 overflow-auto text-sm">{comments.map((c, i) => <li key={i}><b>{c.u}</b> {c.t}</li>)}{comments.length === 0 && <li className="text-neutral-400">Be the first to comment.</li>}</ul>
            <form className="mt-2 flex gap-2 border-t pt-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; setCm((x) => ({ ...x, [photo.id]: [{ u: "You", t: text.trim().slice(0, 200) }, ...(x[photo.id] ?? [])] })); setText(""); unlock("photo-comment"); }}><input data-testid="photo-comment" aria-label="Add a comment" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" className="min-w-0 flex-1 text-sm outline-none" /><button data-testid="photo-post" className="text-sm font-bold text-[#e64a19]">Post</button></form>
          </div>
        </div>
      </div>
    );
  }
  const likedPhotos = PHOTOS.filter((p) => liked.includes(p.id));
  return (
    <div className="flex h-full flex-col bg-white" data-testid="photos">
      <div className="flex items-center gap-3 border-b px-3 py-2"><span className="text-xl font-black tracking-tight text-[#e64a19]" style={{ fontFamily: "'Segoe Script','Brush Script MT',cursive" }}>Lumen</span><div className="flex flex-1 justify-end gap-1">{(["explore", "profile"] as const).map((t) => <button key={t} data-testid={`photos-tab-${t}`} aria-pressed={tab === t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1 text-sm capitalize ${tab === t ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"}`}>{t}</button>)}</div></div>
      <div className="min-h-0 flex-1 overflow-auto">
        {tab === "explore" ? grid(PHOTOS) : (
          <div className="p-4"><div className="mb-4 flex items-center gap-4"><Avatar name="You" color="#e64a19" size={72} /><div><div className="text-lg font-bold">you</div><div className="text-sm text-neutral-500">{likedPhotos.length} liked · {Object.values(cm).reduce((n, l) => n + l.length, 0)} comments</div></div></div><h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-neutral-400">Liked photos</h3>{likedPhotos.length ? grid(likedPhotos) : <p className="py-8 text-center text-sm text-neutral-500">Photos you like show up here.</p>}</div>
        )}
      </div>
    </div>
  );
}

/* ============================ Playlist (video) ============================ */
export function VideoPlatform() {
  const [q, setQ] = useState(""), [cat, setCat] = useState("All"), [cur, setCur] = useState(VIDEOS[0].id), [subs, setSubs] = usePersisted<string[]>("video-subs", [], isStrArr);
  const v = VIDEOS.find((x) => x.id === cur)!;
  const list = VIDEOS.filter((x) => (cat === "All" || x.cat === cat) && (!q || `${x.title} ${x.channel}`.toLowerCase().includes(q.toLowerCase())));
  const sub = subs.includes(v.channel);
  return (
    <div className="@container flex h-full flex-col bg-[#f1f1f1]" data-testid="video15">
      <div className="flex items-center gap-3 border-b bg-white px-3 py-2"><span className="text-lg font-black"><span className="rounded bg-[#f12b2b] px-1.5 py-0.5 text-white">▶</span> Playlist</span><label className="flex flex-1 items-center gap-2 rounded-full border bg-neutral-50 px-3 py-1"><Search size={15} className="text-neutral-400" /><input data-testid="v15-search" aria-label="Search videos" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label></div>
      <div className="flex gap-2 overflow-x-auto border-b bg-white px-3 py-1.5">{VIDEO_CATS.map((c) => <button key={c} data-testid={`v15-cat-${c}`} aria-pressed={cat === c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${cat === c ? "bg-neutral-900 text-white" : "bg-neutral-200 hover:bg-neutral-300"}`}>{c}</button>)}</div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3 @3xl:flex-row">
        <div className="min-w-0 flex-1">
          <VideoPlayer key={v.id} scene={v.scene} title={v.title} variant="2015" className="aspect-video w-full overflow-hidden rounded-lg" />
          <h2 className="mt-2 text-lg font-semibold leading-snug" data-testid="v15-title">{v.title}</h2>
          <div className="mt-1 flex items-center gap-3"><Avatar name={v.channel} color="#f12b2b" size={36} /><div className="flex-1"><div className="text-sm font-semibold">{v.channel}</div><div className="text-xs text-neutral-500">{v.views} views</div></div><button data-testid="v15-sub" aria-pressed={sub} onClick={() => setSubs(sub ? subs.filter((s) => s !== v.channel) : [...subs, v.channel])} className={`rounded-sm px-4 py-2 text-sm font-semibold uppercase ${sub ? "bg-neutral-200 text-neutral-600" : "bg-[#cc0000] text-white"}`}>{sub ? "Subscribed" : "Subscribe"}</button></div>
          <p className="mt-2 rounded bg-white p-3 text-sm text-neutral-700">{v.desc}</p>
        </div>
        <aside className="shrink-0 @3xl:w-[290px]" data-testid="v15-recs">
          <h3 className="mb-2 text-sm font-semibold text-neutral-500">{q || cat !== "All" ? `Results (${list.length})` : "Up next"}</h3>
          <ul className="space-y-2">{list.filter((x) => x.id !== cur).map((x) => <li key={x.id}><button data-testid={`v15-video-${x.id}`} onClick={() => setCur(x.id)} className="flex w-full gap-2 text-left"><SceneThumb scene={x.scene} className="aspect-video w-[140px] shrink-0 rounded" /><span className="min-w-0"><b className="line-clamp-2 text-sm leading-tight">{x.title}</b><span className="block text-xs text-neutral-500">{x.channel}</span><span className="block text-xs text-neutral-500">{x.views} views</span></span></button></li>)}{list.filter((x) => x.id !== cur).length === 0 && <li className="text-sm text-neutral-500">No videos match.</li>}</ul>
        </aside>
      </div>
    </div>
  );
}

/* ============================ Pulse (trending) ============================ */
export function Trending() {
  const unlock = useOs((s) => s.unlock);
  const [q, setQ] = useState(""), [topic, setTopic] = useState<string | null>(null), [follow, setFollow] = usePersisted<string[]>("topic-follow", [], isStrArr);
  const t = TOPICS.find((x) => x.id === topic);
  const list = TOPICS.filter((x) => !q || `${x.tag} ${x.blurb}`.toLowerCase().includes(q.replace(/^#/, "").toLowerCase()));
  if (t) {
    const related = FEED.filter((p) => p.text.toLowerCase().includes(t.tag.slice(1).toLowerCase()));
    const fol = follow.includes(t.id);
    return (
      <div className="flex h-full flex-col bg-white" data-testid="topic-detail">
        <div className="flex items-center gap-2 border-b px-2 py-1.5"><button data-testid="topic-back" aria-label="Back to trending" onClick={() => setTopic(null)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-neutral-100"><ChevronLeft /></button><b className="flex-1">{t.tag}</b><button data-testid="topic-follow" aria-pressed={fol} onClick={() => setFollow(fol ? follow.filter((x) => x !== t.id) : [...follow, t.id])} className={`rounded-full px-4 py-1.5 text-sm font-bold ${fol ? "border text-neutral-600" : "bg-[#1da1f2] text-white"}`}>{fol ? "Following" : "Follow"}</button></div>
        <div className="min-h-0 flex-1 overflow-auto p-4">
          <h2 className="text-2xl font-bold text-[#1da1f2]">{t.tag}</h2><p className="text-sm text-neutral-500">{t.count}</p><p className="my-3">{t.blurb}</p>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">Related posts</h3>
          <ul className="space-y-2">{[...related.map((p) => ({ user: p.user, text: p.text })), ...t.posts.map((x, i) => ({ user: ["@alex", "@jamie", "@sam"][i % 3], text: x }))].map((p, i) => <li key={i} data-testid="topic-post" className="flex gap-3 rounded-lg border p-3"><Avatar name={p.user.replace("@", "")} color="#1da1f2" size={34} /><div><b className="text-sm">{p.user}</b><p className="text-sm">{p.text}</p></div></li>)}</ul>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col bg-white" data-testid="trending">
      <div className="border-b p-3"><label className="flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-2"><Search size={16} className="text-neutral-400" /><input data-testid="trend-search" aria-label="Search topics" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label></div>
      <div className="min-h-0 flex-1 overflow-auto">
        <h2 className="flex items-center gap-2 px-4 pt-3 text-lg font-bold"><TrendingUp size={20} className="text-[#1da1f2]" />Trending now</h2>
        <ul>{list.map((x, i) => <li key={x.id}><button data-testid={`topic-${x.id}`} onClick={() => { setTopic(x.id); unlock("trend-open"); }} className="flex w-full items-center gap-3 border-b px-4 py-3 text-left hover:bg-neutral-50"><span className="w-5 text-sm text-neutral-400">{i + 1}</span><span className="flex-1"><b className="block text-[#1da1f2]">{x.tag}</b><span className="text-xs text-neutral-500">{x.count} · {x.blurb}</span></span><ChevronRight size={16} className="text-neutral-300" /></button></li>)}{list.length === 0 && <li className="p-8 text-center text-sm text-neutral-500">No topics match “{q}”.</li>}</ul>
      </div>
    </div>
  );
}
