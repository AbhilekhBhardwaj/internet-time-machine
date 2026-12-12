"use client";
import dynamic from "next/dynamic";

// The whole experience is client-only (it reads localStorage, window size and WebAudio).
const App = dynamic(() => import("./App").then((m) => m.App), {
  ssr: false,
  loading: () => <div className="fixed inset-0 grid place-items-center bg-black font-mono text-sm text-green-400">Warming up the flux capacitor…</div>,
});
export function Loader() {
  return <App />;
}
