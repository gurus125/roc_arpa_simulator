import { afterEach, describe, expect, it } from "vitest";
import { createWorld, stepWorld } from "../src/engine/index";
import { ArpaSystem } from "../src/arpa/index";
import { rangeBearing } from "../src/core/nav";
import {
  ARPA_EXERCISES, ArpaExSession, ArpaExercise, DEFAULT_EXAMS, KeyValue, NumberTask, OutcomeTask, PLACEHOLDER_SCORING, PLOTTING_EXERCISES, RADAR_EXERCISES,
  RocReports, STORE_KEY, ScoringConfig, SessionRecord, Store, emptyStore, evidenceHtml, parseInstituteProfile, profileScoring, rocCriteria,
  rocCriteriaSnapshot, rocLimits, rocResult, rocResultFrom, rocSheetHtml, setInstitute, taskCriteria,
} from "../src/train/index";
import {
  ChartedObject, EXERCISES, PlotAnswerInput, ROC_LIMITS, RocLimits, RocObservation, RocSession, TrafficReport, computeFix, evaluatePilotage, evaluatePlot,
  evaluateSetDrift, evaluateTraffic, exerciseById,
} from "../src/roc/index";

/*
 * Tests for the marking corrections of 11 Dec 2026: the ROC limits in the scoring settings and the institute profile,
 * one tolerance for every course to steer, the time allowed in the ROC record, each passing distance written once,
 * and the proposed examinations. Expected values are written out or worked by hand in the comments, not read from
 * the code under test.
 */

afterEach(() => setInstitute(null));

const memory = (): KeyValue => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};

/** The ROC placeholders as they stood before this change, copied by hand from src/roc/evaluate.ts and src/core/assess.ts. */
const PLACEHOLDERS: RocLimits = {
  plotCourseDeg: 3, plotSpeedKn: 0.5, plotCpaNm: 0.2, plotTcpaMin: 1.5, aspectToleranceDeg: 5, fixErrorNm: 0.15, minAngleOfCut: 30,
  setToleranceDeg: 10, driftToleranceKn: 0.3, pilotageXteLimitNm: 0.4, minAlterationDeg: 30, minActionRangeNm: 4, minActionTcpaMin: 12,
};
const withRoc = (roc: Partial<RocLimits>): ScoringConfig => ({ ...PLACEHOLDER_SCORING, roc: { ...PLACEHOLDERS, ...roc } });
const none: RocReports = { plot: null, fixes: {}, setDrift: null };

describe("the ROC limits can be set by the institute", () => {
  it("start at exactly the placeholders of before", () => {
    expect(ROC_LIMITS).toEqual(PLACEHOLDERS);
    expect(PLACEHOLDER_SCORING.roc).toBeUndefined();
    expect(rocLimits(PLACEHOLDER_SCORING)).toEqual(PLACEHOLDERS);
    // A block with only some of them: the others keep their placeholders.
    expect(rocLimits({ ...PLACEHOLDER_SCORING, roc: { fixErrorNm: 0.25 } as RocLimits })).toEqual({ ...PLACEHOLDERS, fixErrorNm: 0.25 });
  });

  it("are accepted in the institute profile and laid over the placeholders", () => {
    const r = parseInstituteProfile({ name: "Example Maritime Academy", scoring: { roc: { fixErrorNm: 0.2, plotCpaNm: 0.3, minActionTcpaMin: 15 } } });
    expect(r.errors).toEqual([]);
    const s = profileScoring(r.profile);
    expect(s.roc).toEqual({ ...PLACEHOLDERS, fixErrorNm: 0.2, plotCpaNm: 0.3, minActionTcpaMin: 15 });
    // The rest of the marking is untouched, and a profile without the block leaves it out.
    expect(s.tol.cpaNm).toBe(0.5);
    expect(profileScoring({ name: "X", scoring: { passPercent: 60 } }).roc).toBeUndefined();
    expect(rocLimits(profileScoring(null))).toEqual(PLACEHOLDERS);
  });

  it("are refused in the profile when wrong, each mistake named", () => {
    expect(parseInstituteProfile({ name: "X", scoring: { roc: { fixErrorNm: -0.1, aspect: 5, plotCourseDeg: "3", setToleranceDeg: 0 } } }).errors).toEqual([
      `"scoring.roc.fixErrorNm" must be a number, 0 or more.`,
      `Unknown field "scoring.roc.aspect".`,
      `"scoring.roc.plotCourseDeg" must be a number, 0 or more.`,
    ]);
    expect(parseInstituteProfile({ name: "X", scoring: { roc: 5 } }).errors).toEqual([`"scoring.roc" must be an object.`]);
    expect(parseInstituteProfile({ name: "X", scoring: { roc: [0.2] } }).errors).toEqual([`"scoring.roc" must be an object.`]);
    expect(parseInstituteProfile({ name: "X", scoring: { roc: { plotTcpaMin: null } } }).profile).toBeNull();
  });

  it("from the profile, become a new station's starting values", () => {
    setInstitute({ name: "X", scoring: { roc: { minAlterationDeg: 40 } } });
    expect(new Store(memory()).data.scoring.roc).toEqual({ ...PLACEHOLDERS, minAlterationDeg: 40 });
  });

  it("an old store without the block loads with the starting values; a block with some of them is completed", () => {
    const kv = memory();
    kv.setItem(STORE_KEY, JSON.stringify({ ...emptyStore(), scoring: { ...PLACEHOLDER_SCORING, tol: { cpaNm: 0.4 } } }));
    const old = new Store(kv);
    expect(old.data.scoring.roc).toBeUndefined();
    expect(rocLimits(old.data.scoring)).toEqual(PLACEHOLDERS);
    expect(old.data.scoring.tol).toEqual({ ...PLACEHOLDER_SCORING.tol, cpaNm: 0.4 });
    kv.setItem(STORE_KEY, JSON.stringify({ ...emptyStore(), scoring: { ...PLACEHOLDER_SCORING, roc: { fixErrorNm: 0.25 } } }));
    expect(new Store(kv).data.scoring.roc).toEqual({ ...PLACEHOLDERS, fixErrorNm: 0.25 });
    // With a profile installed, an old store takes the profile's ROC limits, as it does its tolerances.
    setInstitute({ name: "X", scoring: { roc: { driftToleranceKn: 0.4 } } });
    kv.setItem(STORE_KEY, JSON.stringify({ ...emptyStore(), scoring: { ...PLACEHOLDER_SCORING } }));
    expect(rocLimits(new Store(kv).data.scoring)).toEqual({ ...PLACEHOLDERS, driftToleranceKn: 0.4 });
  });

  it("a class from a backup or the classroom server keeps them, and one without them gets the starting values", () => {
    const st = new Store(memory());
    const cls = { batches: [], scoring: { ...PLACEHOLDER_SCORING }, pairSeconds: {}, maxStudentsPerDisplay: 2, targetHoursPerPair: null, scenarios: [] };
    expect(st.applyClassState(cls)).toBe(true);
    expect(rocLimits(st.data.scoring)).toEqual(PLACEHOLDERS);
    expect(st.applyClassState({ ...cls, scoring: { ...PLACEHOLDER_SCORING, roc: { setToleranceDeg: 12 } } })).toBe(true);
    expect(st.data.scoring.roc).toEqual({ ...PLACEHOLDERS, setToleranceDeg: 12 });
  });

  it("are the ones on the sheet and in the criteria", () => {
    const cfg = withRoc({ fixErrorNm: 0.25, plotCourseDeg: 5, pilotageXteLimitNm: 0.5 });
    expect(rocCriteria("fix", cfg)[0]!.criterion).toBe("A fix from two charted objects or more, within 0.25 NM of the real position, as it stood when first completed");
    expect(rocCriteria("plot", cfg).find((r) => r.id === "relC")!.limit).toBe("±5°");
    expect(rocCriteria("plot", PLACEHOLDER_SCORING).find((r) => r.id === "relC")!.limit).toBe("±3°");
    expect(rocSheetHtml(exerciseById("pilotage"), cfg, [])).toContain("never more than 0.5 NM off the track");
  });
});

describe("the ROC evaluation uses the limits in force", () => {
  /** The plot exercise: ship A observed exactly at 0, 6 and 12 minutes. */
  function plotted(limits?: RocLimits) {
    const ex = exerciseById("plot");
    const world = createWorld(ex.scenario, 62);
    world.radar.controls.tuning = 62;
    const session = new RocSession(ex, world, limits);
    let now = 0;
    for (const t of [0, 360, 720]) {
      for (; now < t; now++) {
        stepWorld(world, 1);
        session.step(world);
      }
      const a = world.targets.find((x) => x.id === 1)!;
      const rb = rangeBearing(world.own.pos, a.pos);
      session.observe(world, rb.bearing, rb.range);
    }
    return { ex, session };
  }
  // Worked by hand. Own ship 000° at 12 kn, ship A 270° at 10 kn: relative velocity (-10, -12), relative course
  // 180 + atan(10/12) = 219.8°. After 12 minutes own ship is at (0, 2.4) and A at (2.243, 4.243); from A, own ship
  // bears 230.6°, 39.4° on A's port bow: Red 39.4. The answer below is 4.0° off in relative course and 6.6° off in
  // aspect (Red 46): wrong at ±3° and ±5°, right at ±5° and ±8°.
  const answer: PlotAnswerInput = {
    relativeCourse: 223.8, relativeSpeed: 15.6, trueCourse: 270, trueSpeed: 10, cpa: 0.54, tcpaMinutes: 10.95, risk: true, situation: "crossing-give-way", aspect: -46,
  };

  it("the plot: course and aspect tolerances", () => {
    const { ex, session } = plotted();
    expect(session.limits).toEqual(PLACEHOLDERS);
    const relC = (r: ReturnType<typeof evaluatePlot>) => r.studentVsTruth!.checks.find((c) => c.field === "relativeCourse")!.ok;
    const strict = evaluatePlot(session.observations, answer, ex.safePassingNm);
    expect([relC(strict), strict.aspectVsTruthOk]).toEqual([false, false]);
    const wide = { ...PLACEHOLDERS, plotCourseDeg: 5, aspectToleranceDeg: 8 };
    const loose = evaluatePlot(session.observations, answer, ex.safePassingNm, wide);
    expect([relC(loose), loose.aspectVsTruthOk]).toEqual([true, true]);
    // The session started with the institute's limits carries them, for the display to pass on.
    expect(plotted(wide).session.limits).toEqual(wide);
    // And the points follow the same limits: relative course and aspect now earn theirs.
    const pts = rocResultFrom(ex, 720, { ...none, plot: { report: loose, answer, by: "" } }, withRoc(wide));
    expect(pts.items.filter((i) => ["relC", "aspect"].includes(i.id)).map((i) => i.points)).toEqual([10, 10]);
  });

  it("the fix: the largest error and the least angle of cut", () => {
    // Charted A (3, 4) and B (-6, 8): ranges 5 and 10 NM cross at the origin (both circles pass through it). Own ship
    // is really at (0, 0.2), so the fix is 0.20 NM off: wrong at 0.15 NM, right at 0.25 NM. The two range lines cut
    // at the angle between the bearings 036.87° and 323.13°: 73.74°, poor only against a least angle of 80°.
    const charted: ChartedObject[] = [{ id: 1, name: "A", pos: { e: 3, n: 4 } }, { id: 2, name: "B", pos: { e: -6, n: 8 } }];
    const obs = (id: number, bearing: number, range: number): RocObservation => ({
      id, group: 1, timeSec: 0, bearing, range, use: "range", objectId: id, ownHeading: 0, ownSpeedWater: 0,
      truth: { time: 0, ownPos: { e: 0, n: 0.2 }, ownGround: { course: 0, speed: 0 }, targetPos: null, targetCourse: 0, targetSpeed: 0 },
    });
    const o = [obs(1, 36.87, 5), obs(2, 323.13, 10)];
    const strict = computeFix(o, charted, 1);
    expect(strict.errorNm!).toBeCloseTo(0.2, 6);
    expect(strict.ok).toBe(false);
    expect(strict.messages.some((m) => /angle of cut/.test(m.text))).toBe(false);
    const loose = computeFix(o, charted, 1, { ...PLACEHOLDERS, fixErrorNm: 0.25, minAngleOfCut: 80 });
    expect(loose.ok).toBe(true);
    expect(loose.messages.some((m) => m.text === "Poor angle of cut (74°). Choose position lines that cross more nearly at right angles.")).toBe(true);
    // The marked item "angle of cut" follows the same limit.
    const cut = (cfg: ScoringConfig) => rocResultFrom(exerciseById("fix"), 300, { ...none, fixes: { 1: { result: loose, by: "" } } }, cfg).items.find((i) => i.id === "cut")!.ok;
    expect([cut(PLACEHOLDER_SCORING), cut(withRoc({ minAngleOfCut: 80 }))]).toEqual([true, false]);
  });

  it("set and drift: the set and the drift tolerances", () => {
    const ex = exerciseById("setdrift");
    const world = createWorld(ex.scenario, 62);
    world.radar.controls.tuning = 62;
    const session = new RocSession(ex, world);
    const exact = (id: number): void => {
      const rb = rangeBearing(world.own.pos, world.targets.find((x) => x.id === id)!.pos);
      session.observe(world, rb.bearing, rb.range);
    };
    exact(1);
    exact(3);
    session.nextFixGroup();
    for (let i = 0; i < 900; i++) {
      stepWorld(world, 1);
      session.step(world);
    }
    exact(1);
    exact(3);
    // The exercise's current is 120° at 2.0 kn. 132° and 2.4 kn are 12° and 0.4 kn off: wrong at ±10° and ±0.3 kn,
    // right at ±15° and ±0.5 kn.
    const student = { set: 132, drift: 2.4 };
    expect(evaluateSetDrift(session.observations, session.charted, world.env.current, student).studentVsTruth).toEqual({ setOk: false, driftOk: false });
    const wide = { ...PLACEHOLDERS, setToleranceDeg: 15, driftToleranceKn: 0.5 };
    expect(evaluateSetDrift(session.observations, session.charted, world.env.current, student, wide).studentVsTruth).toEqual({ setOk: true, driftOk: true });
  });

  it("blind pilotage: the cross-track limit, from the session and in the points", () => {
    // 0.45 NM off the track at most, the last waypoint reached: over a 0.4 NM limit, inside a 0.5 NM one.
    const ex = exerciseById("pilotage");
    const w = createWorld(ex.scenario, 62);
    const run = (limits?: RocLimits): RocSession => {
      const s = new RocSession(ex, w, limits);
      s.log.xteAbsMax = 0.45;
      s.log.reachedEnd = true;
      return s;
    };
    expect(evaluatePilotage(run()).passed).toBe(false);
    expect(evaluatePilotage(run()).messages[0]!.text).toBe("Maximum cross-track error 0.45 NM is over the 0.40 NM limit (a placeholder unless the institute has set its own).");
    const cfg = withRoc({ pilotageXteLimitNm: 0.5 });
    const s = run(rocLimits(cfg));
    expect(evaluatePilotage(s).passed).toBe(true);
    expect(rocResult(s, w, none, cfg).items.find((i) => i.id === "xte")).toMatchObject({ ok: true, correct: "0.5 NM or less" });
    expect(rocResult(run(), w, none, PLACEHOLDER_SCORING).items.find((i) => i.id === "xte")).toMatchObject({ ok: false, correct: "0.4 NM or less" });
  });

  it("heavy traffic: the least alteration and the early action, in the report and in the points", () => {
    // A 10° alteration to port at 18 minutes (as in tests/roc.test.ts): "only 10°" against 30°, nothing against 5°.
    const ex = exerciseById("traffic");
    const world = createWorld(ex.scenario, 62);
    world.radar.controls.tuning = 62;
    const session = new RocSession(ex, world);
    for (let i = 0; i < 1110; i++) {
      if (i === 1100) world.own.ordered.course = 350;
      stepWorld(world, 1);
      session.step(world);
    }
    const small = (limits?: RocLimits) => evaluateTraffic(session, ex.safePassingNm, limits).advisories.some((a) => /only 10°/.test(a.text));
    expect(small()).toBe(true);
    expect(small({ ...PLACEHOLDERS, minAlterationDeg: 5 })).toBe(false);
    // A first action of 20° when the critical ship is 3 NM off and 8 minutes from her CPA: late and too small with the
    // placeholders (under 4 NM and under 12 min; under 30°); in time and large enough against 2.5 NM and 15°.
    const t: TrafficReport = {
      perTarget: [{ id: 2, name: "Ship 2", initialCpa: 0.2, initialTcpaMinutes: 20, initialRisk: true, situation: "head-on", minRange: 1.4, safe: true }],
      firstAction: { timeMin: 5, kind: "course", changeDeg: 20, changeKn: 0, direction: "starboard", criticalTarget: "Ship 2", rangeToCritical: 3, tcpaToCritical: 8 },
      advisories: [], safeFraction: 1, allSafe: true,
    };
    const points = (cfg: ScoringConfig) => rocResultFrom(ex, 2400, { ...none, traffic: t }, cfg).items.map((i) => [i.id, i.points]);
    expect(points(PLACEHOLDER_SCORING)).toEqual([["safe", 20], ["early", 0], ["large", 0]]);
    expect(points(withRoc({ minActionRangeNm: 2.5, minAlterationDeg: 15 }))).toEqual([["safe", 20], ["early", 20], ["large", 20]]);
  });
});

describe("a course to steer is marked with the bearing / course to steer tolerance", () => {
  const all: ArpaExercise[] = [...ARPA_EXERCISES, ...RADAR_EXERCISES, ...PLOTTING_EXERCISES];
  // Two settings that differ only in that tolerance, with figures no other tolerance has.
  const probe = (bearingDeg: number): ScoringConfig => ({ ...PLACEHOLDER_SCORING, tol: { ...PLACEHOLDER_SCORING.tol, courseDeg: 9.5, bearingDeg } });
  const usesBearing = (t: NumberTask): boolean => t.tol(probe(2.25)) === 2.25 && t.tol(probe(4.75)) === 4.75;

  it("in every exercise that asks for one: 10, 24, 27 and 33", () => {
    const cts = all.flatMap((e) => e.tasks.filter((t): t is NumberTask => t.kind === "number" && /course to steer/i.test(t.prompt)).map((t) => ({ n: e.number, t })));
    expect(cts.map((x) => x.n).sort((a, b) => a - b)).toEqual([10, 24, 27, 33]);
    for (const x of cts) expect(usesBearing(x.t), `exercise ${x.n}`).toBe(true);
    // Exercise 27 shows the 3° of the placeholders, no longer the 7° of the course tolerance.
    expect(taskCriteria(all.find((e) => e.number === 27)!, PLACEHOLDER_SCORING).find((r) => r.id === "cts")!.limit).toBe("±3°");
  });

  it("the tolerance is used by exercises 10, 11, 23, 24, 27, 31 and 33, as the instructor manual (section 9) lists", () => {
    const users = all.filter((e) => e.tasks.some((t) => t.kind === "number" && usesBearing(t))).map((e) => e.number).sort((a, b) => a - b);
    expect(users).toEqual([10, 11, 23, 24, 27, 31, 33]);
  });
});

describe("the time allowed in the record of an ROC exercise", () => {
  const iso = "2026-12-11T10:00:00.000Z";
  it("heavy traffic: its own 40 minutes, as its sheet prints; the others: no limit", () => {
    // The heavy traffic exercise ends by itself after 40 minutes (its steps say so).
    const traffic = exerciseById("traffic");
    const snap = rocCriteriaSnapshot(traffic, PLACEHOLDER_SCORING, iso);
    expect(snap).toMatchObject({ atIso: iso, passPercent: null, timeLimitMin: 40 });
    expect(snap.rows.map((r) => r.id)).toEqual(["safe", "early", "large"]);
    expect(rocSheetHtml(traffic, PLACEHOLDER_SCORING, [])).toContain("Time allowed: 40 minutes of exercise time.");
    for (const e of EXERCISES.filter((x) => x.id !== "traffic")) expect(rocCriteriaSnapshot(e, PLACEHOLDER_SCORING, iso).timeLimitMin, e.id).toBeNull();
    // A time limit set for it at the station or in the profile does not change it: the station offers none for the
    // ROC exercises, and the exercise ends at its own time.
    expect(rocCriteriaSnapshot(traffic, { ...PLACEHOLDER_SCORING, timeLimits: { "roc-traffic": 25 } }, iso).timeLimitMin).toBe(40);
  });
  it("the assessor sees it with the evidence", () => {
    const rec: SessionRecord = {
      id: "r1", exerciseId: "roc-traffic", title: "ROC: Collision avoidance in heavy traffic", kind: "roc", students: ["Asha"], batch: "B1", startedIso: iso, simSeconds: 2400,
      names: {}, coasts: [], frames: [], events: [], result: null, summary: [], criteria: rocCriteriaSnapshot(exerciseById("traffic"), PLACEHOLDER_SCORING, iso),
    };
    expect(evidenceHtml(rec, PLACEHOLDER_SCORING)).toContain("pass mark none, time allowed 40 min.");
  });
});

describe("each passing distance is written once, in its exercise", () => {
  // Every vessel is stopped (none is still closing at the end) and the closest approach is set by hand: `between` NM,
  // which meets the exercise's distance and fails a larger one, `changed`.
  const cases: { id: string; now: number; between: number; changed: number; briefed: boolean }[] = [
    { id: "arpa-6", now: 2, between: 2.5, changed: 3, briefed: true },
    { id: "arpa-9", now: 2, between: 2.5, changed: 3, briefed: false },
    { id: "radar-25", now: 1, between: 1.2, changed: 1.5, briefed: true },
    { id: "radar-26", now: 1, between: 1.2, changed: 1.5, briefed: true },
    { id: "radar-28", now: 0.5, between: 0.75, changed: 1, briefed: true },
    { id: "radar-30", now: 0.5, between: 0.75, changed: 1, briefed: true },
    { id: "arpa-32", now: 1, between: 1.2, changed: 1.5, briefed: true },
    { id: "radar-33", now: 0.5, between: 0.75, changed: 1, briefed: true },
  ];
  const byId = (id: string): ArpaExercise => [...ARPA_EXERCISES, ...RADAR_EXERCISES].find((e) => e.id === id)!;
  const judged = (def: ArpaExercise, closest: number): { ok: boolean; detail: string } => {
    const w = createWorld(def.scenario, 62);
    for (const t of w.targets) t.speed = 0;
    const a = new ArpaSystem(w);
    const s = new ArpaExSession(def, w, a);
    const vessels = w.targets.filter((t) => t.kind === "ship" || t.kind === "small-craft");
    for (const t of vessels) s.obs.minRange[t.id] = 5;
    s.obs.minRange[vessels[0]!.id] = closest;
    return (def.tasks.find((t) => t.id === "safe") as OutcomeTask).judge(s.ctx(w, a));
  };

  for (const c of cases) {
    it(`${c.id}: the marking follows the exercise's safeNm`, () => {
      const def = byId(c.id);
      expect(def.safeNm).toBe(c.now);
      const task = def.tasks.find((t) => t.id === "safe") as OutcomeTask;
      if (c.id !== "radar-28") expect(task.prompt).toContain(`passed at ${c.now} NM or more`);
      if (c.briefed) expect(def.briefing.join(" ")).toContain(`${c.now} NM or more`);
      expect(judged(def, c.between)).toEqual({ ok: true, detail: `closest: ${def.scenario.targets.find((t) => t.kind === "ship" || t.kind === "small-craft")!.name} ${c.between.toFixed(2)} NM (needed ${c.now} NM)` });
      try {
        def.safeNm = c.changed;
        expect(judged(def, c.between).ok).toBe(false);
        expect(taskCriteria(def, PLACEHOLDER_SCORING).find((r) => r.id === "safe")!.criterion).toContain(`no closer than ${c.changed} NM`);
      } finally {
        def.safeNm = c.now;
      }
    });
  }

  it("exercise 6: the smallest alteration asked for clears every ship by the exercise's distance", () => {
    const def = byId("arpa-6");
    expect(def.tasks.find((t) => t.id === "alt")!.prompt).toContain(`clears every ship by ${def.safeNm} NM`);
  });
});

describe("the proposed practical examinations", () => {
  const known = new Set([...ARPA_EXERCISES, ...RADAR_EXERCISES, ...PLOTTING_EXERCISES].map((e) => e.id).concat(EXERCISES.map((e) => `roc-${e.id}`)));

  it("name only exercises that exist, each once", () => {
    for (const which of ["roc", "arpa"] as const) {
      const parts = DEFAULT_EXAMS[which].parts;
      for (const p of parts) expect(known.has(p), p).toBe(true);
      expect(new Set(parts).size).toBe(parts.length);
    }
  });

  it("the ARPA examination covers the four demonstration items of DG Shipping Circular 5 of 2004", () => {
    // Written out by hand from docs/SYLLABUS-MATRIX.md, section 3, "Assessment (annexure) and the ROSC".
    const items: Record<string, string[]> = {
      "display set-up": ["radar-22"],
      "plotting own ship's position": ["radar-23", "radar-27", "radar-33", "roc-fix"],
      "parallel indexing": ["radar-10", "radar-24"],
      "target information from the ARPA": ["arpa-1", "arpa-2", "arpa-5", "radar-26", "arpa-31"],
    };
    for (const [item, exs] of Object.entries(items)) expect(DEFAULT_EXAMS.arpa.parts.some((p) => exs.includes(p)), item).toBe(true);
    // docs/course/03-ASSESSMENT-PROCEDURE.md, 8.2: "22, 23, 10 or 24, 1 or 2, 5".
    expect(DEFAULT_EXAMS.arpa.parts).toEqual(["radar-22", "radar-23", "radar-24", "arpa-1", "arpa-5"]);
  });

  it("the ROC examination has the parts the assessment procedure suggests", () => {
    // docs/course/03-ASSESSMENT-PROCEDURE.md, 8.2: "22, ROC position fixing, 10 or ROC blind pilotage, ROC plotting".
    for (const p of ["radar-22", "roc-fix", "roc-plot"]) expect(DEFAULT_EXAMS.roc.parts).toContain(p);
    expect(DEFAULT_EXAMS.roc.parts.some((p) => p === "radar-10" || p === "roc-pilotage")).toBe(true);
    expect(DEFAULT_EXAMS.roc.parts).toEqual(["radar-22", "roc-plot", "plot-02", "plot-04", "roc-fix", "radar-10"]);
  });
});
