"use client";
import { useEffect } from "react";
import { setSoundEnabled } from "@/lib/sound";
import { useOs } from "@/store/os";
import { Boot } from "./Boot";
import { Completion } from "./Completion";
import { Desktop } from "./Desktop";
import { Intro } from "./Intro";
import { TimeTravel } from "./TimeTravel";
import { Toasts } from "./Toasts";
import { Transition } from "./Transition";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export function App() {
  const phase = useOs((s) => s.phase), setViewport = useOs((s) => s.setViewport), sound = useOs((s) => s.sound), unlock = useOs((s) => s.unlock);

  useEffect(() => {
    const f = () => setViewport(window.innerWidth, window.innerHeight);
    f();
    window.addEventListener("resize", f);
    window.addEventListener("orientationchange", f);
    return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); };
  }, [setViewport]);
  useEffect(() => setSoundEnabled(sound), [sound]);
  useEffect(() => {
    let i = 0;
    const k = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = key === KONAMI[i] ? i + 1 : key === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) { i = 0; if (useOs.getState().phase === "desktop") unlock("konami"); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [unlock]);

  return (
    <div data-testid="app" data-phase={phase}>
      {phase === "intro" && <Intro />}
      {phase === "boot" && <Boot />}
      {phase === "desktop" && <Desktop />}
      {phase === "desktop" && <><TimeTravel /><Toasts /><Completion /></>}
      <Transition />
    </div>
  );
}
