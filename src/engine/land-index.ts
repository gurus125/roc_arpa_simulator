import { Vec2 } from "../core/vec";

/*
 * Indexes of a drawn or imported coastline, so that the radar does not test every edge of it for every echo. An
 * imported chart area has tens of thousands of edges; testing them all for each coast sample and each speck of sea
 * clutter made a frame take 20 to 300 ms. The answers are exactly those of testing every edge (tests/b63-land-index).
 * Built once for each coastline (kept against the arrays, which do not change during an exercise).
 */

/** Edges filed in the squares of a grid that their bounding boxes touch. */
export interface EdgeGrid {
  /** Side of a square, NM. */
  cell: number;
  /** Square (i0, j0) is the one at the south-west corner; ni by nj squares. */
  i0: number;
  j0: number;
  ni: number;
  nj: number;
  /** For each square (i - i0) + ni * (j - j0), the numbers of the edges in it. */
  cells: (number[] | undefined)[];
  /** For not visiting an edge twice in one query: the query number that last visited each edge. */
  stamp: Int32Array;
  query: number;
}

/** Most squares in a grid: the square is made larger for a very large area. */
const MAX_CELLS = 1 << 20;

const grids = new WeakMap<object, EdgeGrid>();

/** The grid of a list of edges (made at the first call; the list must not change afterwards). */
export function edgeGrid(edges: readonly { a: Vec2; b: Vec2 }[]): EdgeGrid {
  const hit = grids.get(edges);
  if (hit) return hit;
  let w = Infinity, e = -Infinity, s = Infinity, n = -Infinity, total = 0;
  for (const x of edges) {
    w = Math.min(w, x.a.e, x.b.e);
    e = Math.max(e, x.a.e, x.b.e);
    s = Math.min(s, x.a.n, x.b.n);
    n = Math.max(n, x.a.n, x.b.n);
    total += Math.hypot(x.b.e - x.a.e, x.b.n - x.a.n);
  }
  // About four edges' length to a square, so that a square holds a few edges; larger when the area would need too many.
  let cell = edges.length > 0 ? Math.max(0.01, (4 * total) / edges.length) : 1;
  if (edges.length > 0) while (((e - w) / cell + 1) * ((n - s) / cell + 1) > MAX_CELLS) cell *= 2;
  const i0 = edges.length > 0 ? Math.floor(w / cell) : 0, j0 = edges.length > 0 ? Math.floor(s / cell) : 0;
  const ni = edges.length > 0 ? Math.floor(e / cell) - i0 + 1 : 1, nj = edges.length > 0 ? Math.floor(n / cell) - j0 + 1 : 1;
  const cells: (number[] | undefined)[] = new Array(ni * nj);
  edges.forEach((x, k) => {
    const a0 = Math.floor(Math.min(x.a.e, x.b.e) / cell) - i0, a1 = Math.floor(Math.max(x.a.e, x.b.e) / cell) - i0;
    const b0 = Math.floor(Math.min(x.a.n, x.b.n) / cell) - j0, b1 = Math.floor(Math.max(x.a.n, x.b.n) / cell) - j0;
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) (cells[i + ni * j] ??= []).push(k);
  });
  const g: EdgeGrid = { cell, i0, j0, ni, nj, cells, stamp: new Int32Array(edges.length), query: 0 };
  grids.set(edges, g);
  return g;
}

/**
 * Every edge whose square the segment from `o` to `p` passes through, once each, in no particular order (a superset of
 * the edges the segment crosses). `visit` returns true to stop. Squares are walked along the segment (Amanatides and
 * Woo), with the squares on both sides of a corner the segment passes exactly through.
 */
export function edgesAlong(g: EdgeGrid, o: Vec2, p: Vec2, visit: (edge: number) => boolean | void): boolean {
  const q = ++g.query;
  if (q >= 0x7fffffff) {
    g.stamp.fill(0);
    g.query = 1;
  }
  const cellVisit = (i: number, j: number): boolean => {
    const ci = i - g.i0, cj = j - g.j0;
    if (ci < 0 || cj < 0 || ci >= g.ni || cj >= g.nj) return false;
    const list = g.cells[ci + g.ni * cj];
    if (!list) return false;
    for (const k of list) {
      if (g.stamp[k] === g.query) continue;
      g.stamp[k] = g.query;
      if (visit(k)) return true;
    }
    return false;
  };
  const c = g.cell;
  let i = Math.floor(o.e / c), j = Math.floor(o.n / c);
  const iEnd = Math.floor(p.e / c), jEnd = Math.floor(p.n / c);
  const de = p.e - o.e, dn = p.n - o.n;
  const si = de > 0 ? 1 : de < 0 ? -1 : 0, sj = dn > 0 ? 1 : dn < 0 ? -1 : 0;
  // Parameter (0 at o, 1 at p) of the next square boundary in each direction, and the step between boundaries.
  let tMaxI = si === 0 ? Infinity : ((si > 0 ? (i + 1) * c : i * c) - o.e) / de;
  let tMaxJ = sj === 0 ? Infinity : ((sj > 0 ? (j + 1) * c : j * c) - o.n) / dn;
  const tDeltaI = si === 0 ? Infinity : Math.abs(c / de);
  const tDeltaJ = sj === 0 ? Infinity : Math.abs(c / dn);
  if (cellVisit(i, j)) return true;
  let steps = Math.abs(iEnd - i) + Math.abs(jEnd - j);
  while (steps > 0) {
    if (tMaxI < tMaxJ - 1e-12) {
      i += si;
      tMaxI += tDeltaI;
      steps--;
    } else if (tMaxJ < tMaxI - 1e-12) {
      j += sj;
      tMaxJ += tDeltaJ;
      steps--;
    } else {
      // Through a corner: the two squares beside it as well.
      if (cellVisit(i + si, j) || cellVisit(i, j + sj)) return true;
      i += si;
      j += sj;
      tMaxI += tDeltaI;
      tMaxJ += tDeltaJ;
      steps -= 2;
    }
    if (cellVisit(i, j)) return true;
  }
  // Rounding can leave the walk one square short: the end square is always looked at.
  return cellVisit(iEnd, jEnd);
}

/** A closed outline's edges filed by bands of northing, for the even-odd test of a point. */
interface BandIndex {
  s: number;
  h: number;
  bands: Int32Array[];
}

const bandIndexes = new WeakMap<object, BandIndex>();

function bandIndex(poly: readonly Vec2[]): BandIndex {
  const hit = bandIndexes.get(poly);
  if (hit) return hit;
  let s = Infinity, n = -Infinity;
  for (const p of poly) {
    s = Math.min(s, p.n);
    n = Math.max(n, p.n);
  }
  const count = Math.max(1, Math.min(4096, Math.ceil(poly.length / 8)));
  const h = Math.max((n - s) / count, 1e-9);
  const lists: number[][] = Array.from({ length: count }, () => []);
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const lo = Math.min(poly[i]!.n, poly[j]!.n), hi = Math.max(poly[i]!.n, poly[j]!.n);
    const b0 = Math.max(0, Math.min(count - 1, Math.floor((lo - s) / h))), b1 = Math.max(0, Math.min(count - 1, Math.floor((hi - s) / h)));
    for (let b = b0; b <= b1; b++) lists[b]!.push(i);
  }
  const ix: BandIndex = { s, h, bands: lists.map((l) => Int32Array.from(l)) };
  bandIndexes.set(poly, ix);
  return ix;
}

/**
 * Whether the point is inside the outline (even-odd rule): the same answer as core/nav pointInPolygon, with only the
 * edges of the point's band of northing looked at.
 */
export function insidePolygon(p: Vec2, poly: readonly Vec2[]): boolean {
  if (poly.length < 3) return false;
  const ix = bandIndex(poly);
  // North or south of every point: no edge can be crossed.
  if (p.n < ix.s || p.n > ix.s + ix.h * ix.bands.length) return false;
  const band = ix.bands[Math.max(0, Math.min(ix.bands.length - 1, Math.floor((p.n - ix.s) / ix.h)))]!;
  let inside = false;
  for (let k = 0; k < band.length; k++) {
    const i = band[k]!;
    const j = i === 0 ? poly.length - 1 : i - 1;
    const a = poly[i]!, c = poly[j]!;
    if (a.n > p.n !== c.n > p.n && p.e < ((c.e - a.e) * (p.n - a.n)) / (c.n - a.n) + a.e) inside = !inside;
  }
  return inside;
}
