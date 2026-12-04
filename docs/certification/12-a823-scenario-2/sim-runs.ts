// A.823(19) 3.8.2 scenario 2 (own ship 10 kn, target 1 NM dead ahead, relative course 090, 10 kn), run exactly as
// tests/imo-arpa.test.ts runs it, but for many more runs, reporting the tracker's internals.
// Run from the repository root:
//   npx esbuild docs/certification/12-a823-scenario-2/sim-runs.ts --bundle --platform=node --format=esm --outfile=/tmp/sim-runs.mjs
//   node /tmp/sim-runs.mjs 6000
import { courseSpeedOf, fromPolar, velocityOf, add } from "../../../src/core/vec";
import { createWorld, stepWorld } from "../../../src/engine/index";
import { ArpaSystem } from "../../../src/arpa/index";

function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
const runs = Number(process.argv[2] ?? 1200);
const mins = 1;
const sc = { own: 10, range: 1, bearing: 0, relCourse: 90, relSpeed: 10 };
const relV = velocityOf({ course: sc.relCourse, speed: sc.relSpeed });
const tgtV = add(relV, velocityOf({ course: 0, speed: sc.own }));
const tcs = courseSpeedOf(tgtV);
const errs: number[] = [], ee: number[] = [], en: number[] = [];
let nPl = 0, spans = 0, restarts = 0, rpm = 0;
for (let r = 0; r < runs; r++) {
  const lead = (mins * 60 + 12) / 3600;
  const at = fromPolar(sc.bearing, sc.range);
  const start = { e: at.e - relV.e * lead, n: at.n - relV.n * lead };
  const w = createWorld({ id: "imo", name: "imo", description: "", own: { heading: 0, speed: sc.own }, env: { seaState: 0 }, coasts: [], targets: [{ id: 1, name: "T", kind: "ship", pos: start, course: tcs.course, speed: tcs.speed, rcs: 1, height: 20, lengthM: 200, events: [] }] } as never, 62);
  w.radar.shadowSectors = [];
  rpm = w.radar.rpm;
  const a = new ArpaSystem(w);
  // The first 120 runs use the test's own seeds; each later block of 120 is shifted to other seeds.
  const rng = seeded(1000 * 1 + 17 * (r % 120) + mins + 7919 * Math.floor(r / 120));
  a.step(w, rng);
  const t = a.acquire(w, start)!;
  while (w.time < lead * 3600 - 1e-9) {
    stepWorld(w, 0.5);
    a.step(w, rng);
  }
  const e = t.est!;
  errs.push(Math.abs(e.relCS.speed - sc.relSpeed));
  ee.push(e.relVel.e - relV.e);
  en.push(e.relVel.n - relV.n);
  nPl += t.plots.length;
  spans += t.plots[t.plots.length - 1]!.t - t.plots[0]!.t;
  restarts += t.windowRestarts;
}
const sd = (x: number[]): number => {
  const m = x.reduce((a, b) => a + b, 0) / x.length;
  return Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1));
};
const q95 = (x: number[]): number => [...x].sort((a, b) => a - b)[Math.floor(x.length * 0.95)]!;
const blocks: number[] = [];
for (let b = 0; b + 120 <= runs; b += 120) blocks.push(q95(errs.slice(b, b + 120)));
console.log(`runs ${runs}, antenna ${rpm} rpm, plots in fit ${(nPl / runs).toFixed(1)} spanning ${(spans / runs).toFixed(1)} s, window restarts ${restarts}`);
console.log(`95% |relative speed error| ${q95(errs).toFixed(3)} kn; sigma of east / north relative-velocity error ${sd(ee).toFixed(4)} / ${sd(en).toFixed(4)} kn`);
console.log(`95% values of blocks of 120 runs (the test's size): min ${Math.min(...blocks).toFixed(2)}, max ${Math.max(...blocks).toFixed(2)}, first (the test's seeds) ${blocks[0]?.toFixed(2)}`);
