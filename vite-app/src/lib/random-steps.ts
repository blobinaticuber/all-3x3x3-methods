import type { KPuzzle } from "cubing/kpuzzle";
import { cube3x3x3 } from "cubing/puzzles";
import { blockPieces, parseBlock, type PieceSet } from "./nbrs";

export type Block = {
  name: string;
  pieces: string[]; // e.g. "EDGES 8"
};

/** The last step keeps at least this many edges and corners. */
const MIN_FINAL = 4;

const isMovable = (piece: string) => !piece.startsWith("CENTERS");

/** Every distinct simple block on the cube, under its shortest name. */
export function allBlocks(kpuzzle: KPuzzle): Block[] {
  const names: string[] = [];
  for (const a of ["", "U", "D", "u", "d", "E"])
    for (const b of ["", "F", "B", "f", "b", "S"])
      for (const c of ["", "R", "L", "r", "l", "M"]) names.push(a + b + c);

  // Shorter names first, then outer layers before wide and slice layers.
  const awkwardness = (name: string) =>
    name.length * 10 + [...name].filter((ch) => !"UDFBRL".includes(ch)).length;
  names.sort((a, b) => awkwardness(a) - awkwardness(b));

  const blocks = new Map<string, Block>();
  for (const name of names.filter(Boolean)) {
    const set: PieceSet = blockPieces(kpuzzle, parseBlock(name));
    const pieces = Object.entries(set).flatMap(([orbit, ids]) =>
      [...ids].map((id) => `${orbit} ${id}`),
    );
    const key = [...pieces].sort().join();
    if (pieces.length > 0 && !blocks.has(key)) blocks.set(key, { name, pieces });
  }
  return [...blocks.values()];
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)]!;
}

/** Names the unsolved pieces exactly, always taking the biggest block that fits. */
function coverRemaining(blocks: Block[], solved: Set<string>, random: () => number): string {
  const left = new Set(blocks.flatMap((b) => b.pieces).filter((p) => !solved.has(p)));
  const terms: string[] = [];

  while (left.size > 0) {
    const fitting = blocks.filter((b) => b.pieces.every((p) => left.has(p)));
    const biggest = Math.max(...fitting.map((b) => b.pieces.length));
    const block = pick(fitting.filter((b) => b.pieces.length === biggest), random);
    terms.push(block.name);
    block.pieces.forEach((p) => left.delete(p));
  }
  return terms.join("+");
}

/** Returns a string like "dL>dR>...": each step lists only newly solved pieces. */
export async function randomSteps(
  stepCount?: number,
  random: () => number = Math.random,
): Promise<string> {
  const count = stepCount ?? 2 + Math.floor(random() * 7);
  if (!Number.isInteger(count) || count < 2 || count > 8) {
    throw new Error("stepCount must be a whole number from 2 to 8");
  }

  const blocks = allBlocks(await cube3x3x3.kpuzzle());
  const solved = new Set<string>();
  const steps: string[] = [];
  let free = 20; // 12 edges + 8 corners

  for (let stepsLeft = count - 1; stepsLeft > 0; stepsLeft--) {
    // Share the pieces out so early steps don't use up the whole cube.
    const spare = free - MIN_FINAL;
    const limit = Math.min(Math.ceil(spare / stepsLeft) + 1, spare - (stepsLeft - 1));

    const candidates = blocks.filter((b) => {
      const movable = b.pieces.filter(isMovable).length;
      return movable > 0 && movable <= limit && !b.pieces.some((p) => solved.has(p));
    });

    // Choose a size first; otherwise the many single pieces dominate.
    const sizes = [...new Set(candidates.map((b) => b.pieces.filter(isMovable).length))];
    const size = pick(sizes, random);
    const block = pick(
      candidates.filter((b) => b.pieces.filter(isMovable).length === size),
      random,
    );

    steps.push(block.name);
    block.pieces.forEach((p) => solved.add(p));
    free -= size;
  }

  steps.push(coverRemaining(blocks, solved, random));
  return steps.join(">");
}
