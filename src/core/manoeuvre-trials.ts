/**
 * Standard manoeuvring trials run on the simulator's own-ship model (core/shipmodel.ts), measured the
 * way a manoeuvring booklet gives them (IMO MSC.137(76) and MSC/Circ.1053 definitions; booklet layout
 * IMO A.601(15)):
 *  - turning circle: advance and transfer at 90 deg change of heading, tactical diameter (transfer at
 *    180 deg), times to 90 and 180 deg, steady diameter (between 720 and 900 deg, when the turn has settled) and speed;
 *  - crash stop full ahead to full astern: track reach (distance along the path), head reach (along the
 *    first heading), lateral deviation and time, until the ship stops in the water;
 *  - zig-zag (e.g. 10/10, 20/20): first and second overshoot angles, initial turning distance;
 *  - telegraph table: the steady speed each telegraph setting gives;
 *  - coasting: engine stopped from full ahead, time and distance for the speed to fall.
 *
 * The trials run the existing model unchanged; the measuring functions work on any track and are tested
 * on paths whose answers are known by hand (tests/manoeuvre-trials.test.ts).
 *
 * Frame: x east, y north, metres, from the start position; headings degrees true, unwrapped (a
 * starboard turn keeps counting past 360). Units follow the ship model's interface and booklet custom:
 * metres, seconds, knots, degrees. Calm deep water, no wind. Training simulator, not for navigation.
 */
import { SHIP_TYPES, ShipMotion, ShipOrders, ShipType, TELEGRAPH, stepShip } from "./shipmodel";
import { ShipDataSheet, Sourced } from "./ship-data";

const KN = 0.514444; // m/s per knot
const RAD = Math.PI / 180;

/** Time step of the trials, seconds (the same as the simulator's own-ship tests). */
export const TRIAL_DT = 0.5;

/** One sample of a trial: time s, position m (x east, y north), heading deg (unwrapped), motion as in ShipMotion, rudder order deg. */
export interface TrackPoint {
  t: number;
  x: number;
  y: number;
  hdg: number;
  u: number;
  v: number;
  r: number;
  rudder: number;
  rudderOrder: number;
}

/** Steady motion at a speed ahead, engine already delivering it. */
export const steadyAt = (speedKn: number): ShipMotion => ({ u: speedKn, v: 0, r: 0, rudder: 0, engine: speedKn });

/**
 * Run the model from `start` on heading `heading0`, with orders from `control`, until `done` or `maxS`.
 * Same integration as the simulator: the heading is advanced by the new rate of turn, then the position
 * by the speed through the water on the new heading. The first point is the start (t = 0).
 */
export function simulateTrial(type: ShipType, start: ShipMotion, heading0: number, control: (p: TrackPoint) => ShipOrders, done: (p: TrackPoint) => boolean, maxS: number, dt = TRIAL_DT): TrackPoint[] {
  let m = { ...start };
  let p: TrackPoint = { t: 0, x: 0, y: 0, hdg: heading0, u: m.u, v: m.v, r: m.r, rudder: m.rudder, rudderOrder: m.rudder };
  const track: TrackPoint[] = [p];
  while (p.t < maxS - 1e-9) {
    const orders = control(p);
    m = stepShip(type, m, orders, null, dt);
    const hdg = p.hdg + m.r * dt;
    const h = hdg * RAD;
    const vx = (m.u * Math.sin(h) + m.v * Math.cos(h)) * KN;
    const vy = (m.u * Math.cos(h) - m.v * Math.sin(h)) * KN;
    p = { t: p.t + dt, x: p.x + vx * dt, y: p.y + vy * dt, hdg, u: m.u, v: m.v, r: m.r, rudder: m.rudder, rudderOrder: orders.rudder };
    track.push(p);
    if (done(p)) break;
  }
  return track;
}

// ---------------------------------------------------------------------------------------------
// Measuring a track (any track: the functions do not know about the ship model).
// ---------------------------------------------------------------------------------------------

/** A point of the track found by interpolation, with the distance run along the path to it. */
interface Crossing {
  t: number;
  x: number;
  y: number;
  hdg: number;
  u: number;
  v: number;
  dist: number;
}

/** Distance along the path at each sample. */
function pathDistances(track: TrackPoint[]): number[] {
  const d = [0];
  for (let i = 1; i < track.length; i++) d.push(d[i - 1]! + Math.hypot(track[i]!.x - track[i - 1]!.x, track[i]!.y - track[i - 1]!.y));
  return d;
}

/** First place where f rises to `target` (f of the first sample below it), linearly interpolated between samples. Null if never. */
function firstCrossing(track: TrackPoint[], f: (p: TrackPoint) => number, target: number, from = 0, dists = pathDistances(track)): (Crossing & { index: number }) | null {
  for (let i = Math.max(1, from); i < track.length; i++) {
    const a = track[i - 1]!;
    const b = track[i]!;
    const fa = f(a);
    const fb = f(b);
    if (fa < target && fb >= target) {
      const k = (target - fa) / (fb - fa);
      const lerp = (p: number, q: number): number => p + (q - p) * k;
      return { index: i, t: lerp(a.t, b.t), x: lerp(a.x, b.x), y: lerp(a.y, b.y), hdg: lerp(a.hdg, b.hdg), u: lerp(a.u, b.u), v: lerp(a.v, b.v), dist: lerp(dists[i - 1]!, dists[i]!) };
    }
  }
  return null;
}

/** Position relative to the start, in the start's own axes: along the first heading, and across it (positive to starboard). */
function relToStart(track: TrackPoint[], x: number, y: number): { along: number; across: number } {
  const s = track[0]!;
  const h = s.hdg * RAD;
  const dx = x - s.x;
  const dy = y - s.y;
  return { along: dx * Math.sin(h) + dy * Math.cos(h), across: dx * Math.cos(h) - dy * Math.sin(h) };
}

export interface TurningResult {
  side: "starboard" | "port";
  approachSpeedKn: number;
  rudderDeg: number;
  /** Along the first heading at 90 deg change of heading, m. */
  advanceM: number | null;
  /** Towards the turn at 90 deg change of heading, m. */
  transferM: number | null;
  /** Towards the turn at 180 deg change of heading, m. */
  tacticalDiameterM: number | null;
  /** Greatest distance along the first heading, m. */
  maxAdvanceM: number;
  /** Distance between the positions at 720 and 900 deg change of heading (diametrically opposite on a steady circle; by then the turn has settled), m. */
  steadyDiameterM: number | null;
  /** Speed through the water at the end of the track, kn. */
  steadySpeedKn: number;
  timeTo90S: number | null;
  timeTo180S: number | null;
  timeTo360S: number | null;
}

/** Measure a turning circle from a track starting at the moment the rudder is put over. `side` +1 starboard, -1 port. */
export function measureTurning(track: TrackPoint[], side: 1 | -1, approachSpeedKn: number, rudderDeg: number): TurningResult {
  const h0 = track[0]!.hdg;
  const dists = pathDistances(track);
  const change = (p: TrackPoint): number => side * (p.hdg - h0);
  const at = (deg: number): Crossing | null => firstCrossing(track, change, deg, 0, dists);
  const c90 = at(90);
  const c180 = at(180);
  const c360 = at(360);
  const c720 = at(720);
  const c900 = at(900);
  const rel = (c: Crossing | null): { along: number; across: number } | null => (c ? relToStart(track, c.x, c.y) : null);
  const r90 = rel(c90);
  const r180 = rel(c180);
  let maxAdvance = 0;
  for (const p of track) {
    if (c180 && p.t > c180.t) break;
    maxAdvance = Math.max(maxAdvance, relToStart(track, p.x, p.y).along);
  }
  const end = track[track.length - 1]!;
  return {
    side: side === 1 ? "starboard" : "port",
    approachSpeedKn,
    rudderDeg,
    advanceM: r90 ? r90.along : null,
    transferM: r90 ? side * r90.across : null,
    tacticalDiameterM: r180 ? side * r180.across : null,
    maxAdvanceM: maxAdvance,
    steadyDiameterM: c720 && c900 ? Math.hypot(c900.x - c720.x, c900.y - c720.y) : null,
    steadySpeedKn: Math.hypot(end.u, end.v),
    timeTo90S: c90 ? c90.t - track[0]!.t : null,
    timeTo180S: c180 ? c180.t - track[0]!.t : null,
    timeTo360S: c360 ? c360.t - track[0]!.t : null,
  };
}

export interface StopResult {
  approachSpeedKn: number;
  /** Distance run along the path until the speed through the water is zero, m. */
  trackReachM: number | null;
  /** Along the first heading at that moment, m. */
  headReachM: number | null;
  /** Across the first heading at that moment, positive to starboard, m. */
  lateralDeviationM: number | null;
  timeS: number | null;
  /** Heading change at that moment, deg. */
  headingChangeDeg: number | null;
}

/** Measure a stop: the first moment the speed ahead through the water falls to zero. */
export function measureStop(track: TrackPoint[], approachSpeedKn: number): StopResult {
  const c = firstCrossing(track, (p) => -p.u, 0);
  if (!c) return { approachSpeedKn, trackReachM: null, headReachM: null, lateralDeviationM: null, timeS: null, headingChangeDeg: null };
  const r = relToStart(track, c.x, c.y);
  return { approachSpeedKn, trackReachM: c.dist, headReachM: r.along, lateralDeviationM: r.across, timeS: c.t - track[0]!.t, headingChangeDeg: c.hdg - track[0]!.hdg };
}

export interface ZigZagResult {
  rudderDeg: number;
  headingChangeDeg: number;
  approachSpeedKn: number;
  /** Overshoot angles after the first, second, ... rudder reversals, deg. */
  overshootsDeg: number[];
  firstOvershootDeg: number | null;
  secondOvershootDeg: number | null;
  /** Distance run and time until the first heading check is reached (initial turning). */
  initialTurningM: number | null;
  timeToFirstCheckS: number | null;
}

/**
 * Measure a zig-zag from the heading record. `checkDeg`: the heading change at which the rudder is
 * reversed; `firstSide` +1 when the first rudder is to starboard. The k-th overshoot is how far the heading
 * goes past the check heading between the k-th and (k+1)-th checks; it is only counted once the
 * (k+1)-th check is reached, so that the peak is known to be passed.
 */
export function measureZigZag(track: TrackPoint[], checkDeg: number, rudderDeg: number, approachSpeedKn: number, firstSide: 1 | -1 = 1): ZigZagResult {
  const h0 = track[0]!.hdg;
  const dists = pathDistances(track);
  const checks: (Crossing & { index: number })[] = [];
  let side = firstSide;
  let from = 0;
  for (;;) {
    const s = side;
    const c = firstCrossing(track, (p) => s * (p.hdg - h0), checkDeg, from, dists);
    if (!c) break;
    checks.push(c);
    from = c.index;
    side = -side as 1 | -1;
  }
  const overshoots: number[] = [];
  for (let k = 0; k + 1 < checks.length; k++) {
    const s = k % 2 === 0 ? firstSide : -firstSide;
    let peak = checkDeg;
    for (let i = checks[k]!.index; i < checks[k + 1]!.index; i++) peak = Math.max(peak, s * (track[i]!.hdg - h0));
    overshoots.push(peak - checkDeg);
  }
  const first = checks[0] ?? null;
  return {
    rudderDeg,
    headingChangeDeg: checkDeg,
    approachSpeedKn,
    overshootsDeg: overshoots,
    firstOvershootDeg: overshoots[0] ?? null,
    secondOvershootDeg: overshoots[1] ?? null,
    initialTurningM: first ? first.dist : null,
    timeToFirstCheckS: first ? first.t - track[0]!.t : null,
  };
}

export interface CoastingPoint {
  toSpeedKn: number;
  timeS: number | null;
  distanceM: number | null;
}

/** Measure a run-on: for each speed, the time and distance along the path until the speed through the water first falls to it. */
export function measureCoasting(track: TrackPoint[], speedsKn: number[]): CoastingPoint[] {
  const dists = pathDistances(track);
  return speedsKn.map((s) => {
    const c = firstCrossing(track, (p) => -p.u, -s, 0, dists);
    return { toSpeedKn: s, timeS: c ? c.t - track[0]!.t : null, distanceM: c ? c.dist : null };
  });
}

// ---------------------------------------------------------------------------------------------
// The trials on a ship type.
// ---------------------------------------------------------------------------------------------

/** Full astern as a fraction of full sea speed: the telegraph's FULL ASTERN step (core/shipmodel.ts). */
export const FULL_ASTERN_FRACTION = -(TELEGRAPH.find((s) => s.key === "FA")?.fraction ?? -0.45);

/** Longest a trial may run, seconds (a safety stop; every trial of the present types ends well before). */
const MAX_TRIAL_S = 6 * 3600;

export interface TurningOptions {
  /** Approach speed, kn (default: full sea speed). The engine order stays at this speed through the turn. */
  speedKn?: number;
  /** Rudder angle, deg (default: the ship type's maximum). */
  rudderDeg?: number;
  /** Heading change to run to, deg (default 900, for the steady diameter). */
  toDeg?: number;
}

/** Turning circle trial: steady at the approach speed, rudder ordered hard over at t = 0, engine unchanged. */
export function turningTrial(type: ShipType, side: 1 | -1, opts: TurningOptions = {}): { result: TurningResult; track: TrackPoint[] } {
  const speed = opts.speedKn ?? type.maxSpeedKn;
  const rudder = Math.min(opts.rudderDeg ?? type.maxRudderDeg, type.maxRudderDeg);
  const toDeg = opts.toDeg ?? 900;
  const track = simulateTrial(type, steadyAt(speed), 0, () => ({ rudder: side * rudder, speed }), (p) => side * p.hdg >= toDeg, MAX_TRIAL_S);
  return { result: measureTurning(track, side, speed, rudder), track };
}

/** Crash stop: steady at the approach speed (default full ahead), FULL ASTERN ordered at t = 0, rudder amidships. */
export function crashStopTrial(type: ShipType, opts: { speedKn?: number } = {}): { result: StopResult; track: TrackPoint[] } {
  const speed = opts.speedKn ?? type.maxSpeedKn;
  const astern = -FULL_ASTERN_FRACTION * type.maxSpeedKn;
  const track = simulateTrial(type, steadyAt(speed), 0, () => ({ rudder: 0, speed: astern }), (p) => p.u <= 0, MAX_TRIAL_S);
  return { result: measureStop(track, speed), track };
}

/** Zig-zag trial (e.g. 10/10, 20/20), first rudder to starboard, engine unchanged; runs to the fourth check. */
export function zigZagTrial(type: ShipType, rudderDeg: number, checkDeg: number, opts: { speedKn?: number } = {}): { result: ZigZagResult; track: TrackPoint[] } {
  const speed = opts.speedKn ?? type.maxSpeedKn;
  let side = 1;
  let checks = 0;
  const control = (p: TrackPoint): ShipOrders => {
    if (side * p.hdg >= checkDeg) {
      side = -side;
      checks++;
    }
    return { rudder: side * rudderDeg, speed };
  };
  const track = simulateTrial(type, steadyAt(speed), 0, control, () => checks >= 4, MAX_TRIAL_S);
  return { result: measureZigZag(track, checkDeg, rudderDeg, speed, 1), track };
}

export interface TelegraphResult {
  key: string;
  label: string;
  /** Engine order as a speed, kn (telegraph fraction x full sea speed). */
  orderedKn: number;
  /** Speed through the water reached from rest, kn. */
  steadyKn: number;
  /** Seconds from rest to 90% of the steady speed (null for STOP). */
  timeTo90PercentS: number | null;
  /** True if the speed had settled (changing less than 0.01 kn in 10 minutes) when the trial ended. */
  settled: boolean;
}

/** Telegraph table: each setting ordered from rest, run until the speed is steady. */
export function telegraphTrial(type: ShipType): TelegraphResult[] {
  return TELEGRAPH.map((s) => {
    const ordered = s.fraction * type.maxSpeedKn;
    const history: number[] = [];
    const per10min = Math.round(600 / TRIAL_DT);
    const track = simulateTrial(type, steadyAt(0), 0, () => ({ rudder: 0, speed: ordered }), (p) => {
      history.push(p.u);
      const n = history.length;
      return n > per10min && Math.abs(history[n - 1]! - history[n - 1 - per10min]!) < 0.01;
    }, MAX_TRIAL_S);
    const end = track[track.length - 1]!;
    const settled = history.length > per10min && Math.abs(history[history.length - 1]! - history[history.length - 1 - per10min]!) < 0.01;
    let t90: number | null = null;
    if (ordered !== 0) {
      const c = firstCrossing(track, (p) => Math.sign(ordered) * p.u, 0.9 * Math.abs(end.u));
      t90 = c ? c.t : null;
    }
    return { key: s.key, label: s.label, orderedKn: ordered, steadyKn: end.u, timeTo90PercentS: t90, settled: settled || ordered === 0 };
  });
}

/** Coasting: steady at full ahead (or the given speed), engine STOP at t = 0; to half, a quarter of the approach speed and 2 kn. */
export function coastingTrial(type: ShipType, opts: { speedKn?: number; toSpeedsKn?: number[] } = {}): { approachSpeedKn: number; points: CoastingPoint[]; track: TrackPoint[] } {
  const speed = opts.speedKn ?? type.maxSpeedKn;
  const to = opts.toSpeedsKn ?? [speed / 2, speed / 4, 2];
  const lowest = Math.min(...to);
  const track = simulateTrial(type, steadyAt(speed), 0, () => ({ rudder: 0, speed: 0 }), (p) => p.u <= lowest, MAX_TRIAL_S);
  return { approachSpeedKn: speed, points: measureCoasting(track, to), track };
}

export interface ManoeuvringReport {
  shipId: string;
  shipName: string;
  lengthM: number;
  fullSpeedKn: number;
  turningStarboard: TurningResult;
  turningPort: TurningResult;
  /** Turning circle to starboard at HALF ahead, as a wheelhouse poster shows a second speed. */
  turningHalfStarboard: TurningResult;
  crashStop: StopResult;
  zigZag10: ZigZagResult;
  zigZag20: ZigZagResult;
  telegraph: TelegraphResult[];
  coasting: { approachSpeedKn: number; points: CoastingPoint[] };
  /** Tracks for drawings (every 10th sample). */
  tracks: { turningStarboard: TrackPoint[]; turningPort: TrackPoint[]; turningHalfStarboard: TrackPoint[]; crashStop: TrackPoint[] };
}

const thin = (t: TrackPoint[], n = 10): TrackPoint[] => t.filter((_p, i) => i % n === 0 || i === t.length - 1);

/** All the standard trials on one ship type, at full sea speed and maximum rudder unless stated. */
export function runAllTrials(type: ShipType): ManoeuvringReport {
  const stbd = turningTrial(type, 1);
  const port = turningTrial(type, -1);
  const halfFraction = TELEGRAPH.find((s) => s.key === "HF")?.fraction ?? 0.6;
  const half = turningTrial(type, 1, { speedKn: halfFraction * type.maxSpeedKn });
  const stop = crashStopTrial(type);
  const coast = coastingTrial(type);
  return {
    shipId: type.id,
    shipName: type.name,
    lengthM: type.lengthM,
    fullSpeedKn: type.maxSpeedKn,
    turningStarboard: stbd.result,
    turningPort: port.result,
    turningHalfStarboard: half.result,
    crashStop: stop.result,
    zigZag10: zigZagTrial(type, 10, 10).result,
    zigZag20: zigZagTrial(type, 20, 20).result,
    telegraph: telegraphTrial(type),
    coasting: { approachSpeedKn: coast.approachSpeedKn, points: coast.points },
    tracks: { turningStarboard: thin(stbd.track), turningPort: thin(port.track), turningHalfStarboard: thin(half.track), crashStop: thin(stop.track) },
  };
}

// ---------------------------------------------------------------------------------------------
// Verification: a ship's booklet figures against the model.
// ---------------------------------------------------------------------------------------------

/**
 * Tolerance for judging a model figure against a booklet figure, percent. PLACEHOLDER: null, meaning
 * no tolerance has been set, so no figure is judged; the comparison only reports the differences.
 * DNV-ST-0033 asks the models to be verified but this simulator has no agreed accuracy limit:
 * the academy (or the class surveyor) must supply one. Do not invent one here.
 */
export const VERIFICATION_TOLERANCE_PERCENT: number | null = null;

export interface ComparisonRow {
  item: string;
  unit: string;
  /** The booklet's figure (null when the booklet gives a range). */
  booklet: number | null;
  bookletRange?: [number, number];
  bookletSource: string;
  model: number | null;
  /** Model minus booklet (for a range: distance outside it, 0 inside). */
  difference: number | null;
  differencePercent: number | null;
  /** True when the booklet figure is a trial, measurement or model test, i.e. can verify the model. */
  verifies: boolean;
  verdict: "within tolerance" | "outside tolerance" | "not judged";
  note?: string;
}

export interface ComparisonReport {
  sheetName: string;
  modelId: string;
  tolerancePercent: number | null;
  rows: ComparisonRow[];
  /** Rows whose booklet figure can verify the model. */
  verifyingRows: number;
  warnings: string[];
}

const VERIFYING: ReadonlySet<string> = new Set(["trial", "measured", "model test"]);

function compareRow(item: string, unit: string, b: Sourced<number> | undefined, model: number | null, tol: number | null, note?: string): ComparisonRow | null {
  if (!b || (b.value === null && !b.range)) return null;
  let diff: number | null = null;
  let pct: number | null = null;
  if (model !== null) {
    if (b.range) {
      const [lo, hi] = b.range;
      diff = model < lo ? model - lo : model > hi ? model - hi : 0;
      const ref = model < lo ? lo : hi;
      pct = ref !== 0 ? (100 * diff) / Math.abs(ref) : null;
    } else if (b.value !== null) {
      diff = model - b.value;
      pct = b.value !== 0 ? (100 * diff) / Math.abs(b.value) : null;
    }
  }
  const verdict: ComparisonRow["verdict"] = tol === null || pct === null ? "not judged" : Math.abs(pct) <= tol ? "within tolerance" : "outside tolerance";
  const row: ComparisonRow = { item, unit, booklet: b.value, bookletSource: b.source, model, difference: diff, differencePercent: pct, verifies: VERIFYING.has(b.source), verdict };
  if (b.range) row.bookletRange = b.range;
  if (note) row.note = note;
  return row;
}

/** Telegraph setting as a key, whatever the wording: "Half astern", "HALF AST", "Dead slow ahead", "D.SLOW", "Navigation full" ... */
export function telegraphKey(label: string): string {
  const s = label.toUpperCase();
  const astern = /AST/.test(s);
  const level = /SEA|NAV/.test(s) ? "SEAFULL" : /DEAD\s*SLOW|D\.\s*SLOW|\bDS\b/.test(s) ? "DSLOW" : /FULL/.test(s) ? "FULL" : /HALF/.test(s) ? "HALF" : /SLOW/.test(s) ? "SLOW" : /STOP/.test(s) ? "STOP" : s;
  return astern ? `${level} ASTERN` : level;
}

/**
 * Compare a ship's booklet figures (a data sheet, values sourced "trial" for a real booklet) with the
 * model's simulated trials. Each trial is run at the booklet's approach speed and rudder angle when it
 * gives them, otherwise at the model's full speed and maximum rudder. Differences are reported; a verdict
 * is given only if a tolerance is supplied (see VERIFICATION_TOLERANCE_PERCENT).
 */
export function compareWithBooklet(sheet: ShipDataSheet, type: ShipType, tolerancePercent: number | null = VERIFICATION_TOLERANCE_PERCENT): ComparisonReport {
  const rows: ComparisonRow[] = [];
  const warnings: string[] = [];
  const add = (r: ComparisonRow | null): void => {
    if (r) rows.push(r);
  };
  const tol = tolerancePercent;
  const g = sheet.general;
  if (g?.lbpM?.value != null && Math.abs(g.lbpM.value - type.lengthM) > 0.01 * type.lengthM) warnings.push(`The booklet's length between perpendiculars (${g.lbpM.value} m) differs from the model's (${type.lengthM} m) by more than 1%: the model may not be this ship.`);
  add(compareRow("Length between perpendiculars", "m", g?.lbpM, type.lengthM, tol));

  // Speed data (A.3)
  const sp = sheet.speed;
  const tele = telegraphTrial(type);
  add(compareRow("Full speed ahead", "kn", sp?.fullAheadKn, type.maxSpeedKn, tol));
  const fa = tele.find((r) => r.key === "FA");
  add(compareRow("Full speed astern", "kn", sp?.fullAsternKn ? { ...sp.fullAsternKn, value: sp.fullAsternKn.value === null ? null : Math.abs(sp.fullAsternKn.value) } : undefined, fa ? Math.abs(fa.steadyKn) : null, tol));
  if (sp?.telegraph?.value) {
    for (const row of sp.telegraph.value) {
      const m = tele.find((r) => telegraphKey(r.label) === telegraphKey(row.label));
      if (!m) {
        warnings.push(`Telegraph setting "${row.label}" has no match in the simulator's telegraph.`);
        continue;
      }
      add(compareRow(`Telegraph ${row.label}`, "kn", { value: row.speedKn, source: sp.telegraph.source }, m.steadyKn, tol));
    }
  }
  const fullTurn = (sp?.tacticalDiameterM || sp?.crashStopDistanceM) ? turningTrial(type, 1, { toDeg: 180 }).result : null;
  add(compareRow("Tactical diameter, full speed, max rudder", "m", sp?.tacticalDiameterM, fullTurn?.tacticalDiameterM ?? null, tol));
  if (sp?.crashStopDistanceM) add(compareRow("Crash stop distance (track reach)", "m", sp.crashStopDistanceM, crashStopTrial(type).result.trackReachM, tol));

  // Rudder (A.6)
  const rd = sheet.rudder;
  add(compareRow("Max rudder angle", "deg", rd?.maxAngleDeg, type.maxRudderDeg, tol));
  add(compareRow("Rudder rate (one unit)", "deg/s", rd?.rateDegPerS, type.rudderRateDegPerSec, tol));
  add(compareRow("Hard over to hard over (one unit)", "s", rd?.hardOverS, (2 * type.maxRudderDeg) / type.rudderRateDegPerSec, tol));

  // Manoeuvring figures (booklet)
  const mn = sheet.manoeuvring;
  for (const tf of mn?.turning ?? []) {
    const side: 1 | -1 = tf.side === "port" ? -1 : 1;
    const speed = tf.approachSpeedKn?.value ?? type.maxSpeedKn;
    const rudder = tf.rudderDeg?.value ?? type.maxRudderDeg;
    if (rudder > type.maxRudderDeg) warnings.push(`Turning circle at ${rudder} deg rudder: the model's maximum is ${type.maxRudderDeg} deg.`);
    const r = turningTrial(type, side, { speedKn: speed, rudderDeg: rudder }).result;
    const label = `Turning ${tf.side === "unspecified" ? "(side not given; starboard run)" : tf.side}, ${speed} kn, ${rudder} deg`;
    add(compareRow(`${label}: advance`, "m", tf.advanceM, r.advanceM, tol));
    add(compareRow(`${label}: transfer`, "m", tf.transferM, r.transferM, tol));
    add(compareRow(`${label}: tactical diameter`, "m", tf.tacticalDiameterM, r.tacticalDiameterM, tol));
    add(compareRow(`${label}: steady diameter`, "m", tf.steadyDiameterM, r.steadyDiameterM, tol));
    add(compareRow(`${label}: steady speed`, "kn", tf.steadySpeedKn, r.steadySpeedKn, tol));
    add(compareRow(`${label}: time to 90 deg`, "s", tf.timeTo90S, r.timeTo90S, tol));
    add(compareRow(`${label}: time to 180 deg`, "s", tf.timeTo180S, r.timeTo180S, tol));
    if (!tf.approachSpeedKn?.value) warnings.push(`${label}: the booklet gives no approach speed; the model was run at its full speed.`);
  }
  if (mn?.crashStop) {
    const cs = mn.crashStop;
    const speed = cs.approachSpeedKn?.value ?? type.maxSpeedKn;
    const r = crashStopTrial(type, { speedKn: speed }).result;
    add(compareRow(`Crash stop from ${speed} kn: track reach`, "m", cs.trackReachM, r.trackReachM, tol));
    add(compareRow(`Crash stop from ${speed} kn: head reach`, "m", cs.headReachM, r.headReachM, tol));
    add(compareRow(`Crash stop from ${speed} kn: lateral deviation`, "m", cs.lateralDeviationM, r.lateralDeviationM, tol, "The model is symmetric (no propeller side force), so it does not swing in a crash stop."));
    add(compareRow(`Crash stop from ${speed} kn: time`, "s", cs.timeS, r.timeS, tol));
  }
  for (const z of mn?.zigZag ?? []) {
    const speed = z.approachSpeedKn?.value ?? type.maxSpeedKn;
    const r = zigZagTrial(type, z.rudderDeg, z.headingChangeDeg, { speedKn: speed }).result;
    const label = `Zig-zag ${z.rudderDeg}/${z.headingChangeDeg}, ${speed} kn`;
    add(compareRow(`${label}: first overshoot`, "deg", z.firstOvershootDeg, r.firstOvershootDeg, tol));
    add(compareRow(`${label}: second overshoot`, "deg", z.secondOvershootDeg, r.secondOvershootDeg, tol));
    add(compareRow(`${label}: initial turning distance`, "m", z.initialTurningM, r.initialTurningM, tol));
  }
  if (mn?.coasting?.points?.length) {
    const speed = mn.coasting.approachSpeedKn?.value ?? type.maxSpeedKn;
    const pts = coastingTrial(type, { speedKn: speed, toSpeedsKn: mn.coasting.points.map((p) => p.toSpeedKn) }).points;
    mn.coasting.points.forEach((p, i) => {
      add(compareRow(`Engine stopped from ${speed} kn: time to ${p.toSpeedKn} kn`, "s", p.timeS, pts[i]?.timeS ?? null, tol));
      add(compareRow(`Engine stopped from ${speed} kn: distance to ${p.toSpeedKn} kn`, "m", p.distanceM, pts[i]?.distanceM ?? null, tol));
    });
  }
  const verifyingRows = rows.filter((r) => r.verifies && r.model !== null).length;
  if (verifyingRows === 0) warnings.push("No figure from a sea trial, measurement or model test: this comparison cannot verify the model.");
  if (tol === null) warnings.push("No tolerance has been set (VERIFICATION_TOLERANCE_PERCENT is a placeholder): differences are reported but not judged.");
  return { sheetName: sheet.name, modelId: type.id, tolerancePercent: tol, rows, verifyingRows, warnings };
}

/** The simulator ship type a data sheet names (modelId), or null. */
export function modelForSheet(sheet: ShipDataSheet): ShipType | null {
  return SHIP_TYPES.find((t) => t.id === sheet.modelId) ?? null;
}
