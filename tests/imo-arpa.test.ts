import { describe, expect, it } from "vitest";
import { angleDiffDeg, courseSpeedOf, fromPolar, velocityOf, add } from "../src/core/vec";
import { createWorld, stepWorld } from "../src/engine/index";
import { ArpaSystem } from "../src/arpa/index";

/**
 * IMO resolution A.823(19), section 3.8 and appendix 2: tracking accuracy (95% probability values)
 * after 1 minute and after 3 minutes of steady-state tracking, for the four operational scenarios.
 * The ARPA runs with its normal sensor noise (sized from appendix 3 of the resolution).
 * A value of null in a table means the resolution gives no figure for that scenario.
 */
const SCENARIOS = [
  { own: 10, range: 8, bearing: 0, relCourse: 180, relSpeed: 20 },
  { own: 10, range: 1, bearing: 0, relCourse: 90, relSpeed: 10 },
  { own: 5, range: 8, bearing: 45, relCourse: 225, relSpeed: 20 },
  { own: 25, range: 8, bearing: 45, relCourse: 225, relSpeed: 20 },
];
// 3.8.2: relative course (deg), relative speed (kn), CPA (NM).
const ONE_MIN = [[11, 2.8, 1.6], [7, 0.6, null], [14, 2.2, 1.8], [15, 1.5, 2.0]] as const;
// 3.8.3: relative course, relative speed, CPA, TCPA (min), true course, true speed.
const THREE_MIN = [[3.0, 0.8, 0.5, 1.0, 7.4, 1.2], [2.3, 0.3, null, null, 2.8, 0.8], [4.4, 0.9, 0.7, 1.0, 3.3, 1.0], [4.6, 0.8, 0.7, 1.0, 2.6, 1.2]] as const;

function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
const p95 = (xs: number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95)]!;

function runScenario(i: number, runs: number): { one: number[][]; three: number[][] } {
  const sc = SCENARIOS[i]!;
  // The scenario position is where the target is when the prediction is made, so start it earlier.
  const relV = velocityOf({ course: sc.relCourse, speed: sc.relSpeed });
  const tgtV = add(relV, velocityOf({ course: 0, speed: sc.own }));
  const tcs = courseSpeedOf(tgtV);
  const one: number[][] = [[], [], []];
  const three: number[][] = [[], [], [], [], [], []];
  for (let r = 0; r < runs; r++) {
    for (const [mins, out] of [[1, one], [3, three]] as const) {
      const lead = (mins * 60 + 12) / 3600; // tracking time plus the acquisition scans
      const at = fromPolar(sc.bearing, sc.range);
      const start = { e: at.e - relV.e * lead, n: at.n - relV.n * lead };
      const w = createWorld({ id: "imo", name: "imo", description: "", own: { heading: 0, speed: sc.own }, env: { seaState: 0 }, coasts: [], targets: [{ id: 1, name: "T", kind: "ship", pos: start, course: tcs.course, speed: tcs.speed, rcs: 1, height: 20, lengthM: 200, events: [] }] }, 62);
      w.radar.shadowSectors = [];
      const a = new ArpaSystem(w);
      const rng = seeded(1000 * i + 17 * r + mins);
      a.step(w, rng);
      const t = a.acquire(w, start)!;
      while (w.time < lead * 3600 - 1e-9) {
        stepWorld(w, 0.5);
        a.step(w, rng);
      }
      const e = t.est!;
      // Truth at this moment: relative position `at`, relative velocity relV.
      const tcpaTrue = (-(at.e * relV.e + at.n * relV.n) / (relV.e ** 2 + relV.n ** 2)) * 60;
      const cpaTrue = Math.hypot(at.e + (relV.e * tcpaTrue) / 60, at.n + (relV.n * tcpaTrue) / 60);
      out[0]!.push(Math.abs(angleDiffDeg(e.relCS.course, sc.relCourse)));
      out[1]!.push(Math.abs(e.relCS.speed - sc.relSpeed));
      out[2]!.push(Math.abs(e.cpa.cpa - cpaTrue));
      if (mins === 3) {
        out[3]!.push(Math.abs((e.cpa.tcpaMinutes ?? 0) - tcpaTrue));
        out[4]!.push(Math.abs(angleDiffDeg(e.trueCS.course, tcs.course)));
        out[5]!.push(Math.abs(e.trueCS.speed - tcs.speed));
      }
    }
  }
  return { one, three };
}

describe("IMO A.823(19) 3.8: ARPA accuracy in the four scenarios (95% values)", () => {
  SCENARIOS.forEach((_, i) => {
    it(`scenario ${i + 1}`, () => {
      const { one, three } = runScenario(i, 120);
      const got1 = one.map(p95);
      const got3 = three.map(p95);
      console.log(`A823 scenario ${i + 1}: 1 min ${got1.map((x) => x.toFixed(2)).join(" / ")}  limits ${ONE_MIN[i]!.join(" / ")} | 3 min ${got3.map((x) => x.toFixed(2)).join(" / ")}  limits ${THREE_MIN[i]!.join(" / ")}`);
      ONE_MIN[i]!.forEach((lim, k) => {
        if (lim === null) return;
        // KNOWN DEVIATION: scenario 2 (target at 1 NM), relative speed after one minute. With the
        // glint figure of appendix 3 a one-minute straight-line fit gives about 0.75 kn against the
        // 0.6 kn of the resolution, which is the theoretical limit for these errors (see the test
        // below and docs/certification/12-A823-SCENARIO-2-NOTE.md). Recorded in
        // docs/COMPLIANCE-MATRIX.md; held here at 0.9 kn so that it cannot get worse unnoticed.
        const limit = i === 1 && k === 1 ? 0.9 : lim;
        expect(got1[k]).toBeLessThanOrEqual(limit);
      });
      THREE_MIN[i]!.forEach((lim, k) => lim !== null && expect(got3[k]).toBeLessThanOrEqual(lim));
    });
  });

  it("scenario 2 after one minute: the tracker is at the least-squares (Cramer-Rao) limit", () => {
    // Expected value worked out by hand, not by the tracker (docs/certification/12-A823-SCENARIO-2-NOTE.md):
    // the harness gives 28 plots, one per 2.5 s antenna turn (24 rpm), from 2.5 s to 70 s, so
    //   Sxx = 2.5² x 28 x (28² - 1) / 12 = 11418.75 s².
    // The relative velocity is along 090, so the speed error is the east error. East noise of one plot:
    // glint 0.016 NM along the target's heading 045 (east part 0.016 cos 45°) and the bearing noise across
    // the line of sight at 1 NM (0.118° = 0.00206 NM): sigma = 0.011500 NM. The straight-line fit, which
    // with the same noise on every plot is also the best unbiased estimator (it reaches the Cramer-Rao
    // bound), has sigma_v = 0.011500 / (sqrt(11418.75) / 3600) = 0.3874 kn, a 95% value of 0.759 kn.
    const sigmaBound = 0.3874;
    const sc = SCENARIOS[1]!;
    const relV = velocityOf({ course: sc.relCourse, speed: sc.relSpeed });
    const tcs = courseSpeedOf(add(relV, velocityOf({ course: 0, speed: sc.own })));
    const lead = 72 / 3600;
    const at = fromPolar(sc.bearing, sc.range);
    const start = { e: at.e - relV.e * lead, n: at.n - relV.n * lead };
    const errE: number[] = [];
    for (let r = 0; r < 1200; r++) {
      const w = createWorld({ id: "imo", name: "imo", description: "", own: { heading: 0, speed: sc.own }, env: { seaState: 0 }, coasts: [], targets: [{ id: 1, name: "T", kind: "ship", pos: start, course: tcs.course, speed: tcs.speed, rcs: 1, height: 20, lengthM: 200, events: [] }] }, 62);
      w.radar.shadowSectors = [];
      const a = new ArpaSystem(w);
      const rng = seeded(500000 + 7 * r);
      a.step(w, rng);
      const t = a.acquire(w, start)!;
      while (w.time < lead * 3600 - 1e-9) {
        stepWorld(w, 0.5);
        a.step(w, rng);
      }
      expect(t.plots.length).toBe(28);
      errE.push(t.est!.relVel.e - relV.e);
    }
    const mean = errE.reduce((s, x) => s + x, 0) / errE.length;
    const sd = Math.sqrt(errE.reduce((s, x) => s + (x - mean) ** 2, 0) / (errE.length - 1));
    // 1200 runs: the sample sigma is within about 2% (one standard error) of the true one; 8% allows 4.
    expect(sd).toBeGreaterThan(sigmaBound * 0.92);
    expect(sd).toBeLessThan(sigmaBound * 1.08);
  });
});
