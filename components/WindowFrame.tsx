"use client";
import { Maximize2, Minus, Square, X, Copy } from "lucide-react";
import { motion } from "framer-motion";
import { useRef } from "react";
import type { AppDef } from "@/lib/apps";
import type { Era } from "@/lib/eras";
import type { WinState } from "@/lib/windows";
import { useOs } from "@/store/os";
import { AppIcon } from "./icons";
import { sfx } from "@/lib/sound";

interface Props { win: WinState; app: AppDef; active: boolean; hidden: boolean; mobile: boolean; children: React.ReactNode }

export function WindowFrame({ win, app, active, hidden, mobile, children }: Props) {
  const { era } = win;
  const focus = useOs((s) => s.focusApp), close = useOs((s) => s.closeApp), min = useOs((s) => s.minimizeApp), toggle = useOs((s) => s.toggleMax), move = useOs((s) => s.moveApp);
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  const onDown = (e: React.PointerEvent) => {
    if (mobile || win.maximized || (e.target as HTMLElement).closest("button")) return;
    if (e.button !== 0) return;
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => { if (drag.current) move(win.id, e.clientX - drag.current.dx, e.clientY - drag.current.dy); };
  const onUp = (e: React.PointerEvent) => { drag.current = null; try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* not captured */ } };

  const style: React.CSSProperties = mobile || win.maximized ? { inset: 0 } : { left: win.x, top: win.y, width: win.w, height: win.h };
  const z = { zIndex: win.z };
  const ctl = (label: string, fn: () => void, icon: React.ReactNode, extra = "") => (
    <button aria-label={`${label} ${app.title}`} onClick={(e) => { e.stopPropagation(); sfx.click(); fn(); }} onPointerDown={(e) => e.stopPropagation()} className={`touch-big ${extra}`}>{icon}</button>
  );

  /* ---- per-era chrome ---- */
  let frame = "", titleCls = "", titleInner: React.ReactNode, body = "";
  const controls = (kind: Era) => {
    const max = win.maximized;
    if (kind === 1995) {
      const c = "b95-btn !min-w-0 !p-0 grid h-[14px] w-4 place-items-center active:!p-0";
      return <div className="flex gap-0.5">{ctl("Minimize", () => min(win.id), <Minus size={9} strokeWidth={4} className="mt-1.5" />, c)}{ctl(max ? "Restore" : "Maximize", () => toggle(win.id), max ? <Copy size={8} strokeWidth={3} /> : <Square size={8} strokeWidth={3} />, c)}<span className="w-0.5" />{ctl("Close", () => close(win.id), <X size={10} strokeWidth={3} />, c)}</div>;
    }
    if (kind === 2005) {
      const c = "grid h-[21px] w-[21px] place-items-center rounded-[3px] border border-white/80 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,.6)]";
      const blue = "bg-gradient-to-b from-[#5b9bff] to-[#1f5bd6]";
      return <div className="flex gap-[3px]">{ctl("Minimize", () => min(win.id), <Minus size={12} strokeWidth={3} />, `${c} ${blue}`)}{ctl(max ? "Restore" : "Maximize", () => toggle(win.id), max ? <Copy size={10} strokeWidth={2.5} /> : <Square size={10} strokeWidth={2.5} />, `${c} ${blue}`)}{ctl("Close", () => close(win.id), <X size={13} strokeWidth={3} />, `${c} bg-gradient-to-b from-[#f09a82] to-[#c8381b]`)}</div>;
    }
    if (kind === 2015) {
      const c = "grid h-8 w-10 place-items-center text-neutral-600 hover:bg-neutral-200";
      return <div className="flex">{ctl("Minimize", () => min(win.id), <Minus size={14} />, c)}{ctl(max ? "Restore" : "Maximize", () => toggle(win.id), max ? <Copy size={12} /> : <Square size={12} />, c)}{ctl("Close", () => close(win.id), <X size={15} />, "grid h-8 w-10 place-items-center text-neutral-600 hover:bg-red-500 hover:text-white")}</div>;
    }
    const c = "grid h-6 w-6 place-items-center rounded-full text-transparent hover:text-black/70";
    return <div className="flex gap-2 pl-1">{ctl("Close", () => close(win.id), <X size={11} strokeWidth={3} />, `${c} bg-[#ff5f57]`)}{ctl("Minimize", () => min(win.id), <Minus size={11} strokeWidth={3} />, `${c} bg-[#febc2e]`)}{ctl(max ? "Restore" : "Maximize", () => toggle(win.id), <Maximize2 size={10} strokeWidth={3} />, `${c} bg-[#28c840]`)}</div>;
  };

  if (era === 1995) {
    frame = "b95 p-[3px] flex flex-col";
    titleCls = `b95-title ${active ? "" : "inactive"} flex h-[20px] items-center gap-1 px-1 font-bold`;
    titleInner = <><AppIcon id={app.id} era={era} size={14} /><span className="flex-1 truncate">{app.title}</span>{controls(era)}</>;
    body = "b95-in mt-[2px] min-h-0 flex-1 overflow-hidden bg-white";
  } else if (era === 2005) {
    frame = `flex flex-col rounded-t-[9px] border-x-[3px] border-b-[3px] ${active ? "border-[#0a3fc7]" : "border-[#6a7fcf]"} bg-[#ece9d8] shadow-[3px_4px_10px_rgba(0,0,0,.45)]`;
    titleCls = `lu-title ${active ? "" : "inactive"} -mx-[3px] flex h-[30px] items-center gap-1.5 px-2 font-bold text-[13px]`;
    titleInner = <><AppIcon id={app.id} era={era} size={18} /><span className="flex-1 truncate">{app.title}</span>{controls(era)}</>;
    body = "min-h-0 flex-1 overflow-hidden bg-[#ece9d8]";
  } else if (era === 2015) {
    frame = `flex flex-col overflow-hidden rounded-md bg-white ${active ? "shadow-[0_14px_44px_rgba(20,30,60,.28)]" : "shadow-[0_6px_20px_rgba(20,30,60,.14)]"} ring-1 ring-black/5`;
    titleCls = "flex h-8 items-center bg-white pl-3 text-[13px] text-neutral-700 border-b border-neutral-200";
    titleInner = <><span className="mr-2"><AppIcon id={app.id} era={era} size={18} /></span><span className="flex-1 truncate font-medium">{app.title}</span>{controls(era)}</>;
    body = "min-h-0 flex-1 overflow-hidden bg-white";
  } else {
    frame = `glass flex flex-col overflow-hidden rounded-2xl ${active ? "ring-1 ring-[#8b9bff]/40" : ""}`;
    titleCls = "flex h-10 items-center gap-3 px-3 text-[13px] text-white/80";
    titleInner = <>{controls(era)}<span className="flex-1 truncate text-center font-medium tracking-wide">{app.title}</span><span className="w-[72px]" /></>;
    body = "min-h-0 flex-1 overflow-hidden";
  }

  if (mobile) {
    return (
      <div role="dialog" aria-label={app.title} hidden={hidden} style={{ position: "absolute", ...style, ...z }} className={`${era === 1995 ? "os-1995" : ""} flex flex-col bg-white`} onPointerDown={() => focus(win.id)}>
        <div className={`${era === 2026 ? "bg-[#0d1019] text-white" : era === 1995 ? "b95-title" : era === 2005 ? "lu-title !rounded-none" : "bg-white text-neutral-800 border-b"} flex h-10 shrink-0 items-center gap-2 px-3 text-sm font-bold`}>
          <AppIcon id={app.id} era={era} size={20} />
          <span className="flex-1 truncate">{app.title}</span>
          <button aria-label={`Close ${app.title}`} onClick={() => close(win.id)} className="grid h-9 w-9 place-items-center"><X size={20} /></button>
        </div>
        <div data-testid={`win-${win.id}`} className={`min-h-0 flex-1 overflow-hidden ${era === 2026 ? "bg-[#0b0e17]" : "bg-white"}`}>{children}</div>
      </div>
    );
  }

  return (
    <motion.div
      role="dialog" aria-label={app.title} data-testid={`win-${win.id}`} data-active={active} data-maximized={win.maximized}
      hidden={hidden}
      initial={{ opacity: 0, scale: 0.94, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.16 }}
      style={{ position: "absolute", ...style, ...z }} className={frame}
      onPointerDownCapture={() => { if (!active) focus(win.id); }}
    >
      <div data-testid={`title-${win.id}`} className={`${titleCls} shrink-0 select-none touch-none`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDoubleClick={() => toggle(win.id)}>{titleInner}</div>
      <div className={body}>{children}</div>
    </motion.div>
  );
}
