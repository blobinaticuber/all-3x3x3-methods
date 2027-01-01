import { cube3x3x3 } from "cubing/puzzles";
import type { KPuzzle } from "cubing/kpuzzle";
import { blockPieces, parseExpression } from "./nbrs";
import { allBlocks } from "./random-steps";

type PieceId = string;
type Progress = "unoriented" | "oriented" | "solved";
type CandidateFamily = "block" | "function";

interface Candidate {
  notation: string;
  show: "oriented" | "solved";
  family: CandidateFamily;
  pieces: ReadonlySet<PieceId>;
}

export interface GenerateMethodOptions {
  /** Maximum number of steps before completing the remaining pieces. Default: 8. */
  maxSteps?: number;
  /** Probability of combining two disjoint terms into one step. Default: 0.35. */
  bundleChance?: number;
  /** Probability of choosing an orientation step when one is available. Default: 0.35. */
  orientationChance?: number;
  /** Custom deterministic RNG returning [0, 1). Default: Math.random. */
  rng?: () => number;
}

function piecesFor(kpuzzle: KPuzzle, notation: string): Candidate | null {
  const [term] = parseExpression(notation);
  if (!term || (term.show !== "oriented" && term.show !== "solved")) {
    return null;
  }

  const selected = blockPieces(kpuzzle, term.selects);
  const pieces = new Set<PieceId>([
    ...[...selected.CORNERS].map((id) => `CORNERS:${id}`),
    ...[...selected.EDGES].map((id) => `EDGES:${id}`),
  ]);

  return pieces.size === 0
    ? null
    : {
        notation,
        show: term.show,
        family: /^[CE]\(/.test(notation) ? "function" : "block",
        pieces,
      };
}

function createCandidates(kpuzzle: KPuzzle): Candidate[] {
  const blocks = allBlocks(kpuzzle);
  const candidates: Candidate[] = [];

  for (const { name } of blocks) {
    const solved = piecesFor(kpuzzle, name);
    if (solved) candidates.push(solved);
    for (const axis of ["x", "y", "z"] as const) {
      const oriented = piecesFor(kpuzzle, `${name}[O(${axis})]`);
      if (oriented) candidates.push(oriented);
    }
  }

  const groups = ["", ...blocks.map(({ name }) => name)];
  for (const group of groups) {
    const corners = `C(${group})`;
    const edges = `E(${group})`;
    for (const notation of [corners, edges]) {
      const solved = piecesFor(kpuzzle, notation);
      if (solved) candidates.push(solved);
    }

    for (const axis of ["x", "y", "z"] as const) {
      for (const notation of [
        `C(${group}[O(${axis})])`,
        `E(${group}[O(${axis})])`,
      ]) {
        const oriented = piecesFor(kpuzzle, notation);
        if (oriented) candidates.push(oriented);
      }
    }
  }

  return candidates;
}

function hasProgress(candidate: Candidate, state: Map<PieceId, Progress>): boolean {
  if (candidate.show === "solved") {
    return [...candidate.pieces].some((piece) => state.get(piece) !== "solved");
  }
  return (
    [...candidate.pieces].every((piece) => state.get(piece) !== "solved") &&
    [...candidate.pieces].some((piece) => state.get(piece) === "unoriented")
  );
}

function applyCandidate(candidate: Candidate, state: Map<PieceId, Progress>): void {
  for (const piece of candidate.pieces) {
    if (candidate.show === "solved") {
      state.set(piece, "solved");
    } else if (state.get(piece) === "unoriented") {
      state.set(piece, "oriented");
    }
  }
}

function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)]!;
}

function pickCandidate(
  candidates: readonly Candidate[],
  state: Map<PieceId, Progress>,
  show: Candidate["show"],
  rng: () => number,
): Candidate | undefined {
  const eligible = candidates.filter(
    (candidate) => candidate.show === show && hasProgress(candidate, state),
  );
  if (eligible.length === 0) return undefined;

  const families = [...new Set(eligible.map((candidate) => candidate.family))];
  const familyCandidates = eligible.filter(
    (candidate) => candidate.family === pick(families, rng),
  );
  const sizes = [
    ...new Set(
      familyCandidates.map(
        (candidate) =>
          [...candidate.pieces].filter((piece) =>
            show === "solved"
              ? state.get(piece) !== "solved"
              : state.get(piece) === "unoriented",
          ).length,
      ),
    ),
  ];
  const size = pick(sizes, rng);
  return pick(
    familyCandidates.filter(
      (candidate) =>
        [...candidate.pieces].filter((piece) =>
          show === "solved"
            ? state.get(piece) !== "solved"
            : state.get(piece) === "unoriented",
        ).length === size,
    ),
    rng,
  );
}

function isSolved(state: Map<PieceId, Progress>): boolean {
  return [...state.values()].every((progress) => progress === "solved");
}

function validateProbability(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`${name} must be between 0 and 1`);
  }
}

export async function generateNbrsMethod(
  options: GenerateMethodOptions = {},
): Promise<string> {
  const {
    maxSteps = 8,
    bundleChance = 0.35,
    orientationChance = 0.35,
    rng = Math.random,
  } = options;

  if (!Number.isInteger(maxSteps) || maxSteps < 1) {
    throw new Error("maxSteps must be a positive whole number");
  }
  validateProbability("bundleChance", bundleChance);
  validateProbability("orientationChance", orientationChance);

  const kpuzzle = await cube3x3x3.kpuzzle();
  const candidates = createCandidates(kpuzzle);
  const allPieces = blockPieces(kpuzzle, () => true);
  const state = new Map<PieceId, Progress>([
    ...[...allPieces.CORNERS].map((id) => [`CORNERS:${id}`, "unoriented"] as const),
    ...[...allPieces.EDGES].map((id) => [`EDGES:${id}`, "unoriented"] as const),
  ]);
  const steps: string[] = [];

  while (!isSolved(state) && steps.length < maxSteps - 1) {
    const preferredShow = rng() < orientationChance ? "oriented" : "solved";
    const first =
      pickCandidate(candidates, state, preferredShow, rng) ??
      pickCandidate(candidates, state, preferredShow === "oriented" ? "solved" : "oriented", rng);
    if (!first) break;

    const chosen = [first];
    const nextState = new Map(state);
    applyCandidate(first, nextState);

    if (rng() < bundleChance) {
      const secondCandidates = candidates.filter(
        (candidate) =>
          ![...candidate.pieces].some((piece) => first.pieces.has(piece)) &&
          hasProgress(candidate, nextState),
      );
      const second = secondCandidates.length
        ? pick(secondCandidates, rng)
        : undefined;
      if (second) {
        chosen.push(second);
        applyCandidate(second, nextState);
      }
    }

    state.clear();
    for (const [piece, progress] of nextState) state.set(piece, progress);
    steps.push(chosen.map((candidate) => candidate.notation).join("+"));
  }

  if (!isSolved(state)) {
    steps.push("C()+E()");
  }
  return steps.join(">");
}
