import type { TwistyPlayerConfig } from "cubing/twisty";
import type { KPuzzle } from "cubing/kpuzzle";

// Every piece is named by the faces it touches, in cubing.js order: sticker i
// of a piece is the i-th letter. That is all the geometry we need.
const PIECES = {
  EDGES: "UF UR UB UL DF DR DB DL FR FL BR BL".split(" "),
  CORNERS: "UFR URB UBL ULF DRF DFL DLB DBR".split(" "),
  CENTERS: "U L F R B D".split(" "),
};

type Selector = (piece: string) => boolean;

export type PieceSet = Record<"EDGES" | "CORNERS" | "CENTERS", Set<number>>;

export function blockPieces(_kpuzzle: KPuzzle, selects: Selector): PieceSet {
  const idsInOrbit = (pieces: string[]) => {
    const ids = new Set<number>();
    pieces.forEach((piece, id) => {
      if (selects(piece)) ids.add(id);
    });
    return ids;
  };

  return {
    EDGES: idsInOrbit(PIECES.EDGES),
    CORNERS: idsInOrbit(PIECES.CORNERS),
    CENTERS: idsInOrbit(PIECES.CENTERS),
  };
}

const has = (face: string): Selector => (piece) => piece.includes(face);
const lacks = (faces: string): Selector => (piece) => ![...faces].some((f) => piece.includes(f));

const LAYERS: Record<string, Selector> = {
  U: has("U"), D: has("D"), R: has("R"), L: has("L"), F: has("F"), B: has("B"),
  // A wide layer is everything except the opposite face.
  u: lacks("D"), d: lacks("U"), r: lacks("L"), l: lacks("R"), f: lacks("B"), b: lacks("F"),
  // A slice touches neither of its two faces.
  E: lacks("UD"), M: lacks("RL"), S: lacks("FB"),
};

const AXES = ["UuDdE", "RrLlM", "FfBbS"];

/** A block is the intersection of its layers. */
export function parseBlock(notation: string): Selector {
  const layers = [...notation].map((char) => {
    const layer = LAYERS[char];
    if (!layer) throw new Error(`Unknown layer "${char}" in "${notation}"`);
    return layer;
  });
  if (layers.length === 0) throw new Error("Empty block");
  if (AXES.some((axis) => [...notation].filter((c) => axis.includes(c)).length > 1)) {
    throw new Error(`"${notation}" uses one axis twice; not a simple block`);
  }
  return (piece) => layers.every((inLayer) => inLayer(piece));
}

export type Axis = "x" | "y" | "z";

/**
 * "solved"      - no brackets: every sticker in its real colour
 * "oriented"    - [O(x|y|z)]: only the sticker that shows orientation, in grey
 * "members"     - {..} without brackets: right pieces, identity unknown (all grey)
 * "misoriented" - [-O]: nothing is known about these pieces
 */
export type Show = "solved" | "oriented" | "members" | "misoriented";

export type Term = { op: "+" | "-"; selects: Selector; show: Show; axis: Axis };

// C(), E() and X() pick pieces by how many stickers they have.
const STICKER_COUNT: Record<string, number> = { C: 3, E: 2, X: 1 };

// An edge's key sticker is the one on the first of these faces that it has.
// Only that sticker is shown when the edge is oriented.
const EDGE_ORDER: Record<Axis, string> = {
  x: "FBRLUD", // F/B stickers, R/L on the S-slice edges: R and L turns flip
  y: "RLUDFB", // R/L stickers, U/D on the M-slice edges: U and D turns flip
  z: "UDFBRL", // U/D stickers, F/B on the E-slice edges: F and B turns flip
};
// Corners and centres show the sticker on the chosen axis, if they have one.
const AXIS_FACES: Record<Axis, string> = { x: "RL", y: "UD", z: "FB" };

function parseTerm(op: "+" | "-", source: string): Term {
  // The page writes operations inside a function too: C(U[-O]), E([O(z)]).
  // Move them outside so both spellings parse the same way.
  let body = source;
  if (/^[CEX]\(/.test(body) && body.endsWith("])")) {
    const bracket = body.lastIndexOf("[");
    if (bracket > 0) body = `${body.slice(0, bracket)})${body.slice(bracket, -1)}`;
  }

  if (!body) throw new Error("Cannot parse empty term");

  let subject = body;
  let allowed: string | undefined;
  let operation: string | undefined;

  const operationStart = body.lastIndexOf("[");
  if (operationStart >= 0) {
    if (!body.endsWith("]")) throw new Error(`Cannot parse term "${body}"`);
    operation = body.slice(operationStart + 1, -1);
    subject = body.slice(0, operationStart);
  }

  const allowedStart = subject.indexOf("{");
  if (allowedStart >= 0) {
    if (!subject.endsWith("}")) throw new Error(`Cannot parse term "${body}"`);
    allowed = subject.slice(allowedStart + 1, -1);
    subject = subject.slice(0, allowedStart);
  }

  // {..} only says which colours may fill the slots. Grey stickers look the
  // same whichever piece it is, so it is validated and otherwise unused.
  allowed?.split(",").forEach(parseBlock);

  let selects: Selector;
  const fn = /^([CEX])\((.*)\)$/.exec(subject);
  if (fn) {
    const [, name = "", group = ""] = fn;
    const blocks = group === "" || group === "." ? null : group.split("+").map(parseBlock);
    selects = (piece) =>
      piece.length === STICKER_COUNT[name] && (!blocks || blocks.some((block) => block(piece)));
  } else if (subject) {
    selects = parseBlock(subject);
  } else if (operation !== undefined) {
    selects = () => true;
  } else {
    throw new Error(`Cannot parse term "${body}"`);
  }

  if (operation === undefined) {
    return { op, selects, show: allowed === undefined ? "solved" : "members", axis: "y" };
  }
  if (operation === "-O") return { op, selects, show: "misoriented", axis: "y" };
  const orientation = /^O\(([xyz])\)$/.exec(operation);
  if (!orientation) {
    throw new Error(`Unsupported operation "[${operation}]": use [O(x)], [O(y)], [O(z)] or [-O]`);
  }
  return { op, selects, show: "oriented", axis: orientation[1] as Axis };
}

export function parseExpression(notation: string): Term[] {
  // Split before each + or - that is not inside (), [] or {}.
  const parts = notation
    .replace(/\s+/g, "")
    .split(/(?=[+-](?![^([{]*[)\]}]))/);
  return parts.map((part) =>
    /^[+-]/.test(part)
      ? parseTerm(part[0] as "+" | "-", part.slice(1))
      : parseTerm("+", part),
  );
}

// Ordered so that when terms overlap, the higher value wins.
const MASKS = ["ignored", "oriented", "regular"] as const;

function stickerMask(terms: Term[], piece: string, face: string) {
  let level = 0;
  for (const { op, selects, show, axis } of terms) {
    if (!selects(piece)) continue;
    if (op === "-" || show === "misoriented") {
      level = 0;
      continue;
    }
    const order = piece.length === 2 ? EDGE_ORDER[axis] : AXIS_FACES[axis];
    const showsOrientation = face === [...order].find((f) => piece.includes(f));
    if (show === "solved") level = 2;
    else if (show === "members" || showsOrientation) level = Math.max(level, 1);
  }
  return MASKS[level]!;
}

export function toStickeringMask(terms: Term[]) {
  const orbit = (pieces: string[]) => ({
    pieces: pieces.map((piece) => ({
      facelets: [...piece].map((face) => stickerMask(terms, piece, face)),
    })),
  });
  return {
    orbits: {
      EDGES: orbit(PIECES.EDGES),
      CORNERS: orbit(PIECES.CORNERS),
      CENTERS: orbit(PIECES.CENTERS),
    },
  };
}

export function nbrsToConfig(notation: string): TwistyPlayerConfig {
  return {
    puzzle: "3x3x3",
    experimentalStickeringMaskOrbits: toStickeringMask(parseExpression(notation)),
  };
}
