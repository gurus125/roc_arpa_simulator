import { CourseSpeed, Vec2, add, angleDiffDeg, bearingOf, courseSpeedOf, fromPolar, length, sub, velocityOf, minutesToHours } from "../core/vec";
import { computeCpa } from "../core/cpa";
import { ASPECT_MIN_SPEED_KN, analysePlot, aspectOf, PlotAnalysis } from "../core/plot";
import { Answer, AnswerCheck, PLACEHOLDER_TOLERANCES, Tolerances, checkAnswer } from "../core/assess";
import { PositionLine, combineFixes, fixFromPositionLines, fixFromRangeBearing, angleOfCut, positionLineDirection, runOn, setDriftFromFixes } from "../core/nav";
import { SetDrift } from "../core/current";
import { classifyEncounter, ColregHint } from "../core/colreg";
// Types only: session.ts takes ROC_LIMITS from this file.
import type { ChartedObject, RocObservation, RocSession, TruthSnapshot, TargetEncounter } from "./session";
import { ExerciseDef } from "./exercises";

/**
 * PLACEHOLDER limits. The academy handouts give no pass marks or accuracy limits. The institute replaces the
 * marking limits among them with its own in the scoring settings or the institute profile (RocLimits, below),
 * from the approved DG Shipping documents or its marking scheme; these stay the starting values.
 */
export const ROC_PLACEHOLDERS = {
  plotTolerances: PLACEHOLDER_TOLERANCES,
  /** Largest acceptable error of the reported aspect, degrees. */
  aspectToleranceDeg: 5,
  /** Largest acceptable error of a radar fix, NM. */
  fixErrorNm: 0.15,
  /** Position lines crossing at less than this angle give a poor fix, degrees. */
  minAngleOfCut: 30,
  setToleranceDeg: 10,
  driftToleranceKn: 0.3,
  /** Largest acceptable cross-track error in the channel, NM. */
  pilotageXteLimitNm: 0.4,
  /** Action should be "readily apparent": at least this much course change, degrees. */
  minAlterationDeg: 30,
  /** Action should be early: at least this range (NM) or TCPA (minutes) from the critical ship. */
  minActionRangeNm: 4,
  minActionTcpaMin: 12,
  /** Plot residual above which points are not on one straight line, NM. */
  plotResidualNm: 0.1,
};

/**
 * The limits the six ROC exercises are marked with, which the institute can set (ScoringConfig.roc: the station's
 * scoring settings and the institute profile's `scoring.roc`). Each starts at its placeholder in ROC_PLACEHOLDERS
 * (the plot tolerances at PLACEHOLDER_TOLERANCES); ROC_LIMITS holds those starting values. The straight-line check of
 * the plot is not among them: it gives a warning and no points.
 */
export interface RocLimits {
  /** Plotting: largest error of the relative and the true course, degrees. */
  plotCourseDeg: number;
  /** Plotting: largest error of the relative and the true speed, knots. */
  plotSpeedKn: number;
  /** Plotting: largest error of the CPA, NM. */
  plotCpaNm: number;
  /** Plotting: largest error of the TCPA, minutes. */
  plotTcpaMin: number;
  /** Plotting: largest error of the reported aspect, degrees. */
  aspectToleranceDeg: number;
  /** Position fixing, set and drift: largest distance of a fix from the true position, NM. */
  fixErrorNm: number;
  /** Position fixing: least angle of cut of the position lines, degrees. */
  minAngleOfCut: number;
  /** Set and drift: largest error of the set, degrees, and of the drift, knots. */
  setToleranceDeg: number;
  driftToleranceKn: number;
  /** Blind pilotage: largest cross-track error, NM. */
  pilotageXteLimitNm: number;
  /** Heavy traffic: least first alteration of course that is large enough, degrees. */
  minAlterationDeg: number;
  /** Heavy traffic: the first action is late only when the critical ship is closer than this (NM) and nearer her CPA than this (minutes). */
  minActionRangeNm: number;
  minActionTcpaMin: number;
}

/** The starting values of the ROC limits: the placeholders, unchanged. */
export const ROC_LIMITS: RocLimits = {
  plotCourseDeg: ROC_PLACEHOLDERS.plotTolerances.courseDeg,
  plotSpeedKn: ROC_PLACEHOLDERS.plotTolerances.speedKn,
  plotCpaNm: ROC_PLACEHOLDERS.plotTolerances.cpaNm,
  plotTcpaMin: ROC_PLACEHOLDERS.plotTolerances.tcpaMinutes,
  aspectToleranceDeg: ROC_PLACEHOLDERS.aspectToleranceDeg,
  fixErrorNm: ROC_PLACEHOLDERS.fixErrorNm,
  minAngleOfCut: ROC_PLACEHOLDERS.minAngleOfCut,
  setToleranceDeg: ROC_PLACEHOLDERS.setToleranceDeg,
  driftToleranceKn: ROC_PLACEHOLDERS.driftToleranceKn,
  pilotageXteLimitNm: ROC_PLACEHOLDERS.pilotageXteLimitNm,
  minAlterationDeg: ROC_PLACEHOLDERS.minAlterationDeg,
  minActionRangeNm: ROC_PLACEHOLDERS.minActionRangeNm,
  minActionTcpaMin: ROC_PLACEHOLDERS.minActionTcpaMin,
};

/** The plot tolerances of a set of ROC limits, as the answer check takes them. */
export const plotTolerancesOf = (l: RocLimits): Tolerances => ({ courseDeg: l.plotCourseDeg, speedKn: l.plotSpeedKn, cpaNm: l.plotCpaNm, tcpaMinutes: l.plotTcpaMin });

export interface Message {
  level: "error" | "warn" | "info";
  text: string;
}

export type SituationAnswer = "no-risk" | "head-on" | "crossing-give-way" | "crossing-stand-on" | "overtaking" | "overtaken";

export interface PlotAnswerInput extends Answer {
  risk: boolean;
  situation: SituationAnswer;
  /** Aspect reported by the student: positive Green, negative Red, degrees. Left out when not given. */
  aspect?: number;
}

export function situationOf(hint: ColregHint): SituationAnswer {
  if (hint.situation === "head-on") return "head-on";
  if (hint.situation === "overtaking") return "overtaking";
  if (hint.situation === "overtaken") return "overtaken";
  return hint.ownRole === "give-way" ? "crossing-give-way" : "crossing-stand-on";
}

export interface Comparison {
  checks: AnswerCheck[];
  fractionCorrect: number;
}

export interface PlotReport {
  valid: boolean;
  messages: Message[];
  analysis?: PlotAnalysis;
  /** What the student should have got from their own observations. */
  fromPlot?: Answer;
  /** The true values at the time of the last observation. */
  truth?: Answer;
  truthRisk?: boolean;
  truthSituation?: SituationAnswer;
  /** Student against their own plot: did they do the plotting arithmetic right? */
  studentVsPlot?: Comparison;
  /** Their plot against the truth: how good were the observations? */
  plotVsTruth?: Comparison;
  studentVsTruth?: Comparison;
  riskOk?: boolean;
  situationOk?: boolean;
  /** Aspect from the student's own plot and from the true values (null: the target is stopped). */
  fromPlotAspect?: number | null;
  truthAspect?: number | null;
  aspectVsPlotOk?: boolean;
  aspectVsTruthOk?: boolean;
}

const toAnswer = (a: PlotAnalysis): Answer => ({
  relativeCourse: a.relativeCourseSpeed.course,
  relativeSpeed: a.relativeCourseSpeed.speed,
  trueCourse: a.targetTrue.course,
  trueSpeed: a.targetTrue.speed,
  cpa: a.cpa.cpa,
  tcpaMinutes: a.cpa.tcpaMinutes ?? 0,
});

export function truthAnswer(t: TruthSnapshot): { answer: Answer; closing: boolean; hint: ColregHint } {
  const tgtVel = velocityOf({ course: t.targetCourse, speed: t.targetSpeed });
  const ownVel = velocityOf(t.ownGround);
  const rel = sub(t.targetPos!, t.ownPos);
  const relVel = sub(tgtVel, ownVel);
  const cpa = computeCpa(rel, relVel);
  const rcs = courseSpeedOf(relVel);
  return {
    answer: {
      relativeCourse: rcs.course,
      relativeSpeed: rcs.speed,
      trueCourse: t.targetCourse,
      trueSpeed: t.targetSpeed,
      cpa: cpa.cpa,
      tcpaMinutes: cpa.tcpaMinutes ?? 0,
    },
    closing: !cpa.opening && cpa.tcpaMinutes !== null,
    hint: classifyEncounter(rel, t.ownGround, { course: t.targetCourse, speed: t.targetSpeed }),
  };
}

export function evaluatePlot(
  observations: RocObservation[],
  student: PlotAnswerInput | null,
  safePassingNm: number,
  limits: RocLimits = ROC_LIMITS,
): PlotReport {
  const tol = plotTolerancesOf(limits);
  const messages: Message[] = [];
  const fail = (text: string): PlotReport => {
    messages.push({ level: "error", text });
    return { valid: false, messages };
  };
  if (observations.length < 2) return fail("Take at least two observations (three are better, so you can check the line is straight).");
  const badIdx = observations.findIndex((o) => o.objectId === null);
  if (badIdx >= 0) return fail(`Observation ${badIdx + 1} did not match any echo. The EBL and VRM were not on a target. Delete it and take it again.`);
  const ids = new Set(observations.map((o) => o.objectId));
  if (ids.size > 1) return fail("The observations are of different targets. Plot one target at a time.");
  const sorted = [...observations].sort((a, b) => a.timeSec - b.timeSec);
  const first = sorted[0]!;
  const last = sorted[sorted.length - 1]!;
  if (last.timeSec - first.timeSec < 30) return fail("The observations are too close together in time. Wait longer between them.");
  const altered = sorted.some(
    (o) => Math.abs(angleDiffDeg(o.ownHeading, first.ownHeading)) > 2 || Math.abs(o.ownSpeedWater - first.ownSpeedWater) > 0.3,
  );
  if (altered) {
    return fail("Own ship altered course or speed during the plot, so the plot is not valid. Hold course and speed, then start a new plot.");
  }
  if (sorted.length === 2) messages.push({ level: "warn", text: "Only two observations: you cannot tell whether the target is steady. Take a third." });

  const own: CourseSpeed = { course: first.ownHeading, speed: first.ownSpeedWater };
  const analysis = analysePlot(sorted.map((o) => ({ timeMinutes: o.timeSec / 60, bearing: o.bearing, range: o.range })), own, { safePassingNm });

  // Straightness of the plotted points.
  const t0 = first.timeSec;
  const pts = sorted.map((o) => ({ t: (o.timeSec - t0) / 3600, p: fromPolar(o.bearing, o.range) }));
  const tMean = pts.reduce((a, b) => a + b.t, 0) / pts.length;
  const eMean = pts.reduce((a, b) => a + b.p.e, 0) / pts.length;
  const nMean = pts.reduce((a, b) => a + b.p.n, 0) / pts.length;
  let worst = 0;
  for (const q of pts) {
    const fe = eMean + analysis.relativeVelocity.e * (q.t - tMean);
    const fn = nMean + analysis.relativeVelocity.n * (q.t - tMean);
    worst = Math.max(worst, Math.hypot(q.p.e - fe, q.p.n - fn));
  }
  if (worst > ROC_PLACEHOLDERS.plotResidualNm && sorted.length > 2) {
    messages.push({ level: "warn", text: `The plotted points do not lie on a straight line (off by ${worst.toFixed(2)} NM). The target may have manoeuvred, or an observation was misread.` });
  }
  if (analysis.constantBearingDecreasingRange) messages.push({ level: "info", text: "Constant bearing with decreasing range: risk of collision may exist." });

  const fromPlot = toAnswer(analysis);
  const t = truthAnswer(last.truth);
  const truthRisk = t.closing && t.answer.cpa < safePassingNm;
  const truthSituation: SituationAnswer = truthRisk ? situationOf(t.hint) : "no-risk";
  const truthAspect = last.truth.targetSpeed < ASPECT_MIN_SPEED_KN ? null : aspectOf(bearingOf(sub(last.truth.targetPos!, last.truth.ownPos)), last.truth.targetCourse);
  const report: PlotReport = {
    valid: true,
    messages,
    analysis,
    fromPlot,
    truth: t.answer,
    truthRisk,
    truthSituation,
    plotVsTruth: checkAnswer(fromPlot, t.answer, tol),
    fromPlotAspect: analysis.aspect,
    truthAspect,
  };
  if (student) {
    report.studentVsPlot = checkAnswer(student, fromPlot, tol);
    report.studentVsTruth = checkAnswer(student, t.answer, tol);
    report.riskOk = student.risk === truthRisk;
    report.situationOk = student.risk === truthRisk && (!truthRisk || student.situation === truthSituation);
    if (student.aspect !== undefined) {
      const near = (ref: number | null): boolean => ref !== null && Math.abs(angleDiffDeg(student.aspect!, ref)) <= limits.aspectToleranceDeg;
      report.aspectVsPlotOk = near(analysis.aspect);
      report.aspectVsTruthOk = near(truthAspect);
    }
  }
  return report;
}

/* ---------- position fixing and set/drift ---------- */

export interface FixResult {
  group: number;
  valid: boolean;
  messages: Message[];
  pos?: Vec2;
  time?: number;
  objects?: string[];
  /** Distance from the true position, NM. */
  errorNm?: number;
  cutAngle?: number;
  ok?: boolean;
}

export function computeFix(obs: RocObservation[], charted: ChartedObject[], group: number, limits: RocLimits = ROC_LIMITS): FixResult {
  const messages: Message[] = [];
  const mine = obs.filter((o) => o.group === group);
  const unmatched = mine.filter((o) => o.objectId === null || !charted.some((c) => c.id === o.objectId));
  if (unmatched.length > 0) {
    messages.push({ level: "warn", text: `${unmatched.length} observation(s) did not match a charted object and were ignored.` });
  }
  const good = mine.filter((o) => !unmatched.includes(o));
  const distinct = new Set(good.map((o) => o.objectId));
  if (distinct.size < 2) {
    messages.push({ level: "error", text: "A fix needs observations of at least two different charted objects." });
    return { group, valid: false, messages };
  }
  const last = [...good].sort((a, b) => a.timeSec - b.timeSec).pop()!;
  const cs: CourseSpeed = { course: last.ownHeading, speed: last.ownSpeedWater };
  const estimates = good.map((o) => {
    const c = charted.find((x) => x.id === o.objectId)!;
    return { pos: fixFromRangeBearing(c.pos, o.bearing, o.range), time: o.timeSec };
  });
  let pos = combineFixes(estimates, last.timeSec, cs);
  let cut = 0;
  if (good.some((o) => o.use === "range" || o.use === "bearing")) {
    // A fix by position lines: ranges only, bearings only, or a mixture. An earlier line is carried forward
    // with own ship's run (a running fix); the rough position from the readings picks between two crossings.
    const lines: PositionLine[] = [];
    for (const o of good) {
      const c = charted.find((x) => x.id === o.objectId)!;
      const object = add(c.pos, runOn({ e: 0, n: 0 }, cs, minutesToHours((last.timeSec - o.timeSec) / 60)));
      if (o.use !== "bearing") lines.push({ kind: "range", object, value: o.range });
      if (o.use !== "range") lines.push({ kind: "bearing", object, value: o.bearing });
    }
    const fix = fixFromPositionLines(lines, pos);
    if (!fix) {
      messages.push({ level: "error", text: "These position lines do not cross: they run the same way. Take a line that crosses them." });
      return { group, valid: false, messages };
    }
    pos = fix;
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) cut = Math.max(cut, angleOfCut(positionLineDirection(lines[i]!, pos), positionLineDirection(lines[j]!, pos)));
    const nr = lines.filter((l) => l.kind === "range").length, nb = lines.length - nr;
    messages.push({ level: "info", text: `Fix from ${nr} range${nr === 1 ? "" : "s"} and ${nb} bearing${nb === 1 ? "" : "s"} as position lines.` });
  } else {
    for (let i = 0; i < good.length; i++) {
      for (let j = i + 1; j < good.length; j++) {
        if (good[i]!.objectId !== good[j]!.objectId) cut = Math.max(cut, angleOfCut(good[i]!.bearing, good[j]!.bearing));
      }
    }
  }
  const errorNm = length(sub(pos, last.truth.ownPos));
  const ok = errorNm <= limits.fixErrorNm;
  if (cut < limits.minAngleOfCut) {
    messages.push({ level: "warn", text: `Poor angle of cut (${cut.toFixed(0)}°). Choose position lines that cross more nearly at right angles.` });
  }
  const names = [...distinct].map((id) => charted.find((c) => c.id === id)!.name);
  return { group, valid: true, messages, pos, time: last.timeSec, objects: names, errorNm, cutAngle: cut, ok };
}

export interface SetDriftReport {
  valid: boolean;
  messages: Message[];
  fix1?: FixResult;
  fix2?: FixResult;
  /** Set and drift from the student's two fixes. */
  fromFixes?: SetDrift;
  truth?: SetDrift;
  studentVsFixes?: { setOk: boolean; driftOk: boolean };
  studentVsTruth?: { setOk: boolean; driftOk: boolean };
}

export function evaluateSetDrift(
  obs: RocObservation[],
  charted: ChartedObject[],
  truthCurrent: SetDrift,
  student: SetDrift | null,
  limits: RocLimits = ROC_LIMITS,
): SetDriftReport {
  const setOk = (a: number, b: number): boolean => Math.abs(angleDiffDeg(a, b)) <= limits.setToleranceDeg;
  const driftOk = (a: number, b: number): boolean => Math.abs(a - b) <= limits.driftToleranceKn;
  const messages: Message[] = [];
  const fix1 = computeFix(obs, charted, 1, limits);
  const fix2 = computeFix(obs, charted, 2, limits);
  if (!fix1.valid || !fix2.valid) {
    messages.push({ level: "error", text: "You need two valid fixes (fix 1 and fix 2), each from at least two charted objects." });
    return { valid: false, messages, fix1, fix2 };
  }
  const o1 = obs.filter((o) => o.group === 1);
  const o2 = obs.filter((o) => o.group === 2);
  const a = o1[o1.length - 1]!;
  const b = o2[o2.length - 1]!;
  if (Math.abs(angleDiffDeg(a.ownHeading, b.ownHeading)) > 2 || Math.abs(a.ownSpeedWater - b.ownSpeedWater) > 0.3) {
    messages.push({ level: "error", text: "Own ship altered course or speed between the fixes, so the dead reckoning is not valid." });
    return { valid: false, messages, fix1, fix2 };
  }
  if (fix2.time! - fix1.time! < 300) {
    messages.push({ level: "warn", text: "The fixes are less than 5 minutes apart. The current will be hard to measure; wait longer." });
  }
  const water: CourseSpeed = { course: a.ownHeading, speed: a.ownSpeedWater };
  const fromFixes = setDriftFromFixes({ pos: fix1.pos!, time: fix1.time! }, { pos: fix2.pos!, time: fix2.time! }, water);
  const rep: SetDriftReport = { valid: true, messages, fix1, fix2, fromFixes, truth: truthCurrent };
  if (student) {
    rep.studentVsFixes = { setOk: setOk(student.set, fromFixes.set), driftOk: driftOk(student.drift, fromFixes.drift) };
    rep.studentVsTruth = { setOk: setOk(student.set, truthCurrent.set), driftOk: driftOk(student.drift, truthCurrent.drift) };
  }
  return rep;
}

/* ---------- clearing range ---------- */

export interface ClearingReport {
  messages: Message[];
  recorded: boolean;
  requiredRange?: number;
  recordedRange?: number;
  rangeOk?: boolean;
  keptOutside?: boolean;
  minRangeToObject?: number;
  minClearance: number;
  grounded: boolean;
  passed: boolean;
}

export function evaluateClearing(session: RocSession, charted: ChartedObject[], ex: ExerciseDef, hazards: { center: Vec2; radius: number }[]): ClearingReport {
  const messages: Message[] = [];
  const log = session.log;
  const margin = ex.clearingMarginNm ?? 0.3;
  const rec = session.clearing;
  const obj = charted.find((c) => c.id === (rec?.objectId ?? ex.clearingObjectId));
  const h = hazards[0];
  const rep: ClearingReport = {
    messages,
    recorded: rec !== null,
    minClearance: log.minHazardClearance,
    grounded: log.grounded || log.hazardStruck,
    passed: false,
  };
  if (obj && h) {
    rep.requiredRange = length(sub(h.center, obj.pos)) + h.radius + margin;
  }
  if (!rec) {
    messages.push({ level: "error", text: "You did not record a clearing range." });
  } else if (rep.requiredRange !== undefined) {
    rep.recordedRange = rec.range;
    rep.rangeOk = rec.range >= rep.requiredRange - 0.05;
    if (!rep.rangeOk) messages.push({ level: "error", text: `Your clearing range ${rec.range.toFixed(2)} NM is too small. The hazard would not be inside the ring. At least ${rep.requiredRange.toFixed(2)} NM is needed.` });
    const closest = log.minRange.get(rec.objectId) ?? Infinity;
    rep.minRangeToObject = closest;
    rep.keptOutside = closest >= rec.range - 0.05;
    if (!rep.keptOutside) messages.push({ level: "error", text: `Own ship came inside your clearing range (closest ${closest.toFixed(2)} NM from the ${obj?.name ?? "object"}).` });
  }
  if (rep.grounded) messages.push({ level: "error", text: log.hazardStruck ? "Own ship ran onto the shoal." : "Own ship ran aground." });
  rep.passed = !!rec && !!rep.rangeOk && !!rep.keptOutside && !rep.grounded;
  if (rep.passed) messages.push({ level: "info", text: `Passed clear of the shoal with ${log.minHazardClearance.toFixed(2)} NM to spare.` });
  return rep;
}

/* ---------- blind pilotage ---------- */

export interface PilotageReport {
  messages: Message[];
  grounded: boolean;
  reachedEnd: boolean;
  maxXte: number;
  meanXte: number;
  durationMin: number;
  passed: boolean;
}

export function evaluatePilotage(session: RocSession, limits: RocLimits = session.limits): PilotageReport {
  const log = session.log;
  const messages: Message[] = [];
  const limit = limits.pilotageXteLimitNm;
  const rep: PilotageReport = {
    messages,
    grounded: log.grounded,
    reachedEnd: log.reachedEnd,
    maxXte: log.xteAbsMax,
    meanXte: log.meanXte,
    durationMin: (log.endTime - log.startTime) / 60,
    passed: false,
  };
  if (log.grounded) messages.push({ level: "error", text: "Own ship ran aground." });
  if (!log.reachedEnd) messages.push({ level: "warn", text: "The last waypoint was not reached." });
  if (log.xteAbsMax > limit) messages.push({ level: "warn", text: `Maximum cross-track error ${log.xteAbsMax.toFixed(2)} NM is over the ${limit.toFixed(2)} NM limit (a placeholder unless the institute has set its own).` });
  rep.passed = !log.grounded && log.reachedEnd && log.xteAbsMax <= limit;
  if (rep.passed) messages.push({ level: "info", text: "Channel passage completed within the cross-track limit." });
  return rep;
}

/* ---------- heavy traffic ---------- */

export interface TrafficTargetResult {
  id: number;
  name: string;
  initialCpa: number;
  initialTcpaMinutes: number | null;
  initialRisk: boolean;
  situation: SituationAnswer;
  minRange: number;
  safe: boolean;
}

export interface TrafficReport {
  perTarget: TrafficTargetResult[];
  firstAction: null | {
    timeMin: number;
    kind: "course" | "speed";
    changeDeg: number;
    changeKn: number;
    direction: "starboard" | "port" | "speed";
    criticalTarget: string | null;
    rangeToCritical: number | null;
    tcpaToCritical: number | null;
  };
  advisories: Message[];
  safeFraction: number;
  allSafe: boolean;
}

export function evaluateTraffic(session: RocSession, safePassingNm: number, limits: RocLimits = session.limits): TrafficReport {
  const log = session.log;
  const adv: Message[] = [];
  const perTarget: TrafficTargetResult[] = log.initial.map((e: TargetEncounter) => {
    const risk = !e.cpa.opening && e.cpa.cpa < safePassingNm;
    const min = log.minRange.get(e.id) ?? e.range;
    return {
      id: e.id,
      name: e.name,
      initialCpa: e.cpa.cpa,
      initialTcpaMinutes: e.cpa.tcpaMinutes,
      initialRisk: risk,
      situation: risk ? situationOf(e.hint) : "no-risk",
      minRange: min,
      safe: min >= safePassingNm,
    };
  });
  const dangerous = perTarget.filter((t) => t.initialRisk);

  const init = log.initialOrdered;
  const sig = log.actions.find((a) => (a.kind === "course" ? Math.abs(angleDiffDeg(a.to, init.course)) >= 5 : Math.abs(a.to - init.speed) >= 2));
  let first: TrafficReport["firstAction"] = null;
  if (sig) {
    const crit = sig.encounters
      .filter((e) => e.tcpaMinutes !== null && e.tcpaMinutes > 0 && e.cpa < safePassingNm)
      .sort((a, b) => a.tcpaMinutes! - b.tcpaMinutes!)[0];
    const changeDeg = sig.kind === "course" ? angleDiffDeg(sig.to, init.course) : 0;
    first = {
      timeMin: (sig.t - log.startTime) / 60,
      kind: sig.kind,
      changeDeg: Math.abs(changeDeg),
      changeKn: sig.kind === "speed" ? sig.to - init.speed : 0,
      direction: sig.kind === "speed" ? "speed" : changeDeg > 0 ? "starboard" : "port",
      criticalTarget: crit ? perTarget.find((p) => p.id === crit.id)!.name : null,
      rangeToCritical: crit ? crit.range : null,
      tcpaToCritical: crit ? crit.tcpaMinutes : null,
    };
  }

  if (dangerous.length > 0 && !first) {
    adv.push({ level: "error", text: `${dangerous.length} ship(s) were on a close-quarters course and you took no significant action.` });
  }
  if (first) {
    if (first.tcpaToCritical !== null && first.rangeToCritical !== null) {
      if (first.tcpaToCritical < limits.minActionTcpaMin && first.rangeToCritical < limits.minActionRangeNm) {
        adv.push({ level: "warn", text: `Late action: ${first.criticalTarget} was ${first.rangeToCritical.toFixed(1)} NM away, ${first.tcpaToCritical.toFixed(0)} min to CPA. COLREG Rule 8 asks for action in ample time.` });
      } else {
        adv.push({ level: "info", text: `Action taken in good time (${first.criticalTarget}: ${first.rangeToCritical.toFixed(1)} NM, ${first.tcpaToCritical.toFixed(0)} min to CPA).` });
      }
    }
    if (first.kind === "course" && first.changeDeg < limits.minAlterationDeg) {
      adv.push({ level: "warn", text: `The first alteration was only ${first.changeDeg.toFixed(0)}°. Rule 8 asks for action that is readily apparent to the other ship; a small alteration may not be noticed.` });
    }
    if (first.direction === "port") {
      const against = dangerous.filter((d) => d.situation === "head-on" || d.situation === "crossing-give-way");
      if (against.length > 0) adv.push({ level: "warn", text: `You altered to port. For ${against.map((a) => a.name).join(", ")} the Rules (14, 15) normally call for an alteration to starboard. Check your reasoning with your instructor.` });
    }
  }
  const closeOnes = perTarget.filter((t) => !t.safe);
  for (const t of closeOnes) adv.push({ level: "error", text: `${t.name} came within ${t.minRange.toFixed(2)} NM (limit ${safePassingNm.toFixed(1)} NM, placeholder).` });
  const safeFraction = perTarget.length ? perTarget.filter((t) => t.safe).length / perTarget.length : 1;
  return { perTarget, firstAction: first, advisories: adv, safeFraction, allSafe: closeOnes.length === 0 };
}

export { bearingOf, minutesToHours };
