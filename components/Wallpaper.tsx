import type { Era } from "@/lib/eras";

export function Wallpaper({ era }: { era: Era }) {
  if (era === 1995) {
    return (
      <div className="wp-1995 absolute inset-0" aria-hidden>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "conic-gradient(#000 25%, transparent 0 50%, #000 0 75%, transparent 0)", backgroundSize: "4px 4px" }} />
        <div className="absolute bottom-6 right-6 text-right font-bold leading-tight text-white/80" style={{ fontFamily: "Georgia, serif", textShadow: "2px 2px #004040" }}>
          <div className="text-4xl italic">WinNine</div><div className="text-xl">95</div>
        </div>
      </div>
    );
  }
  if (era === 2005) {
    return (
      <div className="wp-2005 absolute inset-0" aria-hidden>
        <div className="absolute left-[12%] top-[14%] h-14 w-52 rounded-full bg-white/70 blur-md" /><div className="absolute left-[18%] top-[18%] h-10 w-40 rounded-full bg-white/70 blur-md" />
        <div className="absolute right-[14%] top-[24%] h-12 w-48 rounded-full bg-white/60 blur-md" />
      </div>
    );
  }
  if (era === 2015) {
    return (
      <div className="wp-2015 absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#ffd6dd]" />
        <div className="absolute right-[8%] top-[12%] h-72 w-72 rounded-full bg-[#cfe8ff]" />
        <div className="absolute bottom-[-6rem] left-[30%] h-80 w-80 rotate-45 bg-[#d8f3e4]" />
        <div className="absolute bottom-0 right-0 h-0 w-0 border-b-[22rem] border-l-[22rem] border-b-[#ffe9b8]/80 border-l-transparent" />
      </div>
    );
  }
  return (
    <div className="wp-2026 absolute inset-0 overflow-hidden" aria-hidden>
      <div className="aurora absolute -left-[10%] -top-[20%] h-[70%] w-[60%] rounded-full bg-[#5b4bff]/40 blur-[110px]" />
      <div className="aurora absolute -right-[10%] top-[10%] h-[60%] w-[50%] rounded-full bg-[#00d4ff]/25 blur-[120px]" style={{ animationDelay: "-6s" }} />
      <div className="aurora absolute bottom-[-25%] left-[25%] h-[60%] w-[55%] rounded-full bg-[#ff3ea5]/20 blur-[130px]" style={{ animationDelay: "-11s" }} />
      <div className="absolute inset-0 opacity-[0.35]" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.35) 1px, transparent 1px)", backgroundSize: "36px 36px", maskImage: "radial-gradient(70% 60% at 50% 40%, #000, transparent)" }} />
    </div>
  );
}
