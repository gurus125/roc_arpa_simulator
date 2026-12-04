import { describe, expect, it } from "vitest";
import { angleDiffDeg } from "../src/core/vec";
import { createWorld, stepWorld, World } from "../src/engine/index";
import { ArpaSystem } from "../src/arpa/index";

/**
 * IMO A.823(19) 3.2.1: acquisition "for relative speeds up to 100 kn". Own ship 30 kn north, the target 70 kn
 * south, dead ahead: a closing (relative) speed of 30 + 70 = 100 kn, relative course 180, worked by hand.
 * The resolution gives no accuracy figure at 100 kn: the checks below only show that the ARPA acquires this
 * target and keeps tracking IT (not a wrong or a lost track), with its vector the right way, not an accuracy limit.
 */
function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
const fast = (startN: number): World => {
  const w = createWorld({ id: "fast", name: "fast", description: "", own: { heading: 0, speed: 30 }, env: { seaState: 0 }, coasts: [], targets: [{ id: 1, name: "F", kind: "ship", pos: { e: 0, n: startN }, course: 180, speed: 70, rcs: 1, height: 20, lengthM: 60, events: [] }] }, 62);
  w.radar.shadowSectors = [];
  return w;
};
const run = (w: World, a: ArpaSystem, rng: () => number, until: number): void => {
  while (w.time < until - 1e-9) {
    stepWorld(w, 0.5);
    a.step(w, rng);
  }
};

describe("IMO A.823(19) 3.2.1: a target at 100 kn relative speed", () => {
  for (const seed of [1, 2, 3]) {
    it(`is acquired by hand and tracked to a steady vector (run ${seed})`, () => {
      const w = fast(10);
      const a = new ArpaSystem(w);
      const rng = seeded(seed);
      a.step(w, rng);
      const t = a.acquire(w, { e: 0, n: 10 })!;
      expect(t).toBeTruthy();
      // Steady 180 s after the first plot (a scan or two after the request): run 200 s, in which the range closes
      // 100 x 200/3600 = 5.6 NM, from 10 NM to 4.4 NM.
      run(w, a, rng, 200);
      expect(t.state).toBe("tracking");
      expect(t.truthId).toBe(1);
      expect(t.quality).toBe("steady");
      expect(Math.abs(angleDiffDeg(t.est!.relCS.course, 180))).toBeLessThan(5);
      expect(Math.abs(t.est!.relCS.speed - 100)).toBeLessThan(5);
      console.log(`100 kn run ${seed}: relative ${t.est!.relCS.course.toFixed(1)} deg / ${t.est!.relCS.speed.toFixed(1)} kn, true ${t.est!.trueCS.course.toFixed(1)} deg / ${t.est!.trueCS.speed.toFixed(1)} kn`);
    });
  }

  it("is acquired automatically when it crosses a guard zone", () => {
    const w = fast(9);
    const a = new ArpaSystem(w);
    const rng = seeded(7);
    a.settings.guardZones = [{ on: true, innerNm: 6.5, outerNm: 7.5, fromRel: 0, toRel: 0 }];
    a.settings.autoAcquire = true;
    // Reaches 7.5 NM after (9 - 7.5) / 100 h = 54 s and leaves 6.5 NM after 90 s.
    run(w, a, rng, 150);
    expect(a.tracks.map((t) => t.truthId)).toEqual([1]);
    run(w, a, rng, 240);
    expect(a.tracks[0]!.state).toBe("tracking");
    expect(Math.abs(a.tracks[0]!.est!.relCS.speed - 100)).toBeLessThan(5);
  });
});
