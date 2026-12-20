import { describe, expect, it } from "vitest";
import { Vec2 } from "../src/core/vec";
import { Scenario, createWorld, isLand, landHides, lineOfSightBlocked } from "../src/engine/index";
import { edgeGrid, edgesAlong, insidePolygon } from "../src/engine/land-index";
import { seededRandom } from "../src/engine/traffic";

/*
 * The coastline indexes (src/engine/land-index.ts) must give exactly the answers of testing every edge. The expected
 * values here come from brute force written in this file: every edge, and the plain even-odd rule.
 */

const rng = seededRandom(7);
/** A wiggly island round (cx, cy) of `n` points. */
const island = (cx: number, cy: number, r: number, n: number): Vec2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    const rr = r * (1 + 0.25 * Math.sin(5 * a) + 0.1 * Math.sin(23 * a) + 0.05 * (rng() - 0.5));
    return { e: cx + rr * Math.sin(a), n: cy + rr * Math.cos(a) };
  });

function crosses(o: Vec2, p: Vec2, a: Vec2, b: Vec2): number | null {
  // Brute force: the parameter along o->p where it meets a->b, or null.
  const r = { e: p.e - o.e, n: p.n - o.n }, s = { e: b.e - a.e, n: b.n - a.n };
  const d = r.e * s.n - r.n * s.e;
  if (Math.abs(d) < 1e-12) return null;
  const q = { e: a.e - o.e, n: a.n - o.n };
  const t = (q.e * s.n - q.n * s.e) / d, u = (q.e * r.n - q.n * r.e) / d;
  return u < 0 || u > 1 ? null : t;
}
function evenOdd(p: Vec2, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a.n > p.n !== b.n > p.n && p.e < ((b.e - a.e) * (p.n - a.n)) / (b.n - a.n) + a.e) inside = !inside;
  }
  return inside;
}

describe("coastline indexes give the answers of testing every edge", () => {
  const polys = [island(3, 2, 1.5, 900), island(-4, 5, 2.2, 1400), island(1, -6, 0.8, 300)];
  const sc: Scenario = { id: "t", name: "t", description: "", own: { heading: 0, speed: 0 }, env: { seaState: 0 }, coasts: polys.map((points, k) => ({ name: `i${k}`, closed: true, points })), targets: [] };
  const w = createWorld(sc, 62);
  const g = edgeGrid(w.edges);
  const pts: Vec2[] = Array.from({ length: 600 }, () => ({ e: -9 + 18 * rng(), n: -10 + 20 * rng() }));
  // Lines along the squares' sides and through their corners, where a walk of squares is most likely to slip.
  const c = g.cell;
  for (let k = -20; k <= 20; k++) pts.push({ e: k * c, n: 3 * c }, { e: 5 * c, n: k * c }, { e: k * c, n: k * c }, { e: -k * c, n: k * c });

  it("the edges met along a line include every edge the line crosses", () => {
    for (const p of pts) {
      const met = new Set<number>();
      edgesAlong(g, w.own.pos, p, (i) => void met.add(i));
      w.edges.forEach((e, i) => {
        const t = crosses(w.own.pos, p, e.a, e.b);
        if (t !== null && t >= 0 && t <= 1) expect(met.has(i)).toBe(true);
      });
    }
  });
  it("line of sight: blocked exactly when some edge is crossed strictly between", () => {
    for (const p of pts) {
      const brute = w.edges.some((e) => {
        const t = crosses(w.own.pos, p, e.a, e.b);
        return t !== null && t > 1e-6 && t < 1 - 1e-6;
      });
      expect(lineOfSightBlocked(w, p, -1)).toBe(brute);
    }
  });
  it("on land: the even-odd rule over every edge", () => {
    for (const p of pts) {
      expect(isLand(w, p)).toBe(polys.some((poly) => evenOdd(p, poly)));
      for (const poly of polys) expect(insidePolygon(p, poly)).toBe(evenOdd(p, poly));
    }
  });
  it("land hiding a low object: some crossed edge is seen as high as its top (brute force over every edge)", () => {
    // Every crossed edge more than 0.08 NM short of the object hides a 1 m object behind 60 m land at these ranges;
    // so brute force: is there such an edge.
    for (const p of pts) {
      const d = Math.hypot(p.e, p.n);
      const brute = w.edges.some((e) => {
        const t = crosses(w.own.pos, p, e.a, e.b);
        return t !== null && t > 1e-6 && t < 1 - 1e-6 && d - t * d >= 0.08;
      });
      expect(landHides(w, p, 1)).toBe(brute);
    }
  });
  it("a large coast is tested much more quickly than edge by edge", () => {
    const big = island(0, 8, 5, 40_000);
    const w2 = createWorld({ ...sc, coasts: [{ name: "big", closed: true, points: big }] }, 62);
    edgeGrid(w2.edges); // made once per coastline, before the exercise runs
    isLand(w2, { e: 0, n: 0 });
    const t0 = performance.now();
    let n = 0;
    for (const p of pts) if (lineOfSightBlocked(w2, p, -1) || isLand(w2, p)) n++;
    const fast = performance.now() - t0;
    const t1 = performance.now();
    let m = 0;
    for (const p of pts) if (w2.edges.some((e) => { const t = crosses(w2.own.pos, p, e.a, e.b); return t !== null && t > 1e-6 && t < 1 - 1e-6; }) || evenOdd(p, big)) m++;
    const slow = performance.now() - t1;
    expect(n).toBe(m);
    expect(fast * 4).toBeLessThan(slow);
  });
});
