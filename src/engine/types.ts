import { ShipMotion } from "../core/shipmodel";
import { Vec2 } from "../core/vec";
import { SetDrift } from "../core/current";
import { TidalDiamond, TideHeights } from "../core/tide";
import type { TssScheme } from "../core/tss";
import type { TerrainGrid } from "./terrain";
import type { ShipBehaviour, TrafficState } from "./traffic-rules";

export type TargetKind = "ship" | "small-craft" | "buoy" | "beacon";

export interface TargetEvent {
  /** Simulation seconds from the start at which the change happens. */
  atSeconds: number;
  course?: number;
  speed?: number;
}

/** A route programmed for one target: it steers from waypoint to waypoint, then carries on as it goes. */
export interface TargetRoute {
  /** Waypoints in order, NM, east/north frame. At most MAX_ROUTE_WAYPOINTS (core/route). */
  points: Vec2[];
  /** Speed ordered when the leg TO each waypoint begins, knots. Missing or null: no change of speed. */
  speeds?: (number | null)[];
  /** Index of the waypoint being steered for; points.length once the route is finished. Set by the engine. */
  next?: number;
  /** Where the present leg began: the last waypoint, or the position when the route was given. Set by the engine. */
  from?: Vec2;
}

export interface Target {
  id: number;
  name: string;
  kind: TargetKind;
  /** Position over the ground, NM, local east/north frame. */
  pos: Vec2;
  /** Course and speed OVER THE GROUND. */
  course: number;
  speed: number;
  /** Radar reflectivity: about 1 = large ship, 0.04 = small craft, 0.015 = buoy. */
  rcs: number;
  /** Height of the reflecting structure above sea level, metres. */
  height: number;
  /** Length of the vessel, metres (sets the size of the echo's glint). Default by kind: see `targetLengthM`. */
  lengthM?: number;
  /** Beam of the vessel, metres. Left out: its catalogue type's typical beam, else a seventh of its length. */
  beamM?: number;
  events: TargetEvent[];
  nextEvent: number;
  /**
   * Radar transponder carried by the target, if any. "racon": a radar beacon that paints a Morse
   * flash beyond its echo. "sart": a search and rescue transponder that paints a line of 12 dots.
   * "ramark": a beacon that transmits all the time and paints a line along its bearing (bearing only, no range).
   */
  transponder?: "racon" | "sart" | "ramark";
  /** Morse letter of a racon, as dots and dashes (for example "-.-" for K). */
  raconCode?: string;
  /** Bands a racon answers: X (default), S or both. A SART answers X band only. */
  raconBand?: "X" | "S" | "both";
  /** False when the vessel's AIS is switched off or it carries none. Ships transmit AIS by default. */
  ais?: boolean;
  /**
   * AIS class: "A" (ships; the default) or class B, "B-CS" (carrier sense; the default for small craft
   * whose `ais` is true) or "B-SO" (self-organised). Class B reports less often and sends no
   * navigational status, rate of turn, IMO number or voyage data (IEC 62388 Table 27).
   */
  aisClass?: "A" | "B-CS" | "B-SO";
  /**
   * What the vessel's AIS sends besides its position report, where the scenario sets it; anything
   * left out takes the simulator's default (see ais/index.ts), and null means it is not sent, so the
   * display shows it as MISSING.
   */
  aisStatic?: {
    imo?: string | null;
    shipType?: string | null;
    destination?: string | null;
    draughtM?: number | null;
    /** As sent, for example "14 NOV 1530 UTC". */
    eta?: string | null;
    navStatus?: string | null;
    /** Position accuracy flag: "high" better than 10 m (differential), "low" worse. */
    posAccuracy?: "high" | "low";
  };
  /** Catalogue type (engine/targets.ts). A moving target of a catalogue type is given `motion`. */
  typeId?: string;
  /**
   * Motion through the water for a target of a catalogue type: what it steers and the speed it
   * makes, and the course and speed it has been ordered to. `course` and `speed` above are then
   * the result OVER THE GROUND (with current and leeway), recomputed every step.
   */
  motion?: {
    heading: number;
    stw: number;
    orderedCourse: number;
    orderedSpeed: number;
    /** What carried the vessel off its heading in the last step: current plus leeway, knots east/north. Set by the engine. */
    drift?: Vec2;
  };
  /**
   * A fading target: the share of scans on which it is painted, spread evenly (0.5: every other
   * scan, so 5 out of any 10 consecutive scans; IEC 62388 11.3.9 and TT scenario 5, target 6). Left
   * out: painted whenever its echo is strong enough. Applies to the tracker's plots.
   */
  paint?: number;
  /** Programmed route, if any. A timed course order (an event with a course) ends it. */
  route?: TargetRoute;
  /**
   * Lying at anchor: she stays where she is over the ground whatever the current (a ship that is
   * only stopped drifts with it), and her AIS sends "At anchor". An order to make way weighs the
   * anchor. Simplified: she does not swing round her anchor.
   */
  atAnchor?: boolean;
}

export interface Coast {
  name: string;
  points: Vec2[];
  closed: boolean;
  /** Height the shoreline rises to, metres (sets how far off it is detected). Default 60. */
  heightM?: number;
  /**
   * A closed outline that only says where the land is (an imported chart area's land areas, S-57 LNDARE): it counts
   * for "is this land?" but its sides give no echoes and hide nothing, because some of them are only the edges of the
   * chart cell, not the water's edge. The shoreline that paints is then given separately (S-57 COALNE).
   */
  landOnly?: boolean;
}

export interface RainZone {
  center: Vec2;
  radius: number;
  /** 0 to 1 */
  intensity: number;
}

export interface Hazard {
  name: string;
  center: Vec2;
  /** NM */
  radius: number;
}

/**
 * A man-made structure that gives false echoes (STCW Code B-I/12 paragraph 6), as the straight line a-b.
 * "power-line": an overhead cable; it returns ONE echo, where the beam meets it at right angles.
 * "bridge": paints as a line across the channel, repeats itself beyond when close, and mirrors echoes.
 * "reflector": a large flat face (quay wall, sheds, tank farm) that paints as a line and mirrors echoes.
 */
export interface Structure {
  name: string;
  kind: "power-line" | "bridge" | "reflector";
  a: Vec2;
  b: Vec2;
}

/** A charted area of shallow water: nowhere inside it is deeper than `depthM`. Outside every area the water is deep. */
export interface DepthArea {
  name: string;
  points: Vec2[];
  depthM: number;
}

export interface TideSetting {
  hwAtStartH: number;
  springs: number;
  streams?: boolean;
  diamonds?: TidalDiamond[];
  heights?: TideHeights;
}

export interface Environment {
  current: SetDrift;
  /** 0 (calm) to 9 */
  seaState: number;
  /** Abnormal propagation: extends the detection horizon. */
  ducting: boolean;
  /**
   * Refraction of the radar beam when there is no duct: standard, sub-refraction (shorter
   * detection ranges) or super-refraction (longer). Left out means standard.
   */
  refraction?: Refraction;
  rain: RainZone[];
  /**
   * Tidal stream, added to the steady current: it runs towards `floodSet` on the flood and the
   * opposite way on the ebb, with a rate that changes through the tidal cycle.
   */
  /** True wind: the direction it blows FROM (degrees true) and its speed, knots. */
  wind?: { from: number; speedKn: number };
  tidal?: { floodSet: number; maxRateKn: number; hoursAfterSlackAtStart: number };
  /**
   * A swell: waves from far away, running on their own direction (degrees true, FROM) beside the wind sea. Height
   * metres; period seconds (left out: core/seaway.ts DEFAULT_SWELL_PERIOD_S). It rolls and slows the ships; the sea
   * clutter on the picture comes from the wind sea alone.
   */
  swell?: { from: number; heightM: number; periodS?: number };
  /**
   * The tide: tidal streams from tidal diamonds and the height of the tide (core/tide.ts). `hwAtStartH`: hours from
   * high water at the reference port when the exercise starts (negative: before HW). `springs`: 0 neaps to 1 springs.
   * `streams` false: heights only. `diamonds` and `heights` left out: the real area's own (engine/area-tides.ts, invented).
   */
  tide?: TideSetting;
  /** Another ship's radar on the same band is causing interference on the picture. */
  interference?: boolean;
  /**
   * How far one can see, NM, when the visibility is restricted. Left out: good visibility. It does not
   * change the radar picture: it decides which vessels are in sight (see engine/visibility.ts).
   */
  visibilityNm?: number;
}

export interface OwnShip {
  pos: Vec2;
  heading: number;
  speedThroughWater: number;
  ordered: { course: number; speed: number };
  /** Radar antenna height above sea level, metres. */
  antennaHeight: number;
  turnRateDegPerSec: number;
  accelKnPerSec: number;
  /**
   * Manoeuvring model (see core/shipmodel). When absent, the ship turns and changes speed at the
   * fixed rates above. `steering` "auto": the autopilot steers `ordered.course`; "hand": the
   * rudder follows `rudderOrder` and `ordered.course` follows the heading. The engine order is
   * `ordered.speed` (the speed it gives in the end; negative for astern).
   */
  /**
   * Motion in a seaway now (only with a ship model, and only in a sea): roll and pitch in degrees
   * (+ = starboard side down, bow down), heave in metres, and the yaw the sea has put on the
   * heading, degrees. The phases are the engine's own. See core/seaway.
   */
  seaway?: { rollDeg: number; pitchDeg: number; yawDeg: number; heaveM: number; rollPhase: number; encounterPhase: number };
  /**
   * At anchor: the ship stays where the anchor was let go (her heading as it was), unless the anchor
   * drags, when she moves over the ground at `dragKn` towards `dragSet` (an instructor fault).
   * Simplified: she does not swing round the anchor.
   */
  anchor?: { pos: Vec2; dragKn: number; dragSet: number; /** Simulation time the anchor was let go, s. */ since: number };
  model?: { typeId: string; steering: "auto" | "hand"; rudderOrder: number; motion: ShipMotion; /** Steering gear power units (telemotors) running: 1 (default) or 2. */ steeringUnits?: 1 | 2 };
}

export interface RadarControls {
  /** Selected range scale, NM. */
  rangeNm: number;
  /** 0 to 100 */
  gain: number;
  tuning: number;
  /** Sea clutter (STC) */
  stc: number;
  /** Rain clutter (FTC) */
  ftc: number;
  brilliance: number;
  /** Pulse length: "auto" follows the range scale; the others are chosen by hand. Default auto. */
  pulse?: "auto" | "short" | "medium" | "long";
  /** Pulse repetition frequency chosen by hand, per second; null or left out: the pulse length's own rate. See `prfChoices`. */
  prfHz?: number | null;
  /** Echo stretch: target echoes are painted larger. */
  echoStretch?: boolean;
  /** Echo averaging (scan-to-scan correlation): random clutter and noise are suppressed. */
  echoAverage?: boolean;
  /** Interference rejection: removes the pattern from another ship's radar. */
  interferenceRejection?: boolean;
}

export interface ShadowSector {
  /** Relative bearings from own bow, degrees. The sector runs clockwise from `from` to `to`. */
  from: number;
  to: number;
}

export interface RadarSet {
  controls: RadarControls;
  /** Hidden best tuning setting (0 to 100). The student finds it with the tuning indicator. */
  tuningOptimum: number;
  shadowSectors: ShadowSector[];
  /** Antenna revolutions per minute. */
  rpm: number;
  /** Frequency band: X (9 GHz, 3 cm) or S (3 GHz, 10 cm). */
  band: "X" | "S";
  /**
   * Transmitter and receiver performance: the share of the echo power left, 1 = as new (0.1 is a loss
   * of 10 dB). Set lower by the instructor (ageing magnetron, water in the waveguide).
   */
  performance?: number;
  /** Power state (see engine/power.ts). Left out: switched on and transmitting. */
  power?: "off" | "warming" | "standby" | "transmit";
  /** Exercise time at which the warm-up ends, while warming up. */
  warmUntil?: number;
}

export interface CoastEdge {
  a: Vec2;
  b: Vec2;
  /** Height of the coast along this edge, metres. */
  heightM: number;
}

export interface CoastSample {
  pos: Vec2;
  edge: number;
  /** Height of this stretch of shoreline, metres. */
  heightM: number;
}

/**
 * Own-ship sensor errors, set by the instructor (fault injection). Zero means a perfect sensor.
 * They affect what the radar and ARPA are told, never the ship's real motion.
 */
export interface Sensors {
  /** Gyro compass error, degrees. Positive = gyro reads HIGH (every bearing reads too large). */
  gyroErrorDeg: number;
  /** Speed log error, knots. Positive = log reads HIGH. Applies to speed through the water. */
  logErrorKn: number;
  /** Heading marker error, degrees: the heading line is painted this far to starboard (+) of the ship's head. */
  headingMarkerErrorDeg?: number;
  /** VRM error, per cent: the variable range marker ring is painted this much too large (+) for its readout. */
  vrmErrorPct?: number;
  /**
   * Instructor setting the errors are moving towards. The errors change gradually at the
   * ramp rates (a sudden step would make every distant ARPA track jump out of its gate).
   * Absent = the errors stay as they are.
   */
  target?: { gyroErrorDeg: number; logErrorKn: number };
  /** Ramp rates: degrees per minute and knots per minute. Placeholder values. */
  rampPerMin: { gyroDeg: number; logKn: number };
  /**
   * The electronic position-fixing system (EPFS, GNSS) has failed: no position, course or speed over
   * the ground reaches the radar, the ARPA or the AIS. The ship's position must be fixed by radar.
   */
  gnssFailed?: boolean;
  /**
   * Radar signals that have failed (IMO MSC.192(79) 5.34.2: the failure of the azimuth, video, sync or heading
   * marker signal is alarmed). The simulator's fall-back is the same for all four: no radar picture is painted
   * (a frozen picture is never shown), the ARPA gets no plots, so tracked targets are lost, and AIS targets are
   * still shown (9.5). Empty or absent = all signals present.
   */
  radarSignalsLost?: RadarSignal[];
  /**
   * The display has stopped updating the radar picture: the echoes stay where they were on the screen. An alert
   * says so (MSC.192(79) 5.34.1, "picture freeze"). Tracking and the AIS go on.
   */
  pictureFrozen?: boolean;
}

/** The radar's own signals whose failure is alarmed (IMO MSC.192(79) 5.34.2). */
export type RadarSignal = "video" | "sync" | "azimuth" | "heading-marker";
export const RADAR_SIGNALS: readonly RadarSignal[] = ["video", "sync", "azimuth", "heading-marker"];
export const RADAR_SIGNAL_NAMES: Record<RadarSignal, string> = { video: "VIDEO", sync: "SYNC (TRIGGER)", azimuth: "AZIMUTH", "heading-marker": "HEADING MARKER" };
/** The failed radar signals by name, in the order of RADAR_SIGNALS ("" when none has failed). */
export function radarSignalsLostText(sensors: Sensors): string {
  const lost = sensors.radarSignalsLost ?? [];
  return RADAR_SIGNALS.filter((x) => lost.includes(x)).map((x) => RADAR_SIGNAL_NAMES[x]).join(", ");
}

/** Atmospheric refraction other than ducting (Bole and Dineley 3.8.1 to 3.8.3). */
export type Refraction = "standard" | "sub" | "super";

export interface World {
  /** Simulation time, seconds. */
  time: number;
  /**
   * How far the current has carried the water since the start, NM: added up step by step (the current changes with
   * time and place). A sea-stabilised display's frame moves with it. Missing in older saved worlds: zero.
   */
  seaDrift?: Vec2;
  own: OwnShip;
  targets: Target[];
  coasts: Coast[];
  edges: CoastEdge[];
  coastSamples: CoastSample[];
  env: Environment;
  radar: RadarSet;
  hazards: Hazard[];
  /** Traffic separation schemes of the scenario (drawn on the picture as a radar map). */
  tss: TssScheme[];
  sensors: Sensors;
  /** Planned track (waypoints), NM. Empty when the scenario has none. */
  route: Vec2[];
  /** Charted shallow areas (optional chart data). */
  depths: DepthArea[];
  /** Structures that give false echoes. */
  structures: Structure[];
  /** Ground heights and land mask of a real area (see engine/terrain.ts); absent for drawn coastlines. */
  terrain?: TerrainGrid;
  /** The real area the scenario is in (its `terrain` id): where its depths and sea marks are looked up (the four
   * real areas, or an area imported from chart data, engine/chart-area.ts). */
  area?: string;
  /** Latitude and longitude of the frame's origin (0, 0), for positions shown in degrees and minutes. */
  origin: { lat: number; lon: number };
  /** How the other ships behave towards own ship (engine/traffic-rules.ts). Left out: they keep their course and speed. */
  traffic?: TrafficState;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  own: { heading: number; speed: number; pos?: Vec2 };
  env: Partial<Environment>;
  targets: Omit<Target, "nextEvent">[];
  coasts: Coast[];
  hazards?: Hazard[];
  route?: Vec2[];
  /** Traffic separation schemes: see core/tss.ts. */
  tss?: TssScheme[];
  depths?: DepthArea[];
  structures?: Structure[];
  /**
   * Real area whose ground heights the radar sees (an id in engine/real-terrain.ts, for example
   * "mumbai"), or the id of an area imported from chart data (engine/chart-area.ts: it has no ground heights, so
   * its coastlines paint at their own heights). Without it, the coastlines paint at their own heights.
   */
  terrain?: string;
  /** Latitude and longitude of the scenario's origin (0, 0). Left out: 18°50'N 072°30'E, off Mumbai. */
  origin?: { lat: number; lon: number };
  /** How the other ships behave towards own ship. Left out: "hold" (they keep their course and speed). */
  traffic?: ShipBehaviour;
  /** For "careless" and "hunting": the id of the ship that keeps coming. Left out: the one that would come closest. */
  trafficShip?: number;
  /**
   * With `terrain`: put the area's buoys, beacons and lights that stand in the water (engine/seamarks.ts) on the
   * radar, as targets numbered from 20001. Left out: only the scenario's own targets.
   */
  seaMarks?: boolean;
}

/** IMO MSC.192(79) 5.10.1: 0.25, 0.5, 0.75, 1.5, 3, 6, 12 and 24 NM. */
export const RADAR_RANGES = [0.25, 0.5, 0.75, 1.5, 3, 6, 12, 24, 48, 96] as const;
