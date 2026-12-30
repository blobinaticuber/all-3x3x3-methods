import type { KPuzzle } from "cubing/kpuzzle";
import { cube3x3x3 } from "cubing/puzzles";
import type { TwistyPlayerConfig } from "cubing/twisty";


const LAYERS = {
  U: ["U"], D: ["D"], R: ["R"], L: ["L"], F: ["F"], B: ["B"],
  u: ["U", "E"], d: ["D", "E"],
  r: ["R", "M"], l: ["L", "M"],
  f: ["F", "S"], b: ["B", "S"],
  M: ["M"], E: ["E"], S: ["S"],
} as const;

export type Layer = keyof typeof LAYERS;

const AXES = ["UuDdE", "RrLlM", "FfBbS"];

const ORBITS = ["EDGES", "CORNERS", "CENTERS"] as const;
type Orbit = (typeof ORBITS)[number];

export type PieceSet = Record<Orbit, Set<number>>;

function isLayer(char: string): char is Layer {
  return Object.hasOwn(LAYERS, char);
}

export function parseBlock(notation: string): Layer[] {
    const chars = [...notation.trim()];
    if (chars.length === 0) throw new Error("Empty NBRS string");

     const layers = chars.map((char) => {
    if (!isLayer(char)) throw new Error(`Unknown layer "${char}" in "${notation}"`);
    return char;
  });
 
  for (const axis of AXES) {
    if (layers.filter((layer) => axis.includes(layer)).length > 1) {
      throw new Error(`"${notation}" uses one axis twice; not a simple block`);
    }
  }
  return layers;
}

function piecesInLayer(kpuzzle: KPuzzle, layer: Layer, orbit: Orbit): Set<number> {
  const result = new Set<number>();
  for (const move of LAYERS[layer]) {
    const { permutation, orientationDelta } =
      kpuzzle.moveToTransformation(move).transformationData[orbit];
    permutation.forEach((from, i) => {
      if (from !== i || orientationDelta[i] !== 0) result.add(i);
    });
  }
  return result;
}

export function blockPieces(kpuzzle: KPuzzle, layers: Layer[]): PieceSet {
  const intersect = (orbit: Orbit): Set<number> =>
    layers
      .map((layer) => piecesInLayer(kpuzzle, layer, orbit))
      .reduce((a, b) => new Set([...a].filter((i) => b.has(i))));
 
  return {
    EDGES: intersect("EDGES"),
    CORNERS: intersect("CORNERS"),
    CENTERS: intersect("CENTERS"),
  };
}

export type Term = { op: "+" | "-"; layers: Layer[] };

export function parseExpression(notation: string): Term[] {
  // The capture group keeps the operators: "d-dFR" -> ["d", "-", "dFR"]
  const parts = notation.split(/([+-])/);
  const terms: Term[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    terms.push({
      op: parts[i - 1] === "-" ? "-" : "+",
      layers: parseBlock(parts[i]!),
    });
  }
  return terms;
}

export function expressionPieces(kpuzzle: KPuzzle, terms: Term[]): PieceSet {
  const result: PieceSet = {
    EDGES: new Set(),
    CORNERS: new Set(),
    CENTERS: new Set(),
  };

  for (const { op, layers } of terms) {
    const block = blockPieces(kpuzzle, layers);
    for (const orbit of ORBITS) {
      for (const piece of block[orbit]) {
        if (op === "+") result[orbit].add(piece);
        else result[orbit].delete(piece);
      }
    }
  }
  return result;
}

export function toStickeringMask(kpuzzle: KPuzzle, pieces: PieceSet): string {
  return ORBITS.map((orbit) => {
    const { numPieces } = kpuzzle.definition.orbits.find((o) => o.orbitName === orbit)!;
    const chars = Array.from({ length: numPieces }, (_, i) =>
      pieces[orbit].has(i) ? "-" : "I",
    );
    return `${orbit}:${chars.join("")}`;
  }).join(",");
}

export async function nbrsToConfig(notation: string): Promise<TwistyPlayerConfig> {
  const terms = parseExpression(notation);
  const kpuzzle = await cube3x3x3.kpuzzle();
  return {
    puzzle: "3x3x3",
    experimentalStickeringMaskOrbits: toStickeringMask(
      kpuzzle,
      expressionPieces(kpuzzle, terms),
    ),
  };
}