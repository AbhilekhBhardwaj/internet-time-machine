"use client";
import { Loader2, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export type SceneName = "bounce" | "spectrum" | "sunset" | "plasma" | "waves" | "city" | "stars";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void;

const SCENES: Record<SceneName, Draw> = {
  bounce(c, w, h, t) {
    c.fillStyle = "#101426"; c.fillRect(0, 0, w, h);
    const bw = w * 0.22, bh = h * 0.13;
    const tri = (p: number, max: number) => { const m = p % (2 * max); return m > max ? 2 * max - m : m; };
    const px = tri(t * w * 0.19, w - bw), py = tri(t * h * 0.27, h - bh);
    const hits = Math.floor((t * w * 0.19) / (w - bw)) + Math.floor((t * h * 0.27) / (h - bh));
    c.fillStyle = `hsl(${(hits * 67) % 360} 90% 60%)`; c.fillRect(px, py, bw, bh);
    c.fillStyle = "#0b0e1a"; c.font = `bold ${bh * 0.55}px sans-serif`; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText("LOGO", px + bw / 2, py + bh / 2);
  },
  spectrum(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a0b2e"); g.addColorStop(1, "#0b1a2e"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const n = 24, bw = w / n;
    for (let i = 0; i < n; i++) {
      const v = 0.25 + 0.7 * Math.abs(Math.sin(t * 2.4 + i * 0.55) * Math.cos(t * 1.3 + i * 0.2));
      c.fillStyle = `hsl(${180 + i * 6} 90% ${50 + v * 15}%)`; c.fillRect(i * bw + 2, h - v * h * 0.85, bw - 4, v * h * 0.85);
    }
  },
  sunset(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, "#2b1055"); g.addColorStop(0.6, "#d4418e"); g.addColorStop(1, "#ffb347"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const sy = h * 0.5 + 6 * Math.sin(t * 0.6); c.fillStyle = "#fff1b3"; c.beginPath(); c.arc(w / 2, sy, h * 0.2, 0, 7); c.fill();
    c.fillStyle = "#14082b"; c.fillRect(0, h * 0.58, w, h * 0.42);
    c.strokeStyle = "#ff4fd8"; c.lineWidth = 1;
    for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(w / 2 + i * 6, h * 0.58); c.lineTo(w / 2 + i * w * 0.14, h); c.stroke(); }
    for (let i = 0; i < 8; i++) { const p = ((i + t * 0.9) % 8) / 8; const y = h * 0.58 + p * p * h * 0.42; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  },
  plasma(c, w, h, t) {
    const s = Math.max(6, Math.round(w / 64));
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
      const v = Math.sin(x / 22 + t) + Math.sin(y / 17 - t * 1.3) + Math.sin((x + y) / 28 + t * 0.7) + Math.sin(Math.hypot(x - w / 2, y - h / 2) / 18 - t * 1.6);
      c.fillStyle = `hsl(${(v * 45 + 220 + t * 20) % 360} 85% ${45 + v * 6}%)`; c.fillRect(x, y, s, s);
    }
  },
  waves(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#9ad7ff"); g.addColorStop(0.4, "#d6f1ff"); g.addColorStop(0.41, "#1b6fa8"); g.addColorStop(1, "#08304f"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let l = 0; l < 5; l++) {
      c.fillStyle = `rgba(255,255,255,${0.06 + l * 0.03})`; c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) c.lineTo(x, h * (0.46 + l * 0.1) + Math.sin(x / (30 + l * 8) + t * (0.8 + l * 0.2) + l) * (4 + l * 3));
      c.lineTo(w, h); c.fill();
    }
  },
  city(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#070a1a"); g.addColorStop(1, "#27325f"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "#e8eefc"; c.beginPath(); c.arc(w * 0.8, h * 0.2, h * 0.06, 0, 7); c.fill();
    for (let i = 0; i < 14; i++) {
      const bw = w / 14, bh = h * (0.25 + rnd(i) * 0.5), x = i * bw;
      c.fillStyle = "#0b1022"; c.fillRect(x, h - bh, bw - 2, bh);
      for (let wy = h - bh + 6; wy < h - 8; wy += 9) for (let wx = x + 4; wx < x + bw - 8; wx += 8) {
        const on = rnd(i * 91 + wx * 3 + wy * 7 + Math.floor(t / 2.5)) > 0.55;
        if (on) { c.fillStyle = "#ffd36b"; c.fillRect(wx, wy, 3, 4); }
      }
    }
  },
  stars(c, w, h, t) {
    c.fillStyle = "#03040c"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const a = rnd(i) * 6.283, sp = 0.2 + rnd(i + 500) * 0.8, p = (t * 0.12 * sp + rnd(i + 900)) % 1;
      const r = p * p * Math.hypot(w, h) * 0.6, x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r;
      c.fillStyle = `rgba(255,255,255,${0.3 + p * 0.7})`; c.fillRect(x, y, 1 + p * 2, 1 + p * 2);
    }
  },
};

export interface VideoPlayerProps {
  scene: SceneName;
  title: string;
  variant: "2005" | "2015" | "2026";
  duration?: number;
  onPlay?: () => void;
  className?: string;
}

export function VideoPlayer({ scene, title, variant, duration = 24, onPlay, className = "" }: VideoPlayerProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [time, setTime] = useState(0);
  const t = useRef(0);
  const low = variant === "2005";
  const W = low ? 240 : 640, H = low ? 180 : 360;

  useEffect(() => { t.current = 0; }, [scene]);
  const paint = useCallback(() => {
    const c = canvas.current?.getContext("2d");
    if (c) SCENES[scene](c, W, H, t.current);
  }, [scene, W, H]);

  useEffect(() => {
    paint();
    if (!playing || buffering) return;
    let raf = 0, last = performance.now(), shown = 0;
    const loop = (now: number) => {
      t.current = (t.current + (now - last) / 1000) % duration; last = now;
      paint();
      if (now - shown > 120) { shown = now; setTime(t.current); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, buffering, paint, duration]);

  useEffect(() => {
    if (!buffering) return;
    const id = setTimeout(() => setBuffering(false), 1100);
    return () => clearTimeout(id);
  }, [buffering]);

  const toggle = () => {
    if (!playing) { if (low && t.current === 0) setBuffering(true); onPlay?.(); }
    setPlaying(!playing);
  };
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    t.current = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duration; setTime(t.current); paint();
  };
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const pct = (time / duration) * 100;
  const theme = variant === "2005"
    ? { bar: "bg-gradient-to-b from-[#d9e6ff] to-[#9ab9f0] border-t border-[#6c8fd6] text-[#103070]", fill: "bg-[#d33]", track: "bg-[#6c8fd6]" }
    : variant === "2015" ? { bar: "bg-[#1f1f1f] text-white", fill: "bg-[#f12b2b]", track: "bg-white/30" }
    : { bar: "bg-black/60 backdrop-blur text-white", fill: "bg-[#8b9bff]", track: "bg-white/20" };

  return (
    <div className={`flex flex-col bg-black ${className}`} data-testid="video-player" data-playing={playing}>
      <div className="relative min-h-0 flex-1 cursor-pointer" onClick={toggle}>
        <canvas ref={canvas} width={W} height={H} aria-label={`Video: ${title}`} className="block h-full w-full object-contain" style={{ imageRendering: low ? "pixelated" : "auto" }} />
        {buffering && <div className="absolute inset-0 grid place-items-center bg-black/40 text-white"><Loader2 className="animate-spin" /></div>}
        {!playing && !buffering && <div className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-black/60 text-white"><Play fill="currentColor" /></span></div>}
      </div>
      <div className={`flex items-center gap-2 px-2 py-1.5 text-xs ${theme.bar}`}>
        <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid h-7 w-7 place-items-center rounded hover:bg-white/20">
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <div role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={duration} aria-valuenow={Math.round(time)} tabIndex={0} onPointerDown={seek} className={`relative h-2 flex-1 cursor-pointer rounded ${theme.track}`}>
          <div className={`h-full rounded ${theme.fill}`} style={{ width: `${pct}%` }} />
        </div>
        <span data-testid="video-time" className="tabular-nums">{mm(time)} / {mm(duration)}</span>
      </div>
    </div>
  );
}

/** A static thumbnail: one frame of a scene. */
export function SceneThumb({ scene, at = 3, className = "" }: { scene: SceneName; at?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current?.getContext("2d"); if (c) SCENES[scene](c, 160, 90, at); }, [scene, at]);
  return <canvas ref={ref} width={160} height={90} aria-hidden className={className} />;
}
