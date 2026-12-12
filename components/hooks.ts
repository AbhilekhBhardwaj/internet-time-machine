"use client";
import { useCallback, useRef, useState } from "react";
import { loadJSON, saveJSON } from "@/lib/storage";

/** useState that is mirrored to localStorage (safe against corrupt/unavailable storage). */
export function usePersisted<T>(name: string, fallback: T, validate?: (v: unknown) => v is T): [T, (next: T | ((prev: T) => T)) => void] {
  const key = `itm:${name}`;
  const [value, setValue] = useState<T>(() => loadJSON(key, fallback, validate));
  const ref = useRef(value);
  const set = useCallback((next: T | ((prev: T) => T)) => {
    const v = typeof next === "function" ? (next as (p: T) => T)(ref.current) : next;
    ref.current = v;
    setValue(v);
    saveJSON(key, v);
  }, [key]);
  return [value, set];
}
export const isArr = <T,>(v: unknown): v is T[] => Array.isArray(v);
export const isObj = <T extends object>(v: unknown): v is T => !!v && typeof v === "object" && !Array.isArray(v);
export const fmtNum = (n: number) => n.toLocaleString("en-US");
