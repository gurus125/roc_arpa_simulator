/**
 * Ship data sheet: the particulars of an own-ship hydrodynamic model as DNV-ST-0033 (April 2025),
 * Appendix A asks them to be documented (A.2 general data, A.3 speed data, A.4 engine, A.5 propeller,
 * A.6 rudder, A.7 autopilot), plus the manoeuvring figures of a manoeuvring booklet (A.12.3) so that
 * a real ship's booklet can be compared with the model (see compareWithBooklet in manoeuvre-trials.ts).
 *
 * Every value carries its source. Only `type` and `name` are required: a field left out is a field
 * nobody has supplied, and is listed by `missingFields`.
 *
 * Units follow the ship model's interface (core/shipmodel.ts) and the custom of manoeuvring booklets:
 * metres, tonnes, knots, seconds, degrees.
 *
 * The data sheets of the simulator's ship types (SHIP_DATA_SHEETS) hold ONLY what core/shipmodel.ts
 * already holds. They are not any real ship's data. Training simulator, not for navigation.
 */
import { HARD_OVER_SECONDS, PUBLISHED, SHIP_TYPES, ShipType, TELEGRAPH, autopilotRudder } from "./shipmodel";

/**
 * Where a figure comes from.
 *  - measured: measured on the ship (e.g. surveyed dimensions, inclining test);
 *  - trial: full-scale sea trial of the ship;
 *  - model test: tank or free-running model test;
 *  - published: a published source (paper, class guide), named in `note`;
 *  - estimate: chosen by the simulator's authors to be typical; not from any ship;
 *  - placeholder: a value put in to make the model run, waiting to be replaced.
 */
export type DataSource = "measured" | "trial" | "model test" | "published" | "estimate" | "placeholder";
export const DATA_SOURCES: readonly DataSource[] = ["measured", "trial", "model test", "published", "estimate", "placeholder"];

/** A value with its source. `value` null: a blank (e.g. in the template). `range`: the source gives a range, not one figure. */
export interface Sourced<T> {
  value: T | null;
  source: DataSource;
  /** Where exactly it comes from, or how it was worked out. */
  note?: string;
  /** Lowest and highest value, when the source gives a range. */
  range?: [number, number];
}

/** One line of the telegraph table (A.3): the speed a telegraph setting gives in the end. */
export interface TelegraphRow {
  label: string;
  /** Null: blank (template). */
  speedKn: number | null;
  engineRpm?: number;
  propellerRpm?: number;
  pitchPercent?: number;
}

/** A.2 general data. Lengths in metres, masses in tonnes, positions in metres (forward of amidships positive). */
export interface GeneralData {
  loadingCondition?: Sourced<string>;
  callSign?: Sourced<string>;
  yearBuilt?: Sourced<number>;
  displacementT?: Sourced<number>;
  deadweightT?: Sourced<number>;
  loaM?: Sourced<number>;
  lwlM?: Sourced<number>;
  lbpM?: Sourced<number>;
  breadthM?: Sourced<number>;
  draughtFwdM?: Sourced<number>;
  draughtAftM?: Sourced<number>;
  /** Mean draught, when only one draught is known. */
  draughtMeanM?: Sourced<number>;
  blockCoefficient?: Sourced<number>;
  waterplaneCoefficient?: Sourced<number>;
  lcfFwdOfMidshipsM?: Sourced<number>;
  lcgFwdOfMidshipsM?: Sourced<number>;
  kgM?: Sourced<number>;
  gmTransverseM?: Sourced<number>;
  gmLongitudinalM?: Sourced<number>;
  radarAntennaFwdOfMidshipsM?: Sourced<number>;
  radarAntennaAboveWaterlineM?: Sourced<number>;
  /** Over-water area of the centre plane section (lateral windage), m². */
  windageLateralM2?: Sourced<number>;
  /** Over-water area of the amidships section (frontal windage), m². */
  windageFrontalM2?: Sourced<number>;
  /** Heel (roll) period, even-starboard-even-port-even, s. */
  rollPeriodS?: Sourced<number>;
  pitchPeriodS?: Sourced<number>;
}

/** A.3 speed data. */
export interface SpeedData {
  fullAheadKn?: Sourced<number>;
  fullAsternKn?: Sourced<number>;
  telegraph?: Sourced<TelegraphRow[]>;
  /** Tactical diameter at maximum rudder in sea mode, m. */
  tacticalDiameterM?: Sourced<number>;
  /** Crash stop (full ahead to full astern) distance along the track, m. */
  crashStopDistanceM?: Sourced<number>;
}

/** A.4 engine data. */
export interface EngineData {
  numberOfEngines?: Sourced<number>;
  engineType?: Sourced<string>;
  reversible?: Sourced<boolean>;
  powerEachKw?: Sourced<number>;
  asternTurbinePowerKw?: Sourced<number>;
  fullSeaRpmAhead?: Sourced<number>;
  lowLimitRpmAhead?: Sourced<number>;
  fullRpmAstern?: Sourced<number>;
  lowLimitRpmAstern?: Sourced<number>;
  /** Not an Appendix A field: how long the simulated engine takes from stop to full, s. */
  stopToFullS?: Sourced<number>;
  /** Not an Appendix A field: astern thrust as a fraction of ahead thrust. */
  asternThrustFraction?: Sourced<number>;
}

/** A.5 propeller data. */
export interface PropellerData {
  numberOfPropellers?: Sourced<number>;
  propellerType?: Sourced<string>;
  controllablePitch?: Sourced<boolean>;
  inNozzle?: Sourced<boolean>;
  diameterM?: Sourced<number>;
  bladeAreaRatio?: Sourced<number>;
  numberOfBlades?: Sourced<number>;
  fullSeaRpm?: Sourced<number>;
  rotation?: Sourced<"right" | "left" | "inwards" | "outwards">;
  pitchM?: Sourced<number>;
  cppAheadToAsternS?: Sourced<number>;
  propToEngineRatioAhead?: Sourced<number>;
  propToEngineRatioAstern?: Sourced<number>;
  distanceFromAmidshipsM?: Sourced<number>;
  distanceBetweenPropellersM?: Sourced<number>;
  nozzleFactor?: Sourced<number>;
}

/** A.6 rudder data. */
export interface RudderData {
  numberOfRudders?: Sourced<number>;
  rudderType?: Sourced<string>;
  areaM2?: Sourced<number>;
  areaInSlipstreamM2?: Sourced<number>;
  heightM?: Sourced<number>;
  maxAngleDeg?: Sourced<number>;
  /** Time from full starboard to full port, one steering gear power unit, s. */
  hardOverS?: Sourced<number>;
  /** Same, two power units, s. */
  hardOverTwoUnitsS?: Sourced<number>;
  /** Rudder rate, deg/s (one unit). */
  rateDegPerS?: Sourced<number>;
  maxAccelerationDegPerS2?: Sourced<number>;
}

/** A.7 autopilot (steering) data. */
export interface AutopilotData {
  rudderGain?: Sourced<number>;
  counterRudderTimeS?: Sourced<number>;
  counterRudderGain?: Sourced<number>;
  helmTimeS?: Sourced<number>;
  courseRampRateDegPerMin?: Sourced<number>;
  maxRudderDeg?: Sourced<number>;
}

/** A turning circle as a booklet gives it. Distances in metres, times in seconds. */
export interface TurningFigures {
  side: "starboard" | "port" | "unspecified";
  approachSpeedKn?: Sourced<number>;
  rudderDeg?: Sourced<number>;
  advanceM?: Sourced<number>;
  transferM?: Sourced<number>;
  tacticalDiameterM?: Sourced<number>;
  steadyDiameterM?: Sourced<number>;
  steadySpeedKn?: Sourced<number>;
  timeTo90S?: Sourced<number>;
  timeTo180S?: Sourced<number>;
}

/** Crash stop (full ahead to full astern) as a booklet gives it. */
export interface CrashStopFigures {
  approachSpeedKn?: Sourced<number>;
  trackReachM?: Sourced<number>;
  headReachM?: Sourced<number>;
  lateralDeviationM?: Sourced<number>;
  timeS?: Sourced<number>;
}

/** Zig-zag test (e.g. 10/10): overshoot angles after the first and second rudder reversals. */
export interface ZigZagFigures {
  rudderDeg: number;
  headingChangeDeg: number;
  approachSpeedKn?: Sourced<number>;
  firstOvershootDeg?: Sourced<number>;
  secondOvershootDeg?: Sourced<number>;
  /** Distance run until the heading has changed by `headingChangeDeg` (initial turning), m. */
  initialTurningM?: Sourced<number>;
}

/** Engine stopped from full ahead: time and distance for the speed to fall to a given speed. */
export interface CoastingFigures {
  approachSpeedKn?: Sourced<number>;
  points?: { toSpeedKn: number; timeS?: Sourced<number>; distanceM?: Sourced<number> }[];
}

/** Manoeuvring figures of a manoeuvring booklet / wheelhouse poster (A.12.3, A.12.4). */
export interface ManoeuvringData {
  turning?: TurningFigures[];
  crashStop?: CrashStopFigures;
  zigZag?: ZigZagFigures[];
  coasting?: CoastingFigures;
}

export interface ShipDataSheet {
  /** Vessel type (A.2), e.g. "Container ship". Required. */
  type: string;
  /** Name of the ship or of the model. Required. */
  name: string;
  /** Id of the simulator ship type (core/shipmodel.ts) this sheet describes or is compared with. */
  modelId?: string;
  /** Where the sheet as a whole comes from (e.g. "Manoeuvring booklet of MV ..., 2019"). */
  documentSource?: string;
  general?: GeneralData;
  speed?: SpeedData;
  engine?: EngineData;
  propeller?: PropellerData;
  rudder?: RudderData;
  autopilot?: AutopilotData;
  manoeuvring?: ManoeuvringData;
}

/** Appendix A fields of the sheet, by section, with labels. Used for the missing-fields list and the booklet. */
export const APPENDIX_A_FIELDS: { section: "general" | "speed" | "engine" | "propeller" | "rudder" | "autopilot"; clause: string; fields: [string, string][] }[] = [
  {
    section: "general", clause: "A.2", fields: [
      ["loadingCondition", "Loading condition"], ["callSign", "Call sign"], ["yearBuilt", "Year built"], ["displacementT", "Displacement, t"], ["deadweightT", "Deadweight, t"],
      ["loaM", "Length overall, m"], ["lwlM", "Length on waterline, m"], ["lbpM", "Length between perpendiculars, m"], ["breadthM", "Breadth moulded, m"],
      ["draughtFwdM", "Draught forward, m"], ["draughtAftM", "Draught aft, m"], ["waterplaneCoefficient", "Water plane coefficient"],
      ["lcfFwdOfMidshipsM", "Centre of flotation fwd of amidships, m"], ["lcgFwdOfMidshipsM", "Centre of gravity fwd of amidships, m"], ["kgM", "Centre of gravity above base, m"],
      ["gmTransverseM", "Transverse metacentric height, m"], ["gmLongitudinalM", "Longitudinal metacentric height, m"],
      ["radarAntennaFwdOfMidshipsM", "Radar antenna, longitudinal position, m"], ["radarAntennaAboveWaterlineM", "Radar antenna, height above waterline, m"],
      ["windageLateralM2", "Over-water area, centre plane, m²"], ["windageFrontalM2", "Over-water area, amidships section, m²"], ["rollPeriodS", "Heel (roll) period, s"], ["pitchPeriodS", "Pitch period, s"],
    ],
  },
  { section: "speed", clause: "A.3", fields: [["fullAheadKn", "Full speed ahead, kn"], ["fullAsternKn", "Full speed astern, kn"], ["telegraph", "Telegraph table"], ["tacticalDiameterM", "Tactical diameter, max rudder, m"], ["crashStopDistanceM", "Crash stop distance, m"]] },
  {
    section: "engine", clause: "A.4", fields: [
      ["numberOfEngines", "Number of engines"], ["engineType", "Engine type"], ["reversible", "Reversible engine"], ["powerEachKw", "Power of each engine, kW"],
      ["fullSeaRpmAhead", "Full sea rpm ahead"], ["lowLimitRpmAhead", "Low limit rpm ahead"], ["fullRpmAstern", "Full rpm astern"], ["lowLimitRpmAstern", "Low limit rpm astern"],
    ],
  },
  {
    section: "propeller", clause: "A.5", fields: [
      ["numberOfPropellers", "Number of propellers"], ["propellerType", "Propeller type"], ["controllablePitch", "Controllable pitch"], ["diameterM", "Diameter, m"],
      ["numberOfBlades", "Number of blades"], ["bladeAreaRatio", "Blade area ratio"], ["fullSeaRpm", "Full sea rpm"], ["rotation", "Rotation"], ["pitchM", "Pitch, m"],
    ],
  },
  {
    section: "rudder", clause: "A.6", fields: [
      ["numberOfRudders", "Number of rudders"], ["rudderType", "Rudder type"], ["areaM2", "Rudder area, m²"], ["areaInSlipstreamM2", "Area in slipstream, m²"], ["heightM", "Rudder height, m"],
      ["maxAngleDeg", "Max rudder angle, deg"], ["hardOverS", "Full starboard to full port, s"], ["maxAccelerationDegPerS2", "Max rudder acceleration, deg/s²"],
    ],
  },
  {
    section: "autopilot", clause: "A.7", fields: [
      ["rudderGain", "Rudder gain, deg/deg"], ["counterRudderTimeS", "Counter rudder time, s"], ["counterRudderGain", "Counter rudder gain, deg/deg"], ["helmTimeS", "Helm time, s"],
      ["courseRampRateDegPerMin", "Course ramp rate, deg/min"], ["maxRudderDeg", "Max rudder ordered by autopilot, deg"],
    ],
  },
];

export interface FieldStatus {
  clause: string;
  section: string;
  field: string;
  label: string;
  /** "missing": not in the sheet or blank; otherwise its source. */
  status: DataSource | "missing";
}

/** Every Appendix A field of the sheet with its status: missing, or the source of its value. */
export function fieldStatus(sheet: ShipDataSheet): FieldStatus[] {
  const out: FieldStatus[] = [];
  for (const s of APPENDIX_A_FIELDS) {
    const sec = sheet[s.section] as Record<string, Sourced<unknown> | undefined> | undefined;
    for (const [field, label] of s.fields) {
      const v = sec?.[field];
      const blank = !v || (v.value === null && !v.range);
      out.push({ clause: s.clause, section: s.section, field, label, status: blank ? "missing" : v.source });
    }
  }
  return out;
}

/** Appendix A fields that are missing, or only estimates or placeholders. */
export function missingFields(sheet: ShipDataSheet): FieldStatus[] {
  return fieldStatus(sheet).filter((f) => f.status === "missing" || f.status === "estimate" || f.status === "placeholder");
}

/** Every Sourced value anywhere in the sheet (walks nested objects and arrays). */
export function allSourced(sheet: ShipDataSheet): Sourced<unknown>[] {
  const out: Sourced<unknown>[] = [];
  const walk = (o: unknown): void => {
    if (Array.isArray(o)) {
      o.forEach(walk);
      return;
    }
    if (!o || typeof o !== "object") return;
    const rec = o as Record<string, unknown>;
    if ("source" in rec && "value" in rec && typeof rec.source === "string") {
      out.push(rec as unknown as Sourced<unknown>);
      return;
    }
    Object.values(rec).forEach(walk);
  };
  walk(sheet);
  return out;
}

/** True when any value in the sheet is an estimate or a placeholder (the booklet then carries the "not a real ship" banner). */
export function hasEstimates(sheet: ShipDataSheet): boolean {
  return allSourced(sheet).some((s) => s.source === "estimate" || s.source === "placeholder");
}

/** Check a sheet read from JSON: required fields, and every source one of DATA_SOURCES. Returns the problems found (empty: fine). */
export function validateSheet(sheet: unknown): string[] {
  const problems: string[] = [];
  if (!sheet || typeof sheet !== "object") return ["not an object"];
  const s = sheet as Record<string, unknown>;
  if (typeof s.type !== "string" || !s.type) problems.push("type is required");
  if (typeof s.name !== "string" || !s.name) problems.push("name is required");
  for (const v of allSourced(s as unknown as ShipDataSheet)) {
    if (!DATA_SOURCES.includes(v.source)) problems.push(`unknown source "${String(v.source)}"`);
  }
  return problems;
}

/** A sheet from parsed JSON (e.g. a real ship's booklet figures): checked, `$comment` fields allowed. Throws on problems. */
export function sheetFromJson(obj: unknown): ShipDataSheet {
  const problems = validateSheet(obj);
  if (problems.length) throw new Error(`Ship data sheet: ${problems.join("; ")}`);
  return obj as ShipDataSheet;
}

// ---------------------------------------------------------------------------------------------
// Data sheets of the simulator's ship types: ONLY what core/shipmodel.ts holds.
// ---------------------------------------------------------------------------------------------

const est = <T>(value: T, note?: string): Sourced<T> => (note ? { value, source: "estimate", note } : { value, source: "estimate" });
const ph = <T>(value: T, note?: string): Sourced<T> => (note ? { value, source: "placeholder", note } : { value, source: "placeholder" });

const KCS_SRC = "Yasukawa and others (2021), free-running model test of the KCS benchmark hull, as given in Table 7 of Kim, Tezdogan and Incecik, Ocean Engineering (2021); model Lpp 3.057 m, scale 1:75.24; times scaled by sqrt(75.24)";
const ABS_SRC = "ABS Guide for Vessel Maneuverability (2017), Appendix 1, sample VLCC (a classification society's worked example by numerical simulation, not sea trials)";
const YUKUN_SRC = "Full-scale sea trial of MV Yukun, 24 August 2012 (Mei, Sun and Shi, Sensors 20 (2020) 3963)";

/** Engine setting of the simulator's telegraph, in knots, for a ship type (fractions are PLACEHOLDERS in shipmodel.ts). */
function telegraphRows(t: ShipType): TelegraphRow[] {
  return TELEGRAPH.map((s) => ({ label: s.label, speedKn: Math.round(s.fraction * t.maxSpeedKn * 100) / 100 }));
}

/** Data sheet of one simulator ship type, built only from the figures in core/shipmodel.ts. */
export function modelDataSheet(t: ShipType): ShipDataSheet {
  const L = t.lengthM;
  const lengthSource: Sourced<number> =
    t.id === "container" ? { value: L, source: "published", note: `KCS benchmark Lpp; ${KCS_SRC}` }
      : t.id === "vlcc" ? { value: L, source: "published", note: ABS_SRC }
        : t.id === "yukun" ? { value: L, source: "published", note: YUKUN_SRC }
          : est(L, "Typical length for the ship type");
  const type = t.id === "container" ? "Container ship" : t.id === "bulk" ? "Bulk carrier" : t.id === "tanker" ? "Product tanker" : t.id === "coaster" ? "General cargo (coaster)" : t.id === "vlcc" ? "Crude oil tanker (VLCC)" : t.id === "yukun" ? "Training ship" : t.name;
  const loaded = /loaded/i.test(t.name);
  const general: GeneralData = {
    lbpM: lengthSource,
    breadthM: ph(t.beamM, "shipmodel.ts labels beam a placeholder (ship particulars only; not used by the model)"),
    draughtMeanM: ph(t.draughtM, "shipmodel.ts labels draught a placeholder (ship particulars only; not used by the model)"),
    blockCoefficient: t.id === "container" ? { value: t.blockCoeff, source: "published", note: "KCS benchmark block coefficient (cited as published in shipmodel.ts)" } : ph(t.blockCoeff, "Used only for the displacement that sets the speed lost in waves"),
  };
  if (loaded) general.loadingCondition = est("Loaded", "From the ship type's name in shipmodel.ts; no loading condition data");
  const rate = t.rudderRateDegPerSec;
  const rudderNote = "Figure given by the academy for the simulator (shipmodel.ts HARD_OVER_SECONDS), not from this ship";
  const rudder: RudderData = t.id === "yukun"
    ? {
      maxAngleDeg: { value: t.maxRudderDeg, source: "published", note: `Rudder angle of the turning trial; ${YUKUN_SRC}` },
      rateDegPerS: { value: rate, source: "published", note: YUKUN_SRC },
      hardOverS: { value: Math.round((2 * t.maxRudderDeg / rate) * 10) / 10, source: "published", note: "70 deg at the published rate of 2.8 deg/s" },
    }
    : {
      maxAngleDeg: est(t.maxRudderDeg, "Usual maximum rudder angle; the cited tests of the fitted ship types used 35 deg"),
      rateDegPerS: est(Math.round(rate * 1000) / 1000, rudderNote),
      hardOverS: est(HARD_OVER_SECONDS[1], rudderNote),
      hardOverTwoUnitsS: est(HARD_OVER_SECONDS[2], rudderNote),
    };
  // Autopilot (core/shipmodel.ts autopilotRudder): rudder = 2 x heading error - 1.6 x T x rate of turn, limited to 20 deg.
  const KN = 0.514444;
  const tNomotoFull = (t.tPrime * L) / (t.maxSpeedKn * KN);
  const apGain = autopilotRudder(t, 1, 0, t.maxSpeedKn); // rudder for 1 deg of heading error, no turning
  const sheet: ShipDataSheet = {
    type,
    name: t.name,
    modelId: t.id,
    documentSource: `Simulator ship type "${t.id}" (src/core/shipmodel.ts). ${t.basis}`,
    general,
    speed: {
      fullAheadKn: t.id === "vlcc" ? { value: t.maxSpeedKn, source: "published", note: `Approach speed of the sample ship's trials; ${ABS_SRC}` } : est(t.maxSpeedKn, "Typical sea speed for the ship type"),
      fullAsternKn: ph(Math.round(0.45 * t.maxSpeedKn * 100) / 100, "0.45 x full ahead (telegraph fraction, a placeholder in shipmodel.ts)"),
      telegraph: ph(telegraphRows(t), "Telegraph steps as fractions of full sea speed are placeholders in shipmodel.ts; no rpm"),
    },
    engine: {
      stopToFullS: est(t.engineTimeS, "Time for the simulated engine to go from stop to full"),
      asternThrustFraction: est(t.asternPower, t.id === "container" || t.id === "tanker" || t.id === "coaster" || t.id === "vlcc" ? "Set so the stopping distance lies in the range IMO MSC/Circ.644 gives as typical (or fitted to the published track reach for the VLCC)" : "Typical value"),
    },
    rudder,
    autopilot: {
      rudderGain: est(apGain, "Simulator autopilot (shipmodel.ts autopilotRudder), not a ship's setting"),
      counterRudderTimeS: est(Math.round(1.6 * tNomotoFull * 10) / 10, "Derivative term 1.6 x Nomoto T at full speed; T = T' L / U, so it grows at lower speed"),
      maxRudderDeg: est(20, "Simulator autopilot rudder limit"),
    },
  };
  const m: ManoeuvringData = {};
  if (t.id === "container") {
    const k = PUBLISHED.kcs;
    m.turning = [{
      side: "unspecified",
      approachSpeedKn: { value: k.speedKn, source: "model test", note: KCS_SRC },
      rudderDeg: { value: 35, source: "model test", note: KCS_SRC },
      advanceM: { value: round1(k.advanceL * L), source: "model test", note: `9.29 m model / 3.057 m x 230 m; ${KCS_SRC}` },
      transferM: { value: round1(k.transferL * L), source: "model test", note: `4.16 m model / 3.057 m x 230 m; ${KCS_SRC}` },
      tacticalDiameterM: { value: round1(k.tacticalDiameterL * L), source: "model test", note: `9.66 m model / 3.057 m x 230 m; ${KCS_SRC}` },
      timeTo90S: { value: round1(k.secondsTo90), source: "model test", note: `15.64 s model x sqrt(75.24); ${KCS_SRC}` },
      timeTo180S: { value: round1(k.secondsTo180), source: "model test", note: `30.50 s model x sqrt(75.24); ${KCS_SRC}` },
    }];
  } else if (t.id === "vlcc") {
    const v = PUBLISHED.vlcc;
    m.turning = [{
      side: "unspecified",
      approachSpeedKn: { value: v.speedKn, source: "published", note: ABS_SRC },
      rudderDeg: { value: 35, source: "published", note: ABS_SRC },
      advanceM: { value: round1(v.advanceL * L), source: "published", note: `2.77 L (Table 5); ${ABS_SRC}` },
      tacticalDiameterM: { value: round1(v.tacticalDiameterL * L), source: "published", note: `2.79 L (Table 5); ${ABS_SRC}` },
      steadyDiameterM: { value: round1(v.steadyDiameterL * L), source: "published", note: `2.73 L (Table 5); ${ABS_SRC}` },
      steadySpeedKn: { value: v.speedInTurnKn, source: "published", note: `Table 5; ${ABS_SRC}` },
      timeTo90S: { value: v.secondsTo90, source: "published", note: `Table 5; ${ABS_SRC}` },
      timeTo180S: { value: v.secondsTo180, source: "published", note: `Table 5; ${ABS_SRC}` },
    }];
    m.zigZag = [{ rudderDeg: 10, headingChangeDeg: 10, approachSpeedKn: { value: v.speedKn, source: "published", note: ABS_SRC }, initialTurningM: { value: round1(v.initialTurningL * L), source: "published", note: `1.62 L (Table 6); ${ABS_SRC}` } }];
    m.crashStop = {
      approachSpeedKn: { value: v.speedKn, source: "published", note: ABS_SRC },
      trackReachM: { value: null, source: "published", range: [round1(v.trackReachL[0] * L), round1(v.trackReachL[1] * L)], note: `Predicted track reach 13.7 L to 18.3 L (Table 3); ${ABS_SRC}` },
    };
  } else if (t.id === "yukun") {
    const y = PUBLISHED.yukun;
    m.turning = [{
      side: "unspecified",
      rudderDeg: { value: 35, source: "trial", note: YUKUN_SRC },
      advanceM: { value: round1(y.advanceL * L), source: "trial", note: `3.21 Lpp; ${YUKUN_SRC}` },
      tacticalDiameterM: { value: round1(y.tacticalDiameterL * L), source: "trial", note: `2.98 Lpp; ${YUKUN_SRC}` },
    }];
  }
  if (m.turning || m.crashStop || m.zigZag) sheet.manoeuvring = m;
  return sheet;
}

function round1(x: number): number {
  return Math.round(x * 10) / 10;
}

/** Data sheets of all the simulator's ship types, in the order of SHIP_TYPES. */
export const SHIP_DATA_SHEETS: ShipDataSheet[] = SHIP_TYPES.map(modelDataSheet);
