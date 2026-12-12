/** Safe localStorage: falls back to memory when storage is blocked, full or corrupted. */
const mem = new Map<string, string>();
let cached: Storage | null | undefined;

function ls(): Storage | null {
  if (cached !== undefined && cached !== null) return cached;
  try {
    const s = globalThis.localStorage;
    if (!s) return (cached = null);
    s.setItem("__itm_probe", "1");
    s.removeItem("__itm_probe");
    return (cached = s);
  } catch {
    return (cached = null);
  }
}
/** Test hook: forget the cached storage handle. */
export const __resetStorageCache = () => { cached = undefined; mem.clear(); };

export const storageAvailable = (): boolean => ls() !== null;
export const KEY = (name: string) => `itm:${name}`;

export function loadJSON<T>(key: string, fallback: T, validate?: (v: unknown) => v is T): T {
  let raw: string | null = null;
  try { raw = ls()?.getItem(key) ?? mem.get(key) ?? null; } catch { raw = mem.get(key) ?? null; }
  if (raw === null) return fallback;
  try {
    const v: unknown = JSON.parse(raw);
    if (validate && !validate(v)) return fallback;
    return v as T;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): boolean {
  const raw = JSON.stringify(value);
  mem.set(key, raw);
  try {
    const s = ls();
    if (!s) return false;
    s.setItem(key, raw);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  mem.delete(key);
  try { ls()?.removeItem(key); } catch { /* ignore */ }
}
export function clearAll(): void {
  for (const k of [...mem.keys()]) if (k.startsWith("itm:")) mem.delete(k);
  try {
    const s = ls();
    if (!s) return;
    for (const k of Object.keys(s)) if (k.startsWith("itm:")) s.removeItem(k);
  } catch { /* ignore */ }
}
