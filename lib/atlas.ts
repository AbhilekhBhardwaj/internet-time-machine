import { ATLAS_FALLBACK, KB } from "./content";

export interface Reply { text: string; secret?: string; matched: boolean }
const SECRET = /(answer.*(life|universe|everything))|meaning of life|life,? the universe|\b42\b/;

/** Local keyword matcher. No network, no randomness: same question, same answer. */
export function matchKb(input: string): Reply {
  const q = input.toLowerCase().trim();
  if (!q) return { text: ATLAS_FALLBACK, matched: false };
  if (SECRET.test(q)) return { text: KB[0].answer, secret: "ai-secret", matched: true };
  let best = -1, bestScore = 0;
  KB.forEach((e, i) => {
    if (i === 0) return;
    const score = e.keys.reduce((s, k) => (new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(q) ? s + k.length : s), 0);
    if (score > bestScore) { best = i; bestScore = score; }
  });
  return best >= 0 ? { text: KB[best].answer, matched: true } : { text: ATLAS_FALLBACK, matched: false };
}
