import { describe, expect, it } from "vitest";
import { fromPolar } from "../src/core/vec";
import { trialManoeuvre } from "../src/core/trial";
import { Scenario, World, createWorld, stepWorld } from "../src/engine/index";
import { ARPA_PLACEHOLDERS, AlertHistory, ArpaConfig, ArpaSystem } from "../src/arpa/index";
import { AisSystem } from "../src/ais/index";

/*
 * Fixes of version 0.8.1. Expected values are worked by hand (shown in the comments), not taken from the
 * functions under test.
 */

const seeded = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
};
const EXACT: ArpaConfig = { ...ARPA_PLACEHOLDERS, bearingNoiseDeg: 0, rangeNoiseNm: 0, rangeNoiseShortNm: 0, scintillationNm: 0 };
type Tgt = Scenario["targets"][number];
const ship = (id: number, pos: { e: number; n: number }, course: number, speed: number): Tgt => ({
  id, name: `Ship ${id}`, kind: "ship", pos, course, speed, rcs: 1, height: 20, events: [],
});
function setup(own: { heading: number; speed: number }, targets: Tgt[], current?: { set: number; drift: number }) {
  const env: Scenario["env"] = { seaState: 0 };
  if (current) env.current = current;
  const w = createWorld({ id: "t", name: "t", description: "", own, env, coasts: [], targets }, 62);
  w.radar.controls.tuning = 62;
  w.radar.shadowSectors = [];
  return { w, a: new ArpaSystem(w, EXACT), rng: seeded(1) };
}
function runTo(w: World, a: ArpaSystem, rng: () => number, seconds: number): void {
  while (w.time < seconds - 1e-9) {
    stepWorld(w, 0.5);
    a.step(w, rng);
  }
}

describe("trial manoeuvre with set and drift (0.8.1)", () => {
  // Own ship heads 000 at 12 kn through the water in a current setting 090 at 2 kn: over the ground (2, 12) kn.
  // A ship bearing 045 at 6 NM, (4.2426, 4.2426), makes 270 at 10 kn over the ground: (-10, 0) kn.
  // Relative velocity (-10 - 2, 0 - 12) = (-12, -12): straight at own ship, so CPA 0 in
  // 6 / (12 * sqrt 2) h = 0.353553 h = 21.2132 min.
  const rel = fromPolar(45, 6);
  const drift = { e: 2, n: 0 };
  const noChange = { course: 0, speed: 12, delayMinutes: 0 };
  it("a trial of no change gives the live CPA 0 and TCPA 21.21 min when the drift is added", () => {
    const r = trialManoeuvre(rel, { course: 0, speed: 12 }, { course: 270, speed: 10 }, noChange, undefined, drift);
    expect(r.cpa).toBeLessThan(1e-9);
    expect(r.tcpaMinutes).toBeCloseTo(21.2132, 3);
  });
  it("the same with a turn profile (the path the ARPA and AIS take)", () => {
    const prof = { stepSec: 5, dHeadingDeg: [0, 0, 0], dSpeedKn: [0, 0, 0] };
    const r = trialManoeuvre(rel, { course: 0, speed: 12 }, { course: 270, speed: 10 }, noChange, prof, drift);
    expect(r.cpa).toBeLessThan(1e-9);
    expect(r.tcpaMinutes).toBeCloseTo(21.2132, 3);
  });
  it("without the drift the same ship would wrongly seem to pass 0.543 NM clear", () => {
    // Relative velocity (-10, -12): miss distance |4.2426 * -12 - 4.2426 * -10| / sqrt(244) = 8.4853 / 15.6205 = 0.5432.
    const r = trialManoeuvre(rel, { course: 0, speed: 12 }, { course: 270, speed: 10 }, noChange);
    expect(r.cpa).toBeCloseTo(0.5432, 3);
  });
  it("ARPA over the ground (GNSS): a trial of no change agrees with the live CPA in a current", () => {
    const { w, a, rng } = setup({ heading: 0, speed: 12 }, [ship(1, fromPolar(45, 6), 270, 10)], { set: 90, drift: 2 });
    a.settings.logMode = "gnss";
    a.step(w, rng);
    const t = a.acquire(w, fromPolar(45, 6))!;
    runTo(w, a, rng, 240);
    const live = t.est!.cpa;
    const water = a.ownWaterCourseSpeed(w);
    expect(water.course).toBeCloseTo(0, 6);
    expect(water.speed).toBeCloseTo(12, 6);
    a.settings.trial = { on: true, course: 0, speed: 12, delayMinutes: 0 };
    a.step(w, rng);
    const row = a.trial(w).find((r) => r.trackId === t.id)!;
    expect(row.result.cpa).toBeCloseTo(live.cpa, 2);
    expect(row.result.tcpaMinutes).toBeCloseTo(live.tcpaMinutes!, 1);
  });
  it("a stopped ship's trial turns from her heading, not from 000", () => {
    // Own ship heading 180, stopped. A stopped mark 3 NM dead ahead (south). Trial 180 at 10 kn now: she gathers
    // way straight towards it, so the CPA is 0 whatever her acceleration.
    const { w, a, rng } = setup({ heading: 180, speed: 0 }, [ship(1, { e: 0, n: -3 }, 0, 0)]);
    a.step(w, rng);
    const t = a.acquire(w, { e: 0, n: -3 })!;
    runTo(w, a, rng, 240);
    a.settings.trial = { on: true, course: 180, speed: 10, delayMinutes: 0 };
    a.step(w, rng);
    const row = a.trial(w).find((r) => r.trackId === t.id)!;
    expect(row.result.cpa).toBeLessThan(0.01);
  });
});

describe("AIS lost targets (0.8.1)", () => {
  const aisShip = (id: number): Tgt => ({ ...ship(id, fromPolar(45, 6), 270, 10) });
  const LIM = { cpaNm: 1, tcpaMin: 12 };
  const run = (w: World, ais: AisSystem, sec: number): void => {
    for (let i = 0; i < sec; i++) {
      stepWorld(w, 1);
      ais.step(w);
      ais.targets(w, null, LIM);
    }
  };
  it("the lost alarm goes when reports start again, and acknowledging it then keeps the live target", () => {
    const { w } = setup({ heading: 0, speed: 12 }, [aisShip(1)]);
    const ais = new AisSystem();
    ais.step(w);
    ais.activate(1);
    w.targets[0]!.ais = false;
    run(w, ais, 70); // lost after 60 s at 10 kn (IEC 62388 Table 27)
    expect(ais.alarms.filter((a) => a.key === "ais-lost-1").length).toBe(1);
    w.targets[0]!.ais = true;
    run(w, ais, 12); // a report every 10 s under way
    expect(ais.targets(w, null, LIM)[0]!.lost).toBe(false);
    expect(ais.alarms.some((a) => a.key === "ais-lost-1")).toBe(false);
    // Lost a second time: one alarm, not two.
    w.targets[0]!.ais = false;
    run(w, ais, 70);
    expect(ais.alarms.filter((a) => a.key === "ais-lost-1").length).toBe(1);
  });
  it("acknowledging a stale lost alarm of a target that is back does not put it to sleep", () => {
    const { w } = setup({ heading: 0, speed: 12 }, [aisShip(1)]);
    const ais = new AisSystem();
    ais.step(w);
    ais.activate(1);
    w.targets[0]!.ais = false;
    run(w, ais, 70);
    w.targets[0]!.ais = true;
    for (let i = 0; i < 12; i++) { stepWorld(w, 1); ais.step(w); } // reports again, display not yet refreshed
    ais.ack("ais-lost-1");
    expect(ais.reports.has(1)).toBe(true);
    expect(ais.activated.has(1)).toBe(true);
  });
  it("a sleeping target that is lost is taken off after the placeholder time; it raised no alarm", () => {
    const { w } = setup({ heading: 0, speed: 12 }, [aisShip(1)]);
    const ais = new AisSystem();
    ais.step(w);
    w.targets[0]!.ais = false;
    run(w, ais, 70);
    expect(ais.reports.has(1)).toBe(true);
    expect(ais.alarms.length).toBe(0);
    run(w, ais, 600); // 60 s to lost + 600 s placeholder
    expect(ais.reports.has(1)).toBe(false);
  });
});

describe("ARPA target manoeuvre alarm and own ship's alterations (0.8.1)", () => {
  it("own ship altering 60 degrees does not report the steady targets as manoeuvring", () => {
    const { w, a, rng } = setup({ heading: 0, speed: 12 }, [ship(1, fromPolar(45, 6), 270, 10), ship(2, fromPolar(300, 5), 90, 8)]);
    a.step(w, rng);
    a.acquire(w, fromPolar(45, 6));
    a.acquire(w, fromPolar(300, 5));
    runTo(w, a, rng, 400);
    w.own.ordered = { course: 60, speed: 12 };
    runTo(w, a, rng, 800);
    expect(a.alarms.filter((x) => x.kind === "course").map((x) => x.text)).toEqual([]);
  });
});

describe("alert history logs an acknowledgement that removes the alert (0.8.1)", () => {
  it("lost target: raised, acknowledged, cleared", () => {
    const h = new AlertHistory();
    const lost = { key: "lost-1", text: "TARGET 1 LOST", priority: "warning" as const, acked: false };
    h.update([lost], 10);
    h.noteAck("lost-1", 11);
    h.update([], 11); // the ARPA removed the alert when it was acknowledged
    expect(h.entries().map((e) => `${e.event} ${e.key} ${e.t}`)).toEqual(["cleared lost-1 11", "acknowledged lost-1 11", "raised lost-1 10"]);
  });
  it("an acknowledgement is written once, even when the alert stays acknowledged", () => {
    const h = new AlertHistory();
    const cpa = { key: "cpa-2", text: "CPA", priority: "alarm" as const, acked: false };
    h.update([cpa], 5);
    h.noteAck("cpa-2", 6);
    h.update([{ ...cpa, acked: true }], 6);
    h.update([{ ...cpa, acked: true }], 7);
    expect(h.entries().filter((e) => e.event === "acknowledged").length).toBe(1);
  });
});

describe("ARPA ground reference cancelled by the operator (0.8.1)", () => {
  it("goes back to sea stabilisation at once, with no POOR GROUND REFERENCE warning", () => {
    const { w, a, rng } = setup({ heading: 0, speed: 10 }, [ship(1, { e: 0, n: 4 }, 0, 0)], { set: 90, drift: 2 });
    a.step(w, rng);
    const buoy = a.acquire(w, { e: 0, n: 4 })!;
    runTo(w, a, rng, 200);
    expect(a.designateGroundRef(w, buoy.id)).toBe(true);
    runTo(w, a, rng, 210);
    expect(a.effectiveStab()).toBe("ground");
    a.cancel(w, buoy.id);
    runTo(w, a, rng, 220);
    expect(a.settings.stabilisation).toBe("sea");
    expect(a.effectiveStab()).toBe("sea");
    expect(a.alarms.some((x) => x.kind === "groundref")).toBe(false);
  });
});
