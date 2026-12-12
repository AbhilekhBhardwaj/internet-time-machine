import { beforeEach, describe, expect, it } from "vitest";
import { matchKb } from "@/lib/atlas";
import { createBoard, flagsLeft, neighbours, reveal, toggleFlag, type Board } from "@/lib/minesweeper";
import { __resetStorageCache, loadJSON, removeKey, saveJSON } from "@/lib/storage";

const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

describe("minesweeper", () => {
  it("places exactly the right number of mines, never under the first click", () => {
    for (let s = 1; s < 40; s++) {
      const b = reveal(createBoard(8, 8, 8), 27, seeded(s));
      expect(b.cells.filter((c) => c.mine)).toHaveLength(8);
      expect(b.cells[27].mine).toBe(false);
      for (const n of neighbours(b, 27)) expect(b.cells[n].mine).toBe(false);
      expect(b.status === "playing" || b.status === "won").toBe(true);
    }
  });
  it("computes adjacent-mine counts", () => {
    const b = reveal(createBoard(8, 8, 8), 0, seeded(3));
    b.cells.forEach((c, i) => expect(c.n).toBe(neighbours(b, i).filter((j) => b.cells[j].mine).length));
  });
  it("revealing a mine loses and exposes every mine", () => {
    let b = reveal(createBoard(8, 8, 8), 0, seeded(5));
    const m = b.cells.findIndex((c) => c.mine);
    b = reveal(b, m);
    expect(b.status).toBe("lost");
    expect(b.cells.filter((c) => c.mine).every((c) => c.open)).toBe(true);
  });
  it("clearing every safe square wins", () => {
    let b: Board = reveal(createBoard(8, 8, 8), 0, seeded(9));
    for (let i = 0; i < b.cells.length && b.status !== "won"; i++) if (!b.cells[i].mine) b = reveal(b, i);
    expect(b.status).toBe("won");
  });
  it("no further moves after the game ends", () => {
    let b = reveal(createBoard(8, 8, 8), 0, seeded(5));
    const m = b.cells.findIndex((c) => c.mine);
    b = reveal(b, m);
    expect(reveal(b, 1)).toBe(b);
    expect(toggleFlag(b, 1)).toBe(b);
  });
  it("flags toggle, count down and block reveal", () => {
    let b = createBoard(8, 8, 8);
    b = toggleFlag(b, 10);
    expect(flagsLeft(b)).toBe(7);
    expect(b.cells[10].flag).toBe(true);
    const r = reveal(b, 10, seeded(2));
    expect(r.cells[10].open).toBe(false);
    expect(flagsLeft(toggleFlag(b, 10))).toBe(8);
  });
  it("can restart with a fresh board", () => {
    const b = createBoard();
    expect(b.status).toBe("ready");
    expect(b.cells.every((c) => !c.open && !c.mine)).toBe(true);
  });
});

describe("Atlas (local assistant)", () => {
  it("answers era questions deterministically", () => {
    expect(matchKb("What was the internet like in 1995?").text).toMatch(/1995/);
    expect(matchKb("how did web 2.0 change things").text).toMatch(/2005/);
    expect(matchKb("Tell me about dial-up modems").text).toMatch(/phone line/i);
    expect(matchKb("What was the internet like in 1995?").text).toBe(matchKb("What was the internet like in 1995?").text);
  });
  it("matches the secret only for the specific question", () => {
    const r = matchKb("What is the answer to life, the universe and everything?");
    expect(r.secret).toBe("ai-secret");
    expect(r.text).toMatch(/42/);
    expect(matchKb("what is the meaning of life").secret).toBe("ai-secret");
    expect(matchKb("tell me about 2015").secret).toBeUndefined();
  });
  it("falls back politely when it doesn't know", () => {
    const r = matchKb("blorp zork wibble");
    expect(r.matched).toBe(false);
    expect(r.text).toMatch(/1995/);
    expect(matchKb("   ").matched).toBe(false);
  });
});

describe("storage helpers", () => {
  beforeEach(() => { delete (globalThis as unknown as { localStorage?: unknown }).localStorage; __resetStorageCache(); });
  it("falls back to memory when localStorage does not exist", () => {
    expect(saveJSON("itm:t", { a: 1 })).toBe(false);
    expect(loadJSON("itm:t", null)).toEqual({ a: 1 });
    removeKey("itm:t");
    expect(loadJSON("itm:t", "gone")).toBe("gone");
  });
  it("returns the fallback for bad JSON or failed validation", () => {
    saveJSON("itm:x", "text");
    expect(loadJSON("itm:x", 5, (v): v is number => typeof v === "number")).toBe(5);
  });
});
