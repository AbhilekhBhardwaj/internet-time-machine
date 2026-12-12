import { Archive, Bomb, BookOpen, Camera, Clapperboard, Compass, FileText, Film, Globe, MessageCircle, MessagesSquare, Music, PenLine, Phone, Play, Sparkles, Terminal, TrendingUp, User, type LucideIcon } from "lucide-react";
import type { Era } from "@/lib/eras";

const PAL: Record<string, string> = { k: "#000", w: "#fff", g: "#c0c0c0", d: "#808080", b: "#2020c8", l: "#58b0ff", y: "#ffe040", o: "#e08a00", r: "#d82020", G: "#10a020", t: "#008080", n: "#000080" };
const ART: Record<string, string[]> = {
  browser95: ["....kkkkkkkk....", "..kkllllllllkk..", ".kllGGllllllllk.", ".klGGGGlllGGllk.", "kllGGGllllGGGllk", "kllGGllllllGGllk", "klllllllGGlllllk", "klllllllGGGllllk", "kllllllllGGlllk.", "kllllllllllGlllk", ".klllGllllllllk.", ".kllGGGlllllllk.", "..kkllGGllllkk..", "....kkkkkkkk...."],
  dialup95: ["................", "..kkkkkkkkkkkk..", ".kggggggggggggk.", ".kgwwwwwwwwwwgk.", ".kgwkkkkkkkkwgk.", ".kgwwwwwwwwwwgk.", ".kggggggggggggk.", ".kgGgRggggggggk.", ".kggggggggggggk.", "..kkkkkkkkkkkk..", "..kd........dk..", "................"],
  guestbook95: ["...kkkkkkkkkk...", "..knnnnnnnnnnk..", "..knwwwwwwwwnk..", "..knwkkkkkkwnk..", "..knwwwwwwwwnk..", "..knwkkkkkkwnk..", "..knwwwwwwwwnk..", "..knwkkkkkwwnk..", "..knwwwwwwwwnk..", "..knnnnnnnnnnk..", "...kkkkkkkkkk..."],
  notepad95: ["..kkkkkkkkkkkk..", "..kbbbbbbbbbbk..", "..kwwwwwwwwwwk..", "..kwkkkkkkkwwk..", "..kwwwwwwwwwwk..", "..kwkkkkkkkkwk..", "..kwwwwwwwwwwk..", "..kwkkkkkwwwwk..", "..kwwwwwwwwwwk..", "..kwkkkkkkwwwk..", "..kwwwwwwwwwwk..", "..kkkkkkkkkkkk.."],
  mines95: ["......k.........", "...k..k..k......", "....k.k.k.......", ".....kkkkk......", "..kkkkkkkkkkk...", ".....kkwkkk.....", "..kkkkwwkkkkkk..", ".....kkkkkk.....", "....k.kkk.k.....", "...k..k.k..k....", "......k.........", "................"],
  archive95: ["................", "..kkkkk.........", ".kyyyyykkkkkkkk.", ".kyyyyyyyyyyyyk.", ".kywwwwwwwwwwyk.", ".kywkkkrkkkkwyk.", ".kywwwwwwwwwwyk.", ".kyyyyyyyyyyyyk.", ".kyyyyyyyyyyyyk.", ".kkkkkkkkkkkkkk."],
  dos95: ["..kkkkkkkkkkkk..", ".kddddddddddddk.", ".kkkkkkkkkkkkkk.", ".kkGkkkkkkkkkkk.", ".kkkGkkkkkkkkkk.", ".kkGkkGGGkkkkkk.", ".kkkkkkkkkkkkkk.", ".kkkkkkkkkkkkkk.", ".kkkkkkkkkkkkkk.", "..kkkkkkkkkkkk.."],
};

function Pixel({ id, size }: { id: string; size: number }) {
  const rows = ART[id] ?? ART.archive95;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className="px" aria-hidden>
      {rows.flatMap((row, y) => [...row.padEnd(16, ".")].map((ch, x) => (ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y + 2} width="1" height="1" fill={PAL[ch] ?? "#000"} />)))}
    </svg>
  );
}

const LUCIDE: Record<string, { Icon: LucideIcon; from: string; to: string }> = {
  videos05: { Icon: Clapperboard, from: "#ff7a7a", to: "#c81e1e" }, blog05: { Icon: PenLine, from: "#ffcf6a", to: "#e08a00" },
  music05: { Icon: Music, from: "#8be08b", to: "#2a9a2a" }, forum05: { Icon: MessagesSquare, from: "#8ec3ff", to: "#2563d8" },
  profile05: { Icon: User, from: "#d8a2ff", to: "#7a2fc8" }, archive05: { Icon: Archive, from: "#ffe27a", to: "#d99a00" },
  feed15: { Icon: MessageCircle, from: "#4fc3f7", to: "#1da1f2" }, photos15: { Icon: Camera, from: "#ff8a65", to: "#e64a19" },
  video15: { Icon: Play, from: "#ff5252", to: "#d50000" }, trending15: { Icon: TrendingUp, from: "#69f0ae", to: "#00b36b" }, archive15: { Icon: Archive, from: "#ffd54f", to: "#ffa000" },
  assistant26: { Icon: Sparkles, from: "#a78bfa", to: "#6366f1" }, browser26: { Icon: Compass, from: "#67e8f9", to: "#3b82f6" },
  stream26: { Icon: Film, from: "#f472b6", to: "#e11d48" }, archive26: { Icon: Archive, from: "#fcd34d", to: "#f59e0b" },
};
const FALLBACK95: Record<string, LucideIcon> = { browser95: Globe, dialup: Phone, guestbook: BookOpen, notepad: FileText, mines: Bomb, dos: Terminal };

export function AppIcon({ id, era, size = 40 }: { id: string; era: Era; size?: number }) {
  if (era === 1995) {
    const key = ({ browser95: "browser95", dialup: "dialup95", guestbook: "guestbook95", notepad: "notepad95", mines: "mines95", dos: "dos95", archive95: "archive95" } as Record<string, string>)[id];
    if (key) return <Pixel id={key} size={size} />;
    const L = FALLBACK95[id] ?? Globe;
    return <L size={size} />;
  }
  const m = LUCIDE[id];
  if (!m) return null;
  const { Icon, from, to } = m;
  const inner = Math.round(size * 0.52);
  if (era === 2005) {
    return (
      <span aria-hidden className="relative grid place-items-center overflow-hidden rounded-[22%] border border-black/40 shadow-[0_2px_4px_rgba(0,0,0,.45)]" style={{ width: size, height: size, background: `linear-gradient(180deg, ${from}, ${to})` }}>
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/70 to-white/10" />
        <Icon size={inner} color="#fff" strokeWidth={2.4} className="relative drop-shadow" />
      </span>
    );
  }
  if (era === 2015) {
    return <span aria-hidden className="grid place-items-center rounded-full shadow-sm" style={{ width: size, height: size, background: to }}><Icon size={inner} color="#fff" strokeWidth={2} /></span>;
  }
  return (
    <span aria-hidden className="grid place-items-center rounded-[28%] ring-1 ring-white/15" style={{ width: size, height: size, background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 6px 22px -6px ${to}` }}>
      <Icon size={inner} color="#fff" strokeWidth={1.8} />
    </span>
  );
}
