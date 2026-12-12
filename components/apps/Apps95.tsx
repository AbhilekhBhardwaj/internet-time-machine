"use client";
import { useEffect, useRef, useState } from "react";
import { createBoard, flagsLeft, reveal, toggleFlag, type Board } from "@/lib/minesweeper";
import { GUESTS } from "@/lib/content";
import { setSoundEnabled, sfx } from "@/lib/sound";
import { useOs } from "@/store/os";
import { isArr, isObj, usePersisted } from "../hooks";

/* ============================ Guestbook ============================ */
interface Guest { name: string; msg: string; from: string; date: string }
const isGuests = (v: unknown): v is Guest[] => isArr<Guest>(v) && v.every((g) => g && typeof g.name === "string" && typeof g.msg === "string");
export function useGuests() { return usePersisted<Guest[]>("guestbook", [], isGuests); }

export function Guestbook() {
  const [mine, setMine] = useGuests();
  const unlock = useOs((s) => s.unlock);
  const [name, setName] = useState(""), [msg, setMsg] = useState(""), [from, setFrom] = useState(""), [err, setErr] = useState("");
  const sign = () => {
    if (!name.trim() || !msg.trim()) { setErr("Please fill in your name and a message."); sfx.error(); return; }
    setMine((g) => [{ name: name.trim().slice(0, 30), msg: msg.trim().slice(0, 300), from: from.trim().slice(0, 30) || "Cyberspace", date: new Date().toLocaleDateString() }, ...g]);
    setName(""); setMsg(""); setFrom(""); setErr(""); unlock("guestbook");
  };
  const all = [...mine, ...GUESTS.map((g) => ({ ...g, date: "1995" }))];
  return (
    <div className="flex h-full flex-col overflow-auto bg-[#fff8dc] p-3" style={{ fontFamily: "'Times New Roman', serif", fontSize: 14 }}>
      <h2 className="text-center text-2xl font-bold text-[#800000]" style={{ fontFamily: "Georgia, serif" }}>~*~ Cyber Guestbook ~*~</h2>
      <p className="blink95 text-center text-xs font-bold text-red-700">Please sign my guestbook!!</p>
      <form className="b95 my-2 space-y-1.5 p-2 text-[12px]" style={{ fontFamily: "Tahoma, sans-serif" }} onSubmit={(e) => { e.preventDefault(); sign(); }}>
        <div className="flex items-center gap-2"><label htmlFor="gb-name" className="w-16">Name:</label><input id="gb-name" data-testid="gb-name" value={name} onChange={(e) => setName(e.target.value)} className="b95-field flex-1" maxLength={30} /></div>
        <div className="flex items-center gap-2"><label htmlFor="gb-from" className="w-16">From:</label><input id="gb-from" value={from} onChange={(e) => setFrom(e.target.value)} className="b95-field flex-1" maxLength={30} placeholder="(optional)" /></div>
        <div className="flex gap-2"><label htmlFor="gb-msg" className="w-16">Message:</label><textarea id="gb-msg" data-testid="gb-msg" value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} className="b95-field flex-1 resize-none" maxLength={300} /></div>
        {err && <p role="alert" className="text-red-700">{err}</p>}
        <div className="flex justify-end"><button type="submit" data-testid="gb-sign" className="b95-btn">Sign Guestbook</button></div>
      </form>
      <p className="mb-1 text-xs text-neutral-600">{all.length} entries · you are visitor #{1337 + mine.length}</p>
      <ul data-testid="gb-list" className="space-y-2">
        {all.map((g, i) => <li key={i} className="border border-[#c9a45a] bg-white p-2"><b className="text-[#000080]">{g.name}</b> <span className="text-xs text-neutral-500">from {g.from} · {g.date}</span><p className="mt-0.5">{g.msg}</p></li>)}
      </ul>
    </div>
  );
}

/* ============================ Notepad ============================ */
interface Note { name: string; text: string; saved: number }
const isNotes = (v: unknown): v is Note[] => isArr<Note>(v) && v.every((n) => n && typeof n.name === "string" && typeof n.text === "string");
export function Notepad() {
  const [notes, setNotes] = usePersisted<Note[]>("notes", [], isNotes);
  const [text, setText] = useState(""), [name, setName] = useState("untitled.txt"), [status, setStatus] = useState("Ready"), [picker, setPicker] = useState(false), [secret, setSecret] = useState(false);
  const unlock = useOs((s) => s.unlock);
  const onChange = (v: string) => {
    setText(v); setStatus("Modified");
    if (/xyzzy/i.test(v)) { unlock("xyzzy"); setSecret(true); }
  };
  const save = () => {
    const nm = name.trim().replace(/[^\w. -]/g, "") || "untitled.txt";
    setNotes((n) => [{ name: nm, text, saved: Date.now() }, ...n.filter((x) => x.name !== nm)]);
    setName(nm); setStatus(`Saved ${nm} (${text.length} bytes)`); unlock("notepad"); sfx.click();
  };
  return (
    <div className="relative flex h-full flex-col bg-[#c0c0c0] p-1">
      <div className="flex flex-wrap items-center gap-1 pb-1">
        <button data-testid="np-new" className="b95-btn !min-w-0" onClick={() => { setText(""); setName("untitled.txt"); setStatus("New document"); setSecret(false); }}>New</button>
        <button data-testid="np-open" className="b95-btn !min-w-0" onClick={() => setPicker((p) => !p)}>Open…</button>
        <button data-testid="np-save" className="b95-btn !min-w-0" onClick={save}>Save</button>
        <label className="ml-1 flex items-center gap-1">File:<input data-testid="np-name" value={name} onChange={(e) => setName(e.target.value)} className="b95-field w-32" /></label>
      </div>
      <textarea data-testid="np-text" aria-label="Note text" value={text} onChange={(e) => onChange(e.target.value)} spellCheck={false} className="b95-in mono min-h-0 flex-1 resize-none p-1.5 text-[13px] outline-none" placeholder="Start typing…" />
      <div className="b95-sunk mt-1 px-1.5 py-0.5" data-testid="np-status">{status}</div>
      {picker && (
        <div className="b95 absolute left-6 top-10 z-10 w-64 p-[3px]" data-testid="np-picker">
          <div className="b95-title px-1 font-bold">Open</div>
          <ul className="b95-in m-1 max-h-40 overflow-auto bg-white">
            {notes.length === 0 && <li className="p-2 text-neutral-500">No saved files.</li>}
            {notes.map((n) => <li key={n.name}><button data-testid={`np-file-${n.name}`} className="w-full px-2 py-0.5 text-left hover:bg-[#000080] hover:text-white" onClick={() => { setText(n.text); setName(n.name); setStatus(`Opened ${n.name}`); setPicker(false); }}>{n.name}</button></li>)}
          </ul>
          <div className="flex justify-end p-1"><button className="b95-btn" onClick={() => setPicker(false)}>Cancel</button></div>
        </div>
      )}
      {secret && (
        <div role="alertdialog" aria-label="Secret message" data-testid="np-secret" className="b95 absolute left-1/2 top-1/2 z-20 w-[300px] max-w-[92%] -translate-x-1/2 -translate-y-1/2 p-[3px]">
          <div className="b95-title px-1 font-bold">Notepad</div>
          <p className="p-3 text-[12px]">A hollow voice says: <i>&ldquo;Fool.&rdquo;</i><br /><br />Nothing happens. But somewhere in the Start menu, <b>Run…</b> now seems to know a word: <b className="mono">DOS</b>.</p>
          <div className="flex justify-center p-2"><button className="b95-btn" onClick={() => setSecret(false)}>OK</button></div>
        </div>
      )}
    </div>
  );
}

/* ============================ Dial-up ============================ */
const STEPS = ["Dialing 555-0199…", "Waiting for modem to answer…", "Handshaking (V.34, 28800 bps)…", "Verifying user name and password…", "Logging onto network…", "Connected!"];
export function Dialup() {
  const online = useOs((s) => s.online), setOnline = useOs((s) => s.setOnline), unlock = useOs((s) => s.unlock), sound = useOs((s) => s.sound), setSound = useOs((s) => s.setSound);
  const [phase, setPhase] = useState<"idle" | "dialing">("idle");
  const [step, setStep] = useState(0);
  const stop = useRef<() => void>(() => {});
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { stop.current(); if (timer.current) clearInterval(timer.current); }, []);
  const connect = () => {
    setPhase("dialing"); setStep(0);
    stop.current = sfx.dial();
    let s = 0;
    timer.current = setInterval(() => {
      s += 1; setStep(s);
      if (s >= STEPS.length - 1) { if (timer.current) clearInterval(timer.current); stop.current(); setTimeout(() => { setOnline(true); unlock("dialup"); setPhase("idle"); sfx.chime(); }, 700); }
    }, 1150);
  };
  const cancel = () => { if (timer.current) clearInterval(timer.current); stop.current(); setPhase("idle"); setStep(0); };
  const pct = Math.round((step / (STEPS.length - 1)) * 100);
  return (
    <div className="flex h-full flex-col gap-2 bg-[#c0c0c0] p-3" data-testid="dialup" data-online={online}>
      <div className="flex items-center gap-3"><svg width="40" height="40" viewBox="0 0 16 16" className="px" aria-hidden><rect x="1" y="6" width="14" height="6" fill="#808080" stroke="#000" strokeWidth=".5" /><rect x="3" y="3" width="10" height="3" fill="#c0c0c0" stroke="#000" strokeWidth=".5" /><rect x="3" y="8" width="2" height="1" fill="#0f0" /><rect x="6" y="8" width="2" height="1" fill="#f00" /></svg><div><b>{online ? "Connected to Cyber Net" : "Connect to Cyber Net"}</b><div className="text-[11px]">{online ? "28800 bps · Duration: online" : "Your phone line will be busy until you disconnect."}</div></div></div>
      {!online && phase === "idle" && (
        <div className="b95-sunk space-y-1.5 p-2">
          <div className="flex items-center gap-2"><label className="w-24" htmlFor="du-user">User name:</label><input id="du-user" className="b95-field flex-1" defaultValue="guest" /></div>
          <div className="flex items-center gap-2"><label className="w-24" htmlFor="du-pass">Password:</label><input id="du-pass" type="password" className="b95-field flex-1" defaultValue="hunter2" /></div>
          <div className="flex items-center gap-2"><span className="w-24">Phone number:</span><span className="mono">555-0199</span></div>
        </div>
      )}
      {phase === "dialing" && (
        <div className="space-y-2" data-testid="dialup-progress">
          <p data-testid="dialup-status" className="min-h-[1.2em]">{STEPS[step]}</p>
          <div className="b95-in h-5 p-[2px]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="flex h-full gap-[2px] overflow-hidden">{Array.from({ length: Math.floor(pct / 6) }, (_, i) => <i key={i} className="h-full w-[10px] shrink-0 bg-[#000080]" />)}</div></div>
          <p className="text-[11px] text-neutral-700">{sound ? "♪ Listen closely. That's the sound of 1995 connecting." : "Tip: turn the sound on to hear the modem handshake."}</p>
          {!sound && <button className="b95-btn" onClick={() => { setSound(true); setSoundEnabled(true); }}>Enable sound</button>}
        </div>
      )}
      <div className="mt-auto flex justify-end gap-2">
        {online && <button data-testid="dialup-disconnect" className="b95-btn" onClick={() => setOnline(false)}>Disconnect</button>}
        {!online && phase === "idle" && <button data-testid="dialup-connect" className="b95-btn font-bold" onClick={connect}>Connect</button>}
        {phase === "dialing" && <button data-testid="dialup-cancel" className="b95-btn" onClick={cancel}>Cancel</button>}
      </div>
    </div>
  );
}

/* ============================ Mine Sweeper ============================ */
const NUM = ["", "#0000ff", "#008000", "#ff0000", "#000080", "#800000", "#008080", "#000", "#808080"];
export function Mines() {
  const unlock = useOs((s) => s.unlock);
  const [board, setBoard] = useState<Board>(() => createBoard());
  const [flagMode, setFlagMode] = useState(false);
  const [secs, setSecs] = useState(0);
  const running = board.status === "playing";
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs((s) => Math.min(999, s + 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  const click = (i: number) => {
    if (flagMode) { setBoard((b) => toggleFlag(b, i)); return; }
    const next = reveal(board, i);
    if (next === board) return;
    if (board.status === "ready") unlock("mines");
    if (next.status === "won") { unlock("minesweeper-win"); sfx.chime(); }
    if (next.status === "lost") sfx.error();
    setBoard(next);
  };
  const reset = () => { setBoard(createBoard()); setSecs(0); };
  const led = (n: number) => String(Math.max(-99, n)).padStart(3, "0");
  const face = board.status === "won" ? "😎" : board.status === "lost" ? "😵" : "🙂";
  return (
    <div className="flex h-full flex-col items-center gap-2 bg-[#c0c0c0] p-2" data-testid="mines" data-status={board.status}>
      <div className="b95-sunk flex w-full items-center justify-between p-1.5">
        <span data-testid="mines-left" className="mono bg-black px-1 text-xl font-bold text-red-600">{led(flagsLeft(board))}</span>
        <button data-testid="mines-reset" aria-label="Restart game" onClick={reset} className="b95-btn !min-w-0 !px-1.5 text-xl leading-none">{face}</button>
        <span className="mono bg-black px-1 text-xl font-bold text-red-600">{led(secs)}</span>
      </div>
      <div className="b95-sunk grid p-[3px]" style={{ gridTemplateColumns: `repeat(${board.w}, 30px)` }} onContextMenu={(e) => e.preventDefault()}>
        {board.cells.map((c, i) => (
          <button key={i} data-testid={`cell-${i}`} aria-label={c.open ? (c.mine ? "mine" : `${c.n}`) : c.flag ? "flag" : "hidden"} onClick={() => click(i)}
            onContextMenu={(e) => { e.preventDefault(); setBoard((b) => toggleFlag(b, i)); }}
            className={`grid h-[30px] w-[30px] place-items-center text-sm font-black ${c.open ? "border border-[#808080] bg-[#c0c0c0]" : "b95"} ${board.status === "lost" && c.mine && c.open ? "!bg-red-500" : ""}`} style={{ color: NUM[c.n] }}>
            {c.open ? (c.mine ? "💣" : c.n || "") : c.flag ? "🚩" : ""}
          </button>
        ))}
      </div>
      <div className="flex w-full items-center justify-between gap-2">
        <button data-testid="mines-flagmode" aria-pressed={flagMode} onClick={() => setFlagMode((f) => !f)} className="b95-btn !min-w-0">🚩 Flag mode</button>
        <p data-testid="mines-msg" className="flex-1 text-right text-[11px]">{board.status === "won" ? "You cleared the field!" : board.status === "lost" ? "BOOM. Press the face to retry." : "8 mines · right-click or Flag mode to flag"}</p>
      </div>
    </div>
  );
}

/* ============================ MS-DOS Prompt ============================ */
export function Dos() {
  const online = useOs((s) => s.online), close = useOs((s) => s.closeApp);
  const [lines, setLines] = useState<string[]>(["WinNine 95 [Version 4.00.950]", "(C) Copyright nobody 1981-1995.", "", "Type HELP for a list of commands."]);
  const [v, setV] = useState("");
  const hist = useRef<string[]>([]), hi = useRef(0), end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [lines]);
  const run = (raw: string) => {
    const [cmd, ...rest] = raw.trim().split(/\s+/); const arg = rest.join(" ");
    const c = (cmd ?? "").toLowerCase();
    const out: string[] = [`C:\\WINDOWS>${raw}`];
    if (c === "help") out.push("HELP  DIR  TYPE  VER  CLS  ECHO  DATE  MEM  PING  WHOAMI  EXIT");
    else if (c === "dir") out.push(" Volume in drive C is WINNINE", "", "COMMAND  COM    93,890  08-24-95", "SECRET   TXT       212  01-01-95", "WINNINE  INI     1,024  08-24-95", "GAMES        <DIR>      07-04-95", "    3 file(s)     95,126 bytes");
    else if (c === "type") out.push(arg.toLowerCase() === "secret.txt" ? "If you are reading this, you have the instincts of a time traveler.\nOn any desktop, press: UP UP DOWN DOWN LEFT RIGHT LEFT RIGHT B A." : arg ? `File not found - ${arg.toUpperCase()}` : "Required parameter missing");
    else if (c === "ver") out.push("WinNine 95 [Version 4.00.950]");
    else if (c === "cls") { setLines([]); return; }
    else if (c === "echo") out.push(arg);
    else if (c === "date") out.push(`Current date is ${new Date().toDateString()}`);
    else if (c === "mem") out.push("655,360 bytes total conventional memory", "  8,192 bytes free. Please close some windows.");
    else if (c === "whoami") out.push("guest (probably)");
    else if (c === "ping") out.push(arg ? (online ? `Reply from ${arg}: bytes=32 time=412ms TTL=30` : "Request timed out. (Are you connected?)") : "Usage: PING host");
    else if (c === "exit") { close("dos"); return; }
    else if (c) { sfx.error(); out.push(`Bad command or file name`); }
    setLines((l) => [...l, ...out.flatMap((s) => s.split("\n"))]);
  };
  return (
    <div className="crt relative h-full overflow-auto bg-black p-2 text-[#c0c0c0]" onClick={() => document.getElementById("dos-in")?.focus()}>
      <pre className="mono whitespace-pre-wrap text-[13px] leading-[1.35]" data-testid="dos-out">{lines.join("\n")}</pre>
      <div className="mono flex text-[13px]"><span>C:\WINDOWS&gt;</span><input id="dos-in" data-testid="dos-input" autoFocus autoComplete="off" spellCheck={false} aria-label="DOS command" value={v} onChange={(e) => setV(e.target.value)} className="flex-1 bg-transparent text-[#c0c0c0] outline-none"
        onKeyDown={(e) => {
          if (e.key === "Enter") { hist.current.push(v); hi.current = hist.current.length; run(v); setV(""); }
          if (e.key === "ArrowUp") { e.stopPropagation(); hi.current = Math.max(0, hi.current - 1); setV(hist.current[hi.current] ?? ""); }
          if (e.key === "ArrowDown") { e.stopPropagation(); hi.current = Math.min(hist.current.length, hi.current + 1); setV(hist.current[hi.current] ?? ""); }
        }} /></div>
      <div ref={end} />
    </div>
  );
}
export { isObj };
