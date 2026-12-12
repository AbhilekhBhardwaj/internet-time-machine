import type { PhotoKind } from "@/lib/content";

const SKY: Record<PhotoKind, [string, string]> = {
  mountains: ["#7aa7e8", "#dfeaff"], sunset: ["#ff7a59", "#ffd37a"], city: ["#1b2a5a", "#5c6fb8"], ocean: ["#86d0f0", "#e4f6ff"],
  forest: ["#bdd8c0", "#f1f5e3"], desert: ["#f5c97b", "#fbe9bf"], aurora: ["#07122c", "#0b2a4d"], neon: ["#150a2e", "#40104d"], dunes: ["#ffbd6e", "#ffe2a8"],
};
/** Procedural "photo": a layered SVG scene. */
export function PhotoArt({ kind, className = "" }: { kind: PhotoKind; className?: string }) {
  const [a, b] = SKY[kind];
  const id = `g-${kind}`;
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${kind} photo`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="200" height="200" fill={`url(#${id})`} />
      {kind === "mountains" && <><circle cx="150" cy="50" r="14" fill="#fff8d6" /><path d="M0 150 L50 70 L90 130 L130 60 L200 150 L200 200 L0 200Z" fill="#4d6fa8" /><path d="M0 170 L60 110 L110 160 L160 100 L200 150 L200 200 L0 200Z" fill="#2e4575" /><path d="M50 70 l10 14 -10 -4 -8 4z M130 60 l11 16 -11 -4 -9 4z" fill="#fff" /></>}
      {kind === "sunset" && <><circle cx="100" cy="120" r="38" fill="#fff0a8" /><rect y="130" width="200" height="70" fill="#33224d" /><path d="M0 130 q25 -8 50 0 t50 0 t50 0 t50 0 V200 H0Z" fill="#4a2f6b" /></>}
      {kind === "city" && <>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const h = 50 + ((i * 53) % 90); return <g key={i}><rect x={i * 25} y={200 - h} width="23" height={h} fill="#0c1230" />{[0, 1, 2, 3, 4].map((j) => <rect key={j} x={i * 25 + 4 + (j % 2) * 9} y={200 - h + 8 + j * 14} width="4" height="5" fill={(i + j) % 3 ? "#ffd36b" : "#6a7aa6"} />)}</g>; })}<circle cx="165" cy="35" r="10" fill="#eef" /></>}
      {kind === "ocean" && <><circle cx="40" cy="45" r="16" fill="#fff6c8" /><rect y="100" width="200" height="100" fill="#1c76ad" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${115 + i * 24} q25 -12 50 0 t50 0 t50 0 t50 0`} stroke="#d6f1ff" strokeWidth="3" fill="none" opacity={0.7 - i * 0.12} />)}</>}
      {kind === "forest" && <><rect y="150" width="200" height="50" fill="#2f5a3c" />{[10, 45, 80, 120, 160, 185].map((x, i) => <path key={x} d={`M${x} ${160 - (i % 3) * 14} l-18 50 h36z M${x} ${130 - (i % 3) * 14} l-14 40 h28z`} fill={i % 2 ? "#24472f" : "#356a45"} />)}<rect y="90" width="200" height="30" fill="#fff" opacity="0.35" /></>}
      {kind === "desert" && <><circle cx="150" cy="50" r="18" fill="#fff6d0" /><path d="M0 150 q60 -40 120 0 t80 -10 V200 H0Z" fill="#d9a05b" /><path d="M0 175 q70 -30 130 0 t70 -5 V200 H0Z" fill="#b97a3a" /><path d="M50 130 v-26 m-9 12 h9 m9 -8 v14 h-9" stroke="#3c6b45" strokeWidth="4" fill="none" /></>}
      {kind === "aurora" && <><path d="M0 90 C50 20 90 120 140 40 S190 60 200 30 V90 C150 130 100 50 50 110 S10 120 0 90Z" fill="#32f2b3" opacity="0.55" /><path d="M0 120 C60 60 100 150 160 80 S190 100 200 70 V110 C140 160 100 90 50 140Z" fill="#8f6bff" opacity="0.5" /><path d="M0 170 L50 140 L110 170 L160 135 L200 165 V200 H0Z" fill="#06101f" />{[12, 40, 77, 120, 150, 178].map((x, i) => <circle key={x} cx={x} cy={14 + i * 9} r="1.2" fill="#fff" />)}</>}
      {kind === "neon" && <><rect x="20" y="50" width="70" height="150" fill="#1c0b3a" /><rect x="100" y="30" width="80" height="170" fill="#140826" /><rect x="30" y="70" width="50" height="8" fill="#ff3ea5" /><rect x="110" y="55" width="60" height="8" fill="#29f0ff" /><rect x="110" y="95" width="40" height="6" fill="#ff3ea5" /><rect y="170" width="200" height="30" fill="#07030f" /><path d="M0 182 H200" stroke="#29f0ff" strokeWidth="1.5" opacity=".7" /></>}
      {kind === "dunes" && <><circle cx="40" cy="60" r="16" fill="#fff7d6" /><path d="M0 120 C50 80 90 130 140 90 S190 100 200 95 V200 H0Z" fill="#e89a45" /><path d="M0 160 C60 120 110 170 200 125 V200 H0Z" fill="#c26f2c" /></>}
    </svg>
  );
}
