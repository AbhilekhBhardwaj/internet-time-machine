export interface Cell { mine: boolean; open: boolean; flag: boolean; n: number }
export interface Board { w: number; h: number; mines: number; cells: Cell[]; placed: boolean; status: "ready" | "playing" | "won" | "lost" }

export const createBoard = (w = 8, h = 8, mines = 8): Board => ({
  w, h, mines, placed: false, status: "ready",
  cells: Array.from({ length: w * h }, () => ({ mine: false, open: false, flag: false, n: 0 })),
});

export function neighbours(b: Pick<Board, "w" | "h">, i: number): number[] {
  const x = i % b.w, y = Math.floor(i / b.w), out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < b.w && ny < b.h) out.push(ny * b.w + nx);
  }
  return out;
}

/** Mines are placed on the first reveal so the first click (and its neighbours) is always safe. */
function place(b: Board, safe: number, rng: () => number): Board {
  const banned = new Set([safe, ...neighbours(b, safe)]);
  const pool = b.cells.map((_, i) => i).filter((i) => !banned.has(i));
  for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
  const cells = b.cells.map((c) => ({ ...c }));
  pool.slice(0, b.mines).forEach((i) => (cells[i].mine = true));
  cells.forEach((c, i) => (c.n = neighbours(b, i).filter((j) => cells[j].mine).length));
  return { ...b, cells, placed: true };
}

export function reveal(board: Board, i: number, rng: () => number = Math.random): Board {
  if (board.status === "won" || board.status === "lost") return board;
  let b = board.placed ? board : place(board, i, rng);
  if (b.cells[i].open || b.cells[i].flag) return board.placed ? board : b;
  const cells = b.cells.map((c) => ({ ...c }));
  if (cells[i].mine) {
    cells.forEach((c) => { if (c.mine) c.open = true; });
    return { ...b, cells, status: "lost" };
  }
  const stack = [i];
  while (stack.length) {
    const k = stack.pop()!;
    if (cells[k].open || cells[k].flag) continue;
    cells[k].open = true;
    if (cells[k].n === 0) stack.push(...neighbours(b, k));
  }
  b = { ...b, cells, status: "playing" };
  const won = cells.every((c) => c.mine || c.open);
  return won ? { ...b, status: "won", cells: cells.map((c) => (c.mine ? { ...c, flag: true } : c)) } : b;
}

export function toggleFlag(b: Board, i: number): Board {
  if (b.status === "won" || b.status === "lost" || b.cells[i].open) return b;
  const cells = b.cells.map((c, k) => (k === i ? { ...c, flag: !c.flag } : c));
  return { ...b, cells };
}
export const flagsLeft = (b: Board) => b.mines - b.cells.filter((c) => c.flag).length;
