/** Tiny WebAudio synth. Everything is generated at runtime: no audio assets. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;

export const setSoundEnabled = (on: boolean) => { enabled = on; };
export const soundEnabled = () => enabled;

export function audio(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return { ctx, master: master! };
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.08, delay = 0, slideTo?: number) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + delay;
  const o = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  click() { if (enabled) tone(880, 0.04, "square", 0.04); },
  open() { if (enabled) { tone(440, 0.07, "triangle", 0.06); tone(660, 0.09, "triangle", 0.06, 0.06); } },
  error() { if (enabled) tone(180, 0.25, "sawtooth", 0.07, 0, 110); },
  chime() { if (enabled) [659, 880, 1319].forEach((f, i) => tone(f, 0.35, "sine", 0.07, i * 0.09)); },
  travel(era: number) {
    if (!enabled) return;
    const base = ({ 1995: 120, 2005: 220, 2015: 330, 2026: 440 } as Record<number, number>)[era] ?? 200;
    tone(base, 1.2, "sawtooth", 0.05, 0, base * 6);
    tone(base * 1.5, 1.2, "sine", 0.05, 0.1, base * 9);
  },
  /** Dial-up handshake: dial tone, DTMF, then modem screech. Returns a stop function. */
  dial(): () => void {
    const a = audio();
    if (!a || !enabled) return () => {};
    const { ctx: c, master: m } = a;
    const t0 = c.currentTime;
    const nodes: AudioScheduledSourceNode[] = [];
    const add = (f: number, start: number, dur: number, type: OscillatorType, vol: number, to?: number) => {
      const o = c.createOscillator(); const g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0 + start);
      if (to) o.frequency.linearRampToValueAtTime(to, t0 + start + dur);
      g.gain.setValueAtTime(vol, t0 + start); g.gain.setValueAtTime(0.0001, t0 + start + dur);
      o.connect(g).connect(m); o.start(t0 + start); o.stop(t0 + start + dur + 0.02); nodes.push(o);
    };
    add(350, 0, 0.7, "sine", 0.05); add(440, 0, 0.7, "sine", 0.05);
    const dtmf: [number, number][] = [[697, 1209], [770, 1336], [852, 1477], [697, 1336], [941, 1209], [770, 1477], [852, 1209]];
    dtmf.forEach(([lo, hi], i) => { add(lo, 0.8 + i * 0.17, 0.11, "sine", 0.05); add(hi, 0.8 + i * 0.17, 0.11, "sine", 0.05); });
    add(2100, 2.3, 0.5, "sine", 0.05); add(1200, 2.9, 0.4, "square", 0.025, 2400);
    for (let i = 0; i < 14; i++) add(900 + ((i * 397) % 1500), 3.4 + i * 0.12, 0.1, i % 2 ? "sawtooth" : "square", 0.022, 400 + ((i * 211) % 2200));
    add(1800, 5.2, 1.6, "sawtooth", 0.02, 900);
    return () => { nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); };
  },
};

export interface Track { title: string; artist: string; bpm: number; lead: number[]; bass: number[]; wave: OscillatorType }
const N = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
export const TRACKS: Track[] = [
  { title: "Pixel Sunrise", artist: "Chiptune Charlie", bpm: 128, wave: "square", lead: [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 83, 81, 79, 76, 74], bass: [48, 48, 55, 55, 53, 53, 55, 55] },
  { title: "Midnight Modem", artist: "DJ Handshake", bpm: 100, wave: "sawtooth", lead: [69, 0, 72, 0, 76, 0, 72, 0, 67, 0, 71, 0, 74, 0, 71, 0], bass: [45, 45, 45, 45, 43, 43, 43, 43] },
  { title: "Chatroom Love", artist: "xX_Synth_Xx", bpm: 112, wave: "triangle", lead: [76, 74, 72, 74, 76, 76, 76, 0, 74, 74, 74, 0, 76, 79, 79, 0], bass: [48, 52, 55, 52, 47, 50, 55, 50] },
  { title: "Buffering...", artist: "The Loading Bars", bpm: 140, wave: "square", lead: [60, 64, 67, 72, 67, 64, 60, 0, 62, 65, 69, 74, 69, 65, 62, 0], bass: [36, 36, 43, 43, 41, 41, 43, 43] },
];

export interface MusicPlayer { play: (i: number) => void; pause: () => void; setVolume: (v: number) => void; analyser: () => AnalyserNode | null; dispose: () => void }
export function createMusicPlayer(): MusicPlayer {
  let timer: ReturnType<typeof setInterval> | null = null;
  let vol = 0.7;
  let gain: GainNode | null = null;
  let an: AnalyserNode | null = null;
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const ensure = () => {
    const a = audio();
    if (!a) return null;
    if (!gain) { gain = a.ctx.createGain(); an = a.ctx.createAnalyser(); an.fftSize = 128; gain.connect(an); an.connect(a.master); }
    gain.gain.value = vol;
    return a;
  };
  return {
    play(i) {
      stop();
      const a = ensure();
      if (!a || !gain) return;
      const tr = TRACKS[i % TRACKS.length];
      const step = 60 / tr.bpm / 2;
      let next = a.ctx.currentTime + 0.05;
      let n = 0;
      const sched = () => {
        while (next < a.ctx.currentTime + 0.25) {
          const note = tr.lead[n % tr.lead.length];
          const b = tr.bass[Math.floor(n / 2) % tr.bass.length];
          const mk = (f: number, type: OscillatorType, v: number, len: number) => {
            const o = a.ctx.createOscillator(); const g = a.ctx.createGain();
            o.type = type; o.frequency.value = f;
            g.gain.setValueAtTime(0, next); g.gain.linearRampToValueAtTime(v, next + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, next + len);
            o.connect(g).connect(gain!); o.start(next); o.stop(next + len + 0.02);
          };
          if (note) mk(N(note), tr.wave, 0.12, step * 1.6);
          if (n % 2 === 0) mk(N(b), "triangle", 0.2, step * 1.9);
          n++; next += step;
        }
      };
      sched();
      timer = setInterval(sched, 60);
    },
    pause: stop,
    setVolume(v) { vol = v; if (gain) gain.gain.value = v; },
    analyser: () => an,
    dispose() { stop(); try { gain?.disconnect(); an?.disconnect(); } catch { /* ignore */ } },
  };
}
