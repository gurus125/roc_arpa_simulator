import { describe, expect, it } from "vitest";
import { SHIP_TYPES, shipTypeById } from "../src/core/shipmodel";
import {
  TrackPoint, VERIFICATION_TOLERANCE_PERCENT, compareWithBooklet, crashStopTrial, measureCoasting, measureStop, measureTurning, measureZigZag, runAllTrials, telegraphKey, telegraphTrial, turningTrial, zigZagTrial,
} from "../src/core/manoeuvre-trials";
import { SHIP_DATA_SHEETS, ShipDataSheet, allSourced, fieldStatus, hasEstimates, missingFields, validateSheet } from "../src/core/ship-data";

const KN = 0.514444;

/** A track sample from local coordinates (along the first heading, across it to starboard) on a first heading h0. */
function pt(t: number, along: number, across: number, h0: number, hdgChange: number, uKn: number): TrackPoint {
  const h = (h0 * Math.PI) / 180;
  return { t, x: across * Math.cos(h) + along * Math.sin(h), y: -across * Math.sin(h) + along * Math.cos(h), hdg: h0 + hdgChange, u: uKn, v: 0, r: 0, rudder: 0, rudderOrder: 0 };
}

/**
 * Synthetic turn, worked by hand: a straight run of `a` metres at V m/s, then a circle of radius R.
 * Heading change psi on the circle: across = side R (1 - cos psi), along = a + R sin psi.
 * So advance (at 90 deg) = a + R, transfer = R, tactical diameter (at 180 deg) = 2R, steady diameter = 2R,
 * time to 90 deg = a/V + (pi/2) R / V, time to 180 deg = a/V + pi R / V.
 */
function syntheticTurn(a: number, R: number, V: number, side: 1 | -1, h0: number, dt = 0.05, toDeg = 920): TrackPoint[] {
  const out: TrackPoint[] = [];
  const tStraight = a / V;
  const tEnd = tStraight + ((toDeg * Math.PI) / 180) * (R / V);
  for (let t = 0; t <= tEnd + 1e-9; t += dt) {
    if (t <= tStraight) out.push(pt(t, V * t, 0, h0, 0, V / KN));
    else {
      const psi = (V * (t - tStraight)) / R;
      out.push(pt(t, a + R * Math.sin(psi), side * R * (1 - Math.cos(psi)), h0, (side * psi * 180) / Math.PI, V / KN));
    }
  }
  return out;
}

describe("trial measurement on tracks whose answers are known by hand", () => {
  it("turning circle to starboard: straight 100 m then radius 400 m at 5 m/s", () => {
    const r = measureTurning(syntheticTurn(100, 400, 5, 1, 0), 1, 9.72, 35);
    expect(r.advanceM!).toBeCloseTo(500, 1);
    expect(r.transferM!).toBeCloseTo(400, 1);
    expect(r.tacticalDiameterM!).toBeCloseTo(800, 1);
    expect(r.steadyDiameterM!).toBeCloseTo(800, 1);
    expect(r.maxAdvanceM).toBeCloseTo(500, 1);
    expect(r.timeTo90S!).toBeCloseTo(20 + (Math.PI / 2) * 80, 1); // 145.66 s
    expect(r.timeTo180S!).toBeCloseTo(20 + Math.PI * 80, 1); // 271.33 s
    expect(r.timeTo360S!).toBeCloseTo(20 + 2 * Math.PI * 80, 1);
  });
  it("turning circle to port on a first heading of 045: the same figures (frame and side handled)", () => {
    const r = measureTurning(syntheticTurn(100, 400, 5, -1, 45), -1, 9.72, 35);
    expect(r.side).toBe("port");
    expect(r.advanceM!).toBeCloseTo(500, 1);
    expect(r.transferM!).toBeCloseTo(400, 1);
    expect(r.tacticalDiameterM!).toBeCloseTo(800, 1);
    expect(r.steadyDiameterM!).toBeCloseTo(800, 1);
  });
  it("turning circle cut short: figures not reached are null, not guessed", () => {
    const r = measureTurning(syntheticTurn(0, 300, 5, 1, 0, 0.05, 120), 1, 9.72, 35);
    expect(r.advanceM!).toBeCloseTo(300, 1);
    expect(r.tacticalDiameterM).toBeNull();
    expect(r.steadyDiameterM).toBeNull();
  });
  it("stop on a curved path: speed falling linearly from 10 m/s at 0.02 m/s^2 on a radius of 1000 m", () => {
    // Stops after t = 10 / 0.02 = 500 s, having run s = 10^2 / (2 x 0.02) = 2500 m along the path, turned 2.5 rad.
    // Head reach = 1000 sin 2.5 = 598.47 m, lateral = 1000 (1 - cos 2.5) = 1801.14 m to starboard.
    const R = 1000;
    const track: TrackPoint[] = [];
    for (let t = 0; t <= 600; t += 0.5) {
      const s = 10 * t - 0.01 * t * t;
      const psi = s / R;
      track.push(pt(t, R * Math.sin(psi), R * (1 - Math.cos(psi)), 0, (psi * 180) / Math.PI, (10 - 0.02 * t) / KN));
    }
    const r = measureStop(track, 10 / KN);
    expect(r.timeS!).toBeCloseTo(500, 6);
    expect(r.trackReachM!).toBeCloseTo(2500, 0);
    expect(r.headReachM!).toBeCloseTo(598.47, 1);
    expect(r.lateralDeviationM!).toBeCloseTo(1801.14, 1);
    expect(r.headingChangeDeg!).toBeCloseTo((2.5 * 180) / Math.PI, 3);
  });
  it("stop that never happens: all null", () => {
    const track = [pt(0, 0, 0, 0, 0, 5), pt(1, 2.5, 0, 0, 0, 4)];
    expect(measureStop(track, 5).trackReachM).toBeNull();
  });
  it("zig-zag: heading 15 sin(2 pi t / 100) deg checked at 10 deg overshoots by 5 deg each time", () => {
    // Checks where 15 sin(w t) = +-10: t1 = (100 / 2 pi) asin(2/3) = 11.613 s, then t1 + 50, t1 + 100, t1 + 150.
    // Between checks the heading peaks at 15 deg: overshoot 15 - 10 = 5 deg. Straight run at 4 m/s: 4 t1 m to the first check.
    const track: TrackPoint[] = [];
    for (let i = 0; i <= 4000; i++) {
      const t = i * 0.05;
      track.push(pt(t, 4 * t, 0, 0, 15 * Math.sin((2 * Math.PI * t) / 100), 4 / KN));
    }
    const t1 = (100 / (2 * Math.PI)) * Math.asin(2 / 3);
    const r = measureZigZag(track, 10, 10, 4 / KN);
    expect(r.overshootsDeg.length).toBe(3); // fourth check at t1 + 150 = 161.6 s, end 200 s: three overshoots complete
    for (const o of r.overshootsDeg) expect(o).toBeCloseTo(5, 3);
    expect(r.timeToFirstCheckS!).toBeCloseTo(t1, 3);
    expect(r.initialTurningM!).toBeCloseTo(4 * t1, 2);
  });
  it("zig-zag first to port, with unequal swings: overshoots 3 deg then 7 deg", () => {
    // Heading: to -13 deg (port), then to +17 deg, then to -13 deg: checks at 10 deg; overshoots 13 - 10 = 3, 17 - 10 = 7.
    const pts: [number, number][] = [[0, 0], [10, -13], [20, 17], [30, -13], [40, 17]];
    const track: TrackPoint[] = [];
    for (let i = 0; i <= 800; i++) {
      const t = i * 0.05;
      const k = Math.min(3, Math.floor(t / 10));
      const [t0, h0] = pts[k]!;
      const [t1, h1] = pts[k + 1]!;
      track.push(pt(t, t, 0, 90, h0 + ((h1 - h0) * (t - t0)) / (t1 - t0), 2));
    }
    const r = measureZigZag(track, 10, 10, 2, -1);
    expect(r.firstOvershootDeg!).toBeCloseTo(3, 6);
    expect(r.secondOvershootDeg!).toBeCloseTo(7, 6);
  });
  it("coasting: u = u0 / (1 + a t) with u0 = 10 kn, a = 0.01 /s", () => {
    // Time to u0/2 = 1/a = 100 s; to u0/4 = 3/a = 300 s. Distance = (u0 / a) ln(1 + a t): 514.444 ln 2 = 356.6 m, 514.444 ln 4 = 713.2 m.
    const u0 = 10;
    const a = 0.01;
    const track: TrackPoint[] = [];
    for (let t = 0; t <= 500; t += 0.05) track.push(pt(t, ((u0 * KN) / a) * Math.log(1 + a * t), 0, 0, 0, u0 / (1 + a * t)));
    const [half, quarter, never] = measureCoasting(track, [5, 2.5, 1]);
    expect(half!.timeS!).toBeCloseTo(100, 1);
    expect(half!.distanceM!).toBeCloseTo(514.444 * Math.LN2, 1);
    expect(quarter!.timeS!).toBeCloseTo(300, 1);
    expect(quarter!.distanceM!).toBeCloseTo(514.444 * Math.log(4), 1);
    expect(never!.timeS).toBeNull(); // 1 kn needs t = 900 s, beyond the track
  });
});

describe("trials on the ship model (model unchanged)", () => {
  it("steady turning diameter agrees with the Nomoto steady state worked by hand from the model's equations", () => {
    // Steady state of core/shipmodel.ts: r = K' u delta / L, v = -drift r L, so the path radius is
    // sqrt(u^2 + v^2) / r = (L / (K' delta)) sqrt(1 + (drift K' delta)^2).
    // Container: 230 / (0.965 x 0.6109) = 390.2 m; drift K' delta = 0.349 x 0.965 x 0.6109 = 0.2057; radius 398.4 m, diameter 796.7 m.
    const d = turningTrial(shipTypeById("container"), 1).result.steadyDiameterM!;
    expect(Math.abs(d - 796.7) / 796.7).toBeLessThan(0.002);
    for (const t of SHIP_TYPES) {
      const delta = (t.maxRudderDeg * Math.PI) / 180;
      const expected = (2 * t.lengthM / (t.kPrime * delta)) * Math.sqrt(1 + (t.driftFactor * t.kPrime * delta) ** 2);
      expect(Math.abs(turningTrial(t, 1).result.steadyDiameterM! - expected) / expected).toBeLessThan(0.01);
    }
  });
  it("port and starboard turns are mirror images (the model has no propeller side force)", () => {
    const t = shipTypeById("tanker");
    const s = turningTrial(t, 1).result;
    const p = turningTrial(t, -1).result;
    expect(p.advanceM!).toBeCloseTo(s.advanceM!, 6);
    expect(p.transferM!).toBeCloseTo(s.transferM!, 6);
    expect(p.tacticalDiameterM!).toBeCloseTo(s.tacticalDiameterM!, 6);
  });
  it("telegraph: each setting settles at its fraction of full sea speed (thrust k e^2 = resistance k u^2 at u = e)", () => {
    const t = shipTypeById("coaster");
    for (const r of telegraphTrial(t)) {
      expect(r.settled).toBe(true);
      expect(r.steadyKn).toBeCloseTo(r.orderedKn, 1);
    }
  });
  it("crash stop with the rudder amidships runs straight: track reach = head reach, no lateral deviation", () => {
    const r = crashStopTrial(shipTypeById("bulk")).result;
    expect(r.trackReachM!).toBeGreaterThan(0);
    expect(r.headReachM!).toBeCloseTo(r.trackReachM!, 1); // the last step runs back a little: path length counts it, head reach takes it off
    expect(r.lateralDeviationM!).toBeCloseTo(0, 6);
  });
  it("zig-zag 20/20 overshoots more than 10/10 for every type", () => {
    for (const t of SHIP_TYPES) {
      const z10 = zigZagTrial(t, 10, 10).result;
      const z20 = zigZagTrial(t, 20, 20).result;
      expect(z10.firstOvershootDeg!).toBeGreaterThan(0);
      expect(z20.firstOvershootDeg!).toBeGreaterThan(z10.firstOvershootDeg!);
      expect(z10.secondOvershootDeg).not.toBeNull();
    }
  });
  it("runAllTrials gives every figure for every type", () => {
    for (const t of SHIP_TYPES) {
      const r = runAllTrials(t);
      for (const v of [r.turningStarboard.advanceM, r.turningStarboard.tacticalDiameterM, r.turningStarboard.steadyDiameterM, r.turningPort.tacticalDiameterM, r.turningHalfStarboard.tacticalDiameterM, r.crashStop.trackReachM, r.zigZag10.secondOvershootDeg, r.zigZag20.secondOvershootDeg]) expect(v).not.toBeNull();
      for (const p of r.coasting.points) expect(p.distanceM).not.toBeNull();
      expect(r.telegraph.length).toBe(10);
    }
  });
});

describe("ship data sheets of the simulator's types", () => {
  it("every type has a sheet with type and name; sources are one of the six", () => {
    expect(SHIP_DATA_SHEETS.map((s) => s.modelId)).toEqual(SHIP_TYPES.map((t) => t.id));
    for (const s of SHIP_DATA_SHEETS) expect(validateSheet(s)).toEqual([]);
  });
  it("sources are honest: published, model test or trial only for the three types fitted to cited sources", () => {
    for (const s of SHIP_DATA_SHEETS) {
      const sources = new Set(allSourced(s).map((v) => v.source));
      expect(sources.has("measured")).toBe(false);
      if (["bulk", "tanker", "coaster"].includes(s.modelId!)) {
        expect([...sources].every((x) => x === "estimate" || x === "placeholder")).toBe(true);
      }
      expect(hasEstimates(s)).toBe(true); // every sheet still has estimates: banner on every booklet
    }
    const kinds = (id: string) => new Set(allSourced(SHIP_DATA_SHEETS.find((s) => s.modelId === id)!).map((v) => v.source));
    expect(kinds("container").has("model test")).toBe(true);
    expect(kinds("vlcc").has("published")).toBe(true);
    expect(kinds("yukun").has("trial")).toBe(true);
    expect(kinds("container").has("trial")).toBe(false);
    expect(kinds("vlcc").has("trial")).toBe(false);
  });
  it("sheet values are the model's own figures (no new numbers)", () => {
    for (const s of SHIP_DATA_SHEETS) {
      const t = shipTypeById(s.modelId!);
      expect(s.general!.lbpM!.value).toBe(t.lengthM);
      expect(s.general!.breadthM!.value).toBe(t.beamM);
      expect(s.speed!.fullAheadKn!.value).toBe(t.maxSpeedKn);
      expect(s.rudder!.maxAngleDeg!.value).toBe(t.maxRudderDeg);
      expect(s.engine!.stopToFullS!.value).toBe(t.engineTimeS);
    }
    // Published turning figures converted from ship lengths: VLCC advance 2.77 x 349.8 = 968.9 m; Yukun 3.21 x 105 = 337.1 m.
    expect(SHIP_DATA_SHEETS.find((s) => s.modelId === "vlcc")!.manoeuvring!.turning![0]!.advanceM!.value).toBeCloseTo(968.9, 1);
    expect(SHIP_DATA_SHEETS.find((s) => s.modelId === "yukun")!.manoeuvring!.turning![0]!.advanceM!.value).toBeCloseTo(337.1, 1);
  });
  it("missing fields: displacement, GM, windage, engine power etc. are listed as missing", () => {
    const miss = missingFields(SHIP_DATA_SHEETS[0]!).map((f) => f.field);
    for (const f of ["displacementT", "deadweightT", "gmTransverseM", "windageLateralM2", "rollPeriodS", "powerEachKw", "fullSeaRpmAhead", "diameterM", "areaM2"]) expect(miss).toContain(f);
    expect(fieldStatus(SHIP_DATA_SHEETS[0]!).find((f) => f.field === "lbpM")!.status).toBe("published");
  });
});

describe("comparison with a ship's booklet", () => {
  it("reports differences, and judges them only when a tolerance is given (none is set)", () => {
    expect(VERIFICATION_TOLERANCE_PERCENT).toBeNull();
    const type = shipTypeById("container"); // full speed 24 kn, rudder 35 deg at 70/28 = 2.5 deg/s
    const sheet: ShipDataSheet = {
      type: "Container ship", name: "Test ship", modelId: "container",
      general: { lbpM: { value: 250, source: "measured" } },
      speed: { fullAheadKn: { value: 20, source: "trial" }, telegraph: { value: [{ label: "Half ahead", speedKn: 15 }, { label: "Dead slow astern", speedKn: -3 }], source: "trial" } },
      rudder: { hardOverS: { value: 30, source: "trial" } },
    };
    const r = compareWithBooklet(sheet, type);
    const full = r.rows.find((x) => x.item === "Full speed ahead")!;
    expect(full.difference).toBeCloseTo(4, 9); // 24 - 20
    expect(full.differencePercent).toBeCloseTo(20, 9);
    expect(full.verdict).toBe("not judged");
    expect(r.rows.find((x) => x.item === "Hard over to hard over (one unit)")!.difference).toBeCloseTo(-2, 9); // 28 - 30
    const half = r.rows.find((x) => x.item === "Telegraph Half ahead")!;
    expect(half.model!).toBeCloseTo(14.4, 1); // HALF = 0.6 x 24
    expect(r.rows.find((x) => x.item === "Telegraph Dead slow astern")!.model!).toBeCloseTo(-3.6, 1); // DS AST = -0.15 x 24
    expect(r.warnings.some((w) => w.includes("250 m"))).toBe(true);
    const judged = compareWithBooklet(sheet, type, 10);
    expect(judged.rows.find((x) => x.item === "Full speed ahead")!.verdict).toBe("outside tolerance");
    expect(judged.rows.find((x) => x.item === "Telegraph Half ahead")!.verdict).toBe("within tolerance"); // 14.4 vs 15: -4%
  });
  it("a range in the booklet: zero difference inside it, distance to the nearer end outside", () => {
    const type = shipTypeById("vlcc");
    const reach = crashStopTrial(type).result.trackReachM!;
    const inside = compareWithBooklet({ type: "t", name: "t", manoeuvring: { crashStop: { trackReachM: { value: null, source: "trial", range: [reach - 100, reach + 100] } } } }, type);
    expect(inside.rows[0]!.difference).toBe(0);
    const above = compareWithBooklet({ type: "t", name: "t", manoeuvring: { crashStop: { trackReachM: { value: null, source: "trial", range: [reach + 100, reach + 300] } } } }, type);
    expect(above.rows[0]!.difference!).toBeCloseTo(-100, 6);
  });
  it("the Yukun sheet is checked against its sea trial: two verifying figures", () => {
    const sheet = SHIP_DATA_SHEETS.find((s) => s.modelId === "yukun")!;
    const r = compareWithBooklet(sheet, shipTypeById("yukun"));
    expect(r.verifyingRows).toBe(2);
    for (const row of r.rows.filter((x) => x.bookletSource === "trial")) expect(Math.abs(row.differencePercent!)).toBeLessThan(2);
  });
  it("telegraph labels are matched whatever the wording", () => {
    expect(telegraphKey("HALF AST")).toBe(telegraphKey("Half astern"));
    expect(telegraphKey("D.SLOW")).toBe(telegraphKey("Dead slow ahead"));
    expect(telegraphKey("DS AST")).toBe(telegraphKey("dead slow astern"));
    expect(telegraphKey("SEA FULL")).toBe(telegraphKey("Navigation full"));
    expect(telegraphKey("FULL")).toBe(telegraphKey("Full ahead"));
    expect(telegraphKey("FULL")).not.toBe(telegraphKey("SEA FULL"));
  });
});
