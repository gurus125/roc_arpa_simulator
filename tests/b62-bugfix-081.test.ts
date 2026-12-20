import { describe, expect, it } from "vitest";
import { fromPolar, roundBearing } from "../src/core/vec";
import { fmtBearing } from "../src/ui/dom";
import { limitsLine } from "../src/ui/instructor-ui";
import { trialManoeuvre } from "../src/core/trial";
import { RANDOM_TRAFFIC_DEFAULT, SCENARIOS, SEA_MARK_FIRST_ID, Scenario, World, addRandomTraffic, createWorld, isLand, isLinkedShipId, setShipBehaviour, stepTraffic, stepWorld } from "../src/engine/index";
import { ARPA_PLACEHOLDERS, AlertHistory, ArpaConfig, ArpaSystem } from "../src/arpa/index";
import { AisSystem } from "../src/ais/index";
import { fromSnapshot, snapshotOf } from "../src/ui/app";
import { MAX_RECORDS, Recorder, SessionRecord, Store, applyRemoteShips } from "../src/train/index";
import { isSessionRecord } from "../src/train/record";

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

describe("records (0.8.1)", () => {
  const rec = (id: string, over: Partial<SessionRecord> = {}): SessionRecord => ({
    id, exerciseId: "arpa-1", title: "ARPA 1", kind: "arpa", students: ["Asha"], batch: "B1", startedIso: "2026-12-01T10:00:00.000Z", simSeconds: 600,
    names: {}, coasts: [], frames: [], events: [], result: null, summary: [], ...over,
  });
  it("two displays starting the same exercise in the same millisecond get different record ids", () => {
    const { w } = setup({ heading: 0, speed: 12 }, []);
    const init = { exerciseId: "arpa-1", title: "ARPA 1", kind: "arpa" as const, students: ["A"], batch: "B1" };
    const ids = new Set(Array.from({ length: 50 }, () => new Recorder(init, w, "2026-12-20T10:00:00.000Z").rec.id));
    expect(ids.size).toBe(50);
  });
  it("a record sent again after it was archived keeps the assessor's decision", () => {
    const st = new Store(null);
    st.addRecord(rec("old", { assessor: { decision: "competent", remarks: "", name: "Rao" } }));
    for (let i = 0; i < MAX_RECORDS; i++) st.addRecord(rec(`n${i}`));
    expect(st.data.records.some((r) => r.id === "old")).toBe(false); // archived
    st.addRecord(rec("old")); // the display sends it again, without the decision
    expect(st.history().find((r) => r.id === "old")!.assessor?.decision).toBe("competent");
  });
});

describe("linked own ships and sea marks keep apart (0.8.1)", () => {
  it("linking a display, or leaving the link, does not remove or rename the area's sea marks", () => {
    const sc = SCENARIOS.find((s) => s.seaMarks && s.terrain)!;
    const w = createWorld(sc, 62);
    const marks = () => w.targets.filter((t) => t.id >= SEA_MARK_FIRST_ID).map((t) => `${t.id} ${t.name}`);
    const before = marks();
    expect(before.length).toBeGreaterThan(0);
    for (const id of w.targets.map((t) => t.id)) expect(isLinkedShipId(id) && id >= SEA_MARK_FIRST_ID).toBe(false);
    applyRemoteShips(w, [{ station: "PC480", name: "OS Bob", e: 1, n: 1, cog: 0, sog: 10, at: 1000 }], 1000);
    expect(marks()).toEqual(before);
    expect(w.targets.some((t) => t.name === "OS Bob" && isLinkedShipId(t.id))).toBe(true);
    applyRemoteShips(w, [], 1000);
    expect(marks()).toEqual(before);
    expect(w.targets.some((t) => t.name === "OS Bob")).toBe(false);
  });
});

describe("random traffic in a real area (0.8.1)", () => {
  it("no ship is put on land", () => {
    const sc = SCENARIOS.find((s) => s.id === "kutch-approach")!;
    let ships = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const w = createWorld(sc, 62);
      const n = addRandomTraffic(w, RANDOM_TRAFFIC_DEFAULT, seed, true);
      ships += n;
      for (const t of w.targets.filter((x) => x.kind === "ship")) expect(isLand(w, t.pos)).toBe(false);
    }
    expect(ships).toBeGreaterThan(200); // a ship whose every draw is on land is left out; that is rare
  });
});

describe("the other ships keep off the land when they act by the rules (0.8.1)", () => {
  it("meeting end-on with land close to starboard, she slows down instead of turning onto the land", () => {
    // Own ship 180 at 10 kn; a ship 4 NM south of her steering 000 at 10 kn: end-on, she would alter to starboard
    // (east). Land from 0.3 NM east of her track: every turn of 30 to 90 degrees reaches it within 10 minutes.
    const land = { name: "land", closed: true, points: [{ e: 0.3, n: -20 }, { e: 8, n: -20 }, { e: 8, n: 20 }, { e: 0.3, n: 20 }] };
    const sc: Scenario = { id: "t", name: "t", description: "", own: { heading: 180, speed: 10 }, env: { seaState: 0 }, coasts: [land], targets: [ship(1, { e: 0, n: -4 }, 0, 10)] };
    const w = createWorld(sc, 62);
    setShipBehaviour(w, "rules");
    for (let i = 0; i < 1800; i++) {
      stepWorld(w, 1);
      stepTraffic(w, 1);
      expect(isLand(w, w.targets[0]!.pos)).toBe(false);
    }
    expect(w.traffic!.log.some((e) => /slows to 5 kn/.test(e.text))).toBe(true);
  });
});

describe("rewind snapshots leave the land out (0.8.1)", () => {
  it("a snapshot holds no land or coastline; going back puts the present ones back and the ships where they were", () => {
    const sc = SCENARIOS.find((s) => s.terrain && s.seaMarks)!;
    const w = createWorld(sc, 62);
    for (let i = 0; i < 20; i++) stepWorld(w, 0.5);
    const snap = snapshotOf(w);
    expect(snap.terrain).toBeUndefined();
    expect(snap.coasts).toEqual([]);
    expect(JSON.stringify(snap).length).toBeLessThan(JSON.stringify(w).length / 4);
    const at = w.targets.map((t) => ({ ...t.pos }));
    const ownAt = { ...w.own.pos };
    for (let i = 0; i < 120; i++) stepWorld(w, 0.5);
    const back = fromSnapshot(snap, w);
    expect(back.terrain).toBe(w.terrain);
    expect(back.coasts).toBe(w.coasts);
    expect(back.edges).toBe(w.edges);
    expect(back.own.pos).toEqual(ownAt);
    expect(back.targets.map((t) => t.pos)).toEqual(at);
  });
});

describe("bearings as displayed never read 360 or -0 (0.8.1)", () => {
  it("roundBearing rounds first and then wraps", () => {
    // Hand: 359.97 to one place is 360.0, which is 000.0; -0.04 is 359.96, to one place 360.0, so 000.0.
    expect(roundBearing(359.97, 1)).toBe(0);
    expect(roundBearing(359.94, 1)).toBe(359.9);
    expect(roundBearing(-0.04, 1)).toBe(0);
    expect(Object.is(roundBearing(-0.0001, 0), -0)).toBe(false);
    expect(roundBearing(359.5, 0)).toBe(0);
    expect(roundBearing(359.49, 0)).toBe(359);
    expect(roundBearing(-90, 0)).toBe(270);
    expect(roundBearing(725.26, 1)).toBe(5.3);
  });
  it("the display format pads to three figures", () => {
    expect(fmtBearing(359.97)).toBe("000.0");
    expect(fmtBearing(47.26)).toBe("047.3");
    expect(fmtBearing(5.4, 0)).toBe("005");
    expect(fmtBearing(359.6, 0)).toBe("000");
  });
});

describe("a record belongs to the display that sent it (0.9.0)", () => {
  const rec = (id: string, over: Partial<SessionRecord> = {}): SessionRecord => ({
    id, exerciseId: "arpa-1", title: "ARPA 1", kind: "arpa", students: ["Asha"], batch: "B1", startedIso: "2026-12-01T10:00:00.000Z", simSeconds: 600,
    names: {}, coasts: [], frames: [], events: [], result: null, summary: [], ...over,
  });
  it("another display cannot replace it; the same display can; what the record says of its sender is not believed", () => {
    const st = new Store(null);
    expect(st.addRecordFrom(rec("r1", { fromDisplay: "bbbbbbbbbbbb" }), "aaaaaaaaaaaa")).toBe("kept");
    expect(st.history()[0]!.fromDisplay).toBe("aaaaaaaaaaaa");
    expect(st.addRecordFrom(rec("r1", { students: ["Mallory"] }), "bbbbbbbbbbbb")).toBe("refused");
    expect(st.history()[0]!.students).toEqual(["Asha"]);
    expect(st.addRecordFrom(rec("r1", { simSeconds: 900 }), "aaaaaaaaaaaa")).toBe("kept");
    expect(st.history()[0]!.simSeconds).toBe(900);
    // The same computer's channel has no identity: it may update, and the owner stays.
    expect(st.addRecordFrom(rec("r1", { simSeconds: 960 }), undefined)).toBe("kept");
    expect(st.history()[0]!.fromDisplay).toBe("aaaaaaaaaaaa");
  });
});

describe("a record from the link is checked before it is taken (0.9.0)", () => {
  const good = (): SessionRecord => ({
    id: "r", exerciseId: "arpa-1", title: "ARPA 1", kind: "arpa", students: ["Asha"], batch: "B1", startedIso: "2026-12-01T10:00:00.000Z", simSeconds: 60,
    names: {}, coasts: [], frames: [{ t: 0, own: { e: 0, n: 0, hdg: 0, spd: 12, ordC: 0, ordS: 12 }, tg: [], tracks: 0, alarms: [] }], events: [{ t: 0, text: "start", instructor: false }], result: null, summary: [],
  });
  it("a whole record passes; a made-up one does not", () => {
    expect(isSessionRecord(good())).toBe(true);
    expect(isSessionRecord({ id: "x", title: "x", students: [] })).toBe(false);
    expect(isSessionRecord({ ...good(), students: "Asha" })).toBe(false);
    expect(isSessionRecord({ ...good(), frames: [{ t: 0 }] })).toBe(false);
    expect(isSessionRecord({ ...good(), result: { items: "no" } })).toBe(false);
    expect(isSessionRecord(null)).toBe(false);
  });
});

describe("the instructor sees each display's collision alarm limits (0.9.0)", () => {
  const base = { station: "S1", students: [], batch: "", exercise: "", time: 0, running: true, hdg: 0, spd: 0, ordC: 0, ordS: 0, rangeNm: 6, tracks: 0, alarms: [], answered: "", scenario: "", joint: false, own: { e: 0, n: 0, cog: 0, sog: 0 }, tg: [], at: 0 };
  it("the limits, and in red what stops the alarm", () => {
    expect(limitsLine({ ...base, lim: { cpaNm: 1, tcpaMin: 12, radarOn: true, arpa: "on" } })).toBe("<br>Alarm limits CPA 1 NM, TCPA 12 min");
    const bad = limitsLine({ ...base, lim: { cpaNm: 0, tcpaMin: 12, radarOn: false, arpa: "standby" } });
    expect(bad).toContain('<span class="no">(radar not transmitting; ARPA on standby; CPA limit 0: no collision alarm)</span>');
    expect(limitsLine({ ...base, lim: { cpaNm: 1, tcpaMin: 12, radarOn: true, arpa: "off" } })).toBe(""); // an ROC exercise
    expect(limitsLine(base)).toBe(""); // an older display that does not say
  });
});
