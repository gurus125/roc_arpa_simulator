import { RocSession } from "../roc/index";
import { ArpaSystem } from "../arpa/index";
import { ArpaExSession, Frame, PictureFrame, Recorder } from "../train/index";
import { AisSystem } from "../ais/index";
import { Vec2, fromPolar, normalizeDeg } from "../core/vec";
import { advanceLeg } from "../core/route";
import {
  DisplayState, Hit, Scenario, TrailStore, World, createWorld, newDisplayState, scanWedge,
  stepWorld, stepTraffic, stepSpeedInput, logSpeed, updateTrueMotionOrigin, SCENARIOS, measuredHeading, radarTransmitting, settleDisplayModes, resetTrueMotionAhead, radarSignalsLostText,
} from "../engine/index";

/** Latitude and longitude of the scenarios' 0,0: the same point the real Mumbai coastline is laid out from. */

export type TrailMode = "off" | "relative" | "true";

export interface LiveHit {
  hit: Hit;
  born: number;
}

export interface AppState {
  scenario: Scenario;
  world: World;
  display: DisplayState;
  trails: TrailStore;
  hits: LiveHit[];
  /** Antenna bearing relative to the bow, degrees. */
  sweep: number;
  /** Wall-clock seconds since start (drives echo fading). */
  wall: number;
  running: boolean;
  timeScale: number;
  ebl: { on: boolean; bearing: number };
  vrm: { on: boolean; range: number };
  /** Second EBL and VRM (IMO MSC.192(79) asks for at least two of each). */
  ebl2: { on: boolean; bearing: number };
  vrm2: { on: boolean; range: number };
  /** Origin of EBL 1 when it is moved off own ship: a fixed position (NM), or null for own ship. */
  eblOrigin: Vec2 | null;
  /**
   * An offset EBL origin is either fixed to the ground or carried along with own ship (IEC 62388 9.6.3.1).
   * When carried, `eblOriginOffset` is where it lies from own ship, and the origin is moved with her.
   */
  eblOriginCarried: boolean;
  eblOriginOffset: Vec2 | null;
  /** Four parallel index lines: true bearing of the line and its distance from own ship (+ starboard side of that bearing). */
  /**
   * Parallel index lines. `ahead` and `astern` cut the line short: how far it runs from the point abeam
   * of own ship in the line's direction and the other way, NM; null runs it to the edge of the picture.
   */
  pi: { on: boolean; bearing: number; range: number; ahead: number | null; astern: number | null }[];
  /** Radar map: navigation lines drawn by the user, fixed to the ground (NM). */
  navLines: Vec2[][];
  /** World states kept every minute so the instructor can take the exercise back in time. */
  snapshots: { time: number; world: World }[];
  /** Radio messages heard on this display. */
  /** Whether the alert sounds can be heard: shown beside the alerts so that a silenced display is never silent unseen. */
  soundState?: "on" | "off" | "waiting";
  /** The radio log; `clip`: the voice clip of a voice message heard here (ui/voice.ts). */
  comms: { t: number; from: string; text: string; clip?: string }[];
  /** Radar map symbols placed by the user, fixed to the ground (NM). */
  navMarks: Vec2[];
  /** Own ship's planned route on the radar: waypoints fixed to the ground (NM), and the leg being sailed (0 = waypoint 1 to 2). */
  route: Vec2[];
  routeLeg: number;
  /** The trainee at the controls now (one of the names logged in at this display), for the exercise's record. */
  ctlName: string;
  /** Man overboard mark: where own ship was when the MOB key was pressed, and the exercise time. */
  mob: { pos: Vec2; time: number } | null;
  /** The charted coastline of the scenario drawn over the radar picture (a radar map), for comparing the two. */
  coastOutline: boolean;
  /** The area map over the picture: a real area's approximate depth contours, buoys, beacons and lights. */
  areaMap: boolean;
  /** Instructor: the track being programmed for a target (points clicked on the picture so far), or null. */
  routeEdit: { targetId: number; points: Vec2[] } | null;
  /** Instructor: draw the programmed tracks of the targets on this display. Never set on a student's display. */
  showRoutes: boolean;
  /** Performance monitor display on. */
  pmOn: boolean;
  /** Heading line temporarily suppressed (while the button is held). */
  hlOff: boolean;
  /** EBL readouts given relative to the ship's head instead of true (IEC 62388 9.6.2.1: both, with the reference shown). */
  eblRelative: boolean;
  /** The heading input has failed: the display is held in unstabilised head-up and bearings are relative only. */
  headingLost: boolean;
  /** AIS reported targets shown on the radar. */
  ais: AisSystem;
  trailMode: TrailMode;
  trailMinutes: number;
  /** Real time (ms since 1970) when the scenario was started: the simulated UTC is this plus the simulated time. */
  startUtcMs: number;
  /** Fixed range rings shown. */
  ringsOn: boolean;
  showShadow: boolean;
  showNames: boolean;
  /** Own ship's stern line shown (IEC 62288 Annex A, symbol 1.5; optional). */
  sternLine: boolean;
  /** The radar antenna's position marked on own ship's outline (IEC 62288 Annex A, symbol 1.2; optional). */
  antennaMark: boolean;
  /** Where the radar antenna is from the reference point (CCRP), metres ahead and to starboard. The picture stays referenced to the CCRP. */
  antennaOffsetM: { ahead: number; stbd: number };
  /** Cursor position on the display, NM from centre, or null. */
  cursor: { x: number; y: number } | null;
  /** The ROC exercise in progress, if any. */
  roc: RocSession | null;
  /** Simulation time to run to at high speed, then pause (the "advance" button). */
  advanceTo: number | null;
  /** Called once when the exercise ends. */
  onRocFinish: (() => void) | null;
  /** ARPA processor. Switched off (not stepped, not drawn) while an ROC exercise runs. */
  arpa: ArpaSystem;
  /** Track selected for the data readout. */
  arpaSelected: number | null;
  /** Targets whose data label is shown beside them on the picture: "t:<track id>" or "a:<AIS id>" (a click toggles it). */
  tgtLabels: Set<string>;
  /** ARPA exercise in progress, if any (the ARPA keeps running). */
  arpaEx: ArpaExSession | null;
  /** Records the session for the debrief replay, when an exercise is running. */
  recorder: Recorder | null;
  /** Radar pictures recorded for the replay while the recorder runs, and the exercise time of the next one. */
  pictures: PictureFrame[];
  nextPictureAt: number;
  /** Radar transmitter on standby: no picture, and the ARPA is forced to standby. */
  radarStandby: boolean;
  /** AIS targets drawn on the picture in the last frame (read by the screen test). */
  aisDrawn: number;
}

export const ECHO_LIFETIME_S = 3.2;

/**
 * The running exercise has the AIS display switched off and locked (manual plotting: the targets are plotted from the
 * radar alone, so AIS course, speed and CPA must not be on hand). It is unlocked once the exercise is finished.
 */
export const aisLocked = (app: AppState): boolean => !!app.arpaEx?.def.aisOff && !app.arpaEx.finished;
export const SNAPSHOT_INTERVAL_SEC = 60;

/**
 * Take the exercise back in time (IMO Model Course 6.10: the instructor may "take the scenario
 * back in time to a particular point" so trainees can try again). Ships, weather and faults go
 * back to how they were; the ARPA starts empty, as after standby, so targets must be re-acquired.
 * Returns the simulation time restored, or null when there is nothing that far back.
 */
/**
 * A copy of the world to go back to, without what does not change during an exercise (the land, coastline and its
 * radar samples): those are megabytes in a real area, and copying them every minute cost memory and a pause.
 */
export function snapshotOf(w: World): World {
  const { terrain: _t, coasts: _c, edges: _e, coastSamples: _s, ...rest } = w;
  return { ...structuredClone(rest), coasts: [], edges: [], coastSamples: [] };
}

/** The world as it was at a snapshot, with the fixed land and coastline of the world now put back (shared, not copied). */
export function fromSnapshot(snap: World, now: World): World {
  const w = structuredClone(snap);
  w.coasts = now.coasts;
  w.edges = now.edges;
  w.coastSamples = now.coastSamples;
  if (now.terrain) w.terrain = now.terrain;
  return w;
}

export function rewind(app: AppState, seconds: number): number | null {
  if (app.roc) return null;
  const want = app.world.time - seconds;
  const snap = [...app.snapshots].reverse().find((s) => s.time <= want) ?? app.snapshots[0];
  if (!snap || snap.time >= app.world.time) return null;
  app.world = fromSnapshot(snap.world, app.world);
  app.snapshots = app.snapshots.filter((s) => s.time <= snap.time);
  emptyTrackers(app);
  app.arpaEx?.rewindTo(snap.time);
  app.recorder?.note(app.world, `INSTRUCTOR: exercise taken back to ${Math.floor(snap.time / 60)} min ${Math.round(snap.time % 60)} s.`, true);
  return snap.time;
}
/** After the world has jumped (back in time, or own ship moved): the ARPA and the AIS start empty, keeping their settings; trails and echoes go. */
function emptyTrackers(app: AppState): void {
  const settings = app.arpa.settings;
  app.arpa = new ArpaSystem(app.world, app.arpa.cfg, settings);
  // The AIS starts empty too, keeping its settings and the instructor's shore-station setting.
  const oldAis = app.ais;
  app.ais = new AisSystem();
  app.ais.settings = oldAis.settings;
  app.ais.shoreRepeat = { ...oldAis.shoreRepeat };
  app.arpaSelected = null;
  app.tgtLabels.clear();
  app.hits = [];
  app.trails.clear();
  resetTrueMotionAhead(app.world, app.display);
}

/** Where the instructor moves own ship to: a distance on a bearing from where she is, and, if given, a new heading and speed. */
export interface OwnShipMove {
  /** Bearing of the new position from the present one, degrees true. */
  bearing: number;
  rangeNm: number;
  /** New heading (and course ordered), degrees true; null or left out: unchanged. */
  heading?: number | null;
  /** New speed through the water (and engine order), knots; null or left out: unchanged. */
  speed?: number | null;
}

/**
 * The instructor moves own ship (DNV-ST-0033 2.2.1.2 a, "reset ... in place"): the targets, the land and the time stay
 * as they are; own ship jumps, and may take a new heading and speed at once. As after going back in time, the ARPA
 * and the AIS start empty. Not in an ROC exercise, whose answers depend on the plot. Returns false when refused.
 */
export function moveOwnShip(app: AppState, m: OwnShipMove): boolean {
  if (app.roc) return false;
  if (![m.bearing, m.rangeNm].every(Number.isFinite) || m.rangeNm < 0) return false;
  const own = app.world.own;
  const d = fromPolar(normalizeDeg(m.bearing), m.rangeNm);
  own.pos = { e: own.pos.e + d.e, n: own.pos.n + d.n };
  if (own.anchor) own.anchor.pos = { e: own.anchor.pos.e + d.e, n: own.anchor.pos.n + d.n };
  if (m.heading !== null && m.heading !== undefined && Number.isFinite(m.heading)) {
    own.heading = normalizeDeg(m.heading);
    own.ordered.course = own.heading;
    if (own.model) own.model.motion = { ...own.model.motion, r: 0, rudder: 0, v: 0 };
  }
  if (m.speed !== null && m.speed !== undefined && Number.isFinite(m.speed)) {
    own.speedThroughWater = m.speed;
    own.ordered.speed = m.speed;
    if (own.model) own.model.motion = { ...own.model.motion, u: m.speed, v: 0, engine: m.speed };
  }
  emptyTrackers(app);
  const parts = [`${m.rangeNm.toFixed(2)} NM on ${String(Math.round(normalizeDeg(m.bearing))).padStart(3, "0")}°`];
  if (m.heading !== null && m.heading !== undefined) parts.push(`heading ${String(Math.round(own.heading)).padStart(3, "0")}°`);
  if (m.speed !== null && m.speed !== undefined) parts.push(`speed ${m.speed.toFixed(1)} kn`);
  app.recorder?.note(app.world, `INSTRUCTOR: own ship moved ${parts.join(", ")}.`, true);
  return true;
}

/**
 * Start practice from a moment of a recorded exercise (DNV-ST-0033 2.2.1.6): the app has just been loaded with the
 * exercise's scenario; own ship and every recorded target are put where the record had them, with the course and
 * speed they had, and the clock is set to that moment. What a record does not hold is not restored: the weather
 * and faults are the scenario's, programmed tracks are not resumed (the ships hold their course and speed), and ships
 * added during the exercise are not brought back. Ships of the scenario that the record no longer had are removed.
 * The ARPA and the AIS start empty. Returns the number of targets placed.
 */
export function startFromFrame(app: AppState, f: Frame): number {
  const w = app.world;
  w.time = f.t;
  const own = w.own;
  own.pos = { e: f.own.e, n: f.own.n };
  own.heading = normalizeDeg(f.own.hdg);
  own.speedThroughWater = f.own.spd;
  own.ordered = { course: normalizeDeg(f.own.ordC), speed: f.own.ordS };
  if (own.model) own.model.motion = { ...own.model.motion, u: f.own.spd, v: 0, r: 0, rudder: 0, engine: f.own.ordS };
  const byId = new Map(f.tg.map((t) => [t.id, t]));
  // A vessel the record no longer had was removed during the exercise; fixed marks (buoys, beacons) always stay.
  w.targets = w.targets.filter((t) => byId.has(t.id) || t.kind === "buoy" || t.kind === "beacon");
  let placed = 0;
  for (const t of w.targets) {
    const r = byId.get(t.id);
    if (!r) continue;
    t.pos = { e: r.e, n: r.n };
    t.course = normalizeDeg(r.c);
    t.speed = r.s;
    delete t.route;
    if (t.motion) t.motion = { ...t.motion, heading: t.course, stw: r.s, orderedCourse: t.course, orderedSpeed: r.s };
    placed++;
  }
  app.snapshots = [];
  emptyTrackers(app);
  return placed;
}

const MAX_HITS = 14000;

export function createApp(scenario: Scenario = SCENARIOS[0]!, tuningOptimum?: number): AppState {
  const world = createWorld(scenario, tuningOptimum ?? 55 + Math.random() * 15);
  return {
    scenario,
    world,
    display: newDisplayState(world),
    trails: new TrailStore(),
    hits: [],
    sweep: 0,
    wall: 0,
    running: true,
    timeScale: 1,
    ebl: { on: false, bearing: 0 },
    vrm: { on: false, range: 3 },
    ebl2: { on: false, bearing: 90 },
    vrm2: { on: false, range: 1 },
    eblOrigin: null,
    eblOriginCarried: false,
    eblOriginOffset: null,
    pi: Array.from({ length: 4 }, () => ({ on: false, bearing: 0, range: 1, ahead: null, astern: null })),
    navLines: [],
    navMarks: [],
    ctlName: "",
    route: [],
    routeLeg: 0,
    mob: null,
    coastOutline: false,
    areaMap: false,
    routeEdit: null,
    showRoutes: false,
    snapshots: [],
    comms: [],
    pmOn: false,
    hlOff: false,
    eblRelative: false,
    headingLost: false,
    ais: new AisSystem(),
    trailMode: "off",
    trailMinutes: 6,
    ringsOn: true,
    startUtcMs: Date.now(),
    showShadow: false,
    showNames: false,
    sternLine: false,
    antennaMark: false,
    antennaOffsetM: { ahead: 0, stbd: 0 },
    cursor: null,
    roc: null,
    advanceTo: null,
    onRocFinish: null,
    arpa: new ArpaSystem(world),
    arpaSelected: null,
    tgtLabels: new Set<string>(),
    arpaEx: null,
    aisDrawn: 0,
    recorder: null,
    pictures: [],
    nextPictureAt: 0,
    radarStandby: false,
  };
}

/** Advance the simulation and the antenna by wallDt seconds of real time. */
export function advance(app: AppState, wallDt: number, rng: () => number = Math.random): void {
  const dt = Math.min(Math.max(wallDt, 0), 0.1);
  app.wall += dt;
  const w = app.world;

  const advancing = app.advanceTo !== null;
  if (app.running || advancing) {
    let simDt = dt * (advancing ? 120 : app.timeScale);
    if (advancing && app.advanceTo! - w.time < simDt) simDt = Math.max(0, app.advanceTo! - w.time);
    const steps = Math.max(1, Math.ceil(simDt / 0.5));
    for (let i = 0; i < steps; i++) {
      const e0 = w.own.pos.e, n0 = w.own.pos.n;
      stepWorld(w, simDt / steps);
      // The other ships act on own ship when the instructor has asked them to (engine/traffic-rules.ts).
      stepTraffic(w, simDt / steps);
      // A frozen picture stays where it was on the screen: the echoes are carried along with own ship.
      if (w.sensors.pictureFrozen) for (const h of app.hits) h.hit.pos = { e: h.hit.pos.e + w.own.pos.e - e0, n: h.hit.pos.n + w.own.pos.n - n0 };
      // Speed input of the display's sea stabilisation: the speed set by hand, else the log (nothing when the log has failed).
      const as = app.arpa.settings;
      stepSpeedInput(w, app.display, simDt / steps, as.logMode === "manual" ? as.manualSpeedKn : app.arpa.logFailed ? 0 : logSpeed(w));
      updateTrueMotionOrigin(w, app.display);
      if (app.eblOrigin && app.eblOriginCarried && app.eblOriginOffset) app.eblOrigin = { e: w.own.pos.e + app.eblOriginOffset.e, n: w.own.pos.n + app.eblOriginOffset.n };
      // The radar's power state is in the world (engine/power.ts); off, warming up and standby all mean no picture.
      app.radarStandby = !radarTransmitting(w);
      if (app.radarStandby) app.arpa.settings.standby = true;
      if (!app.roc) app.arpa.step(w, rng);
      app.ais.step(w);
      const lastSnap = app.snapshots[app.snapshots.length - 1];
      if (!app.roc && (!lastSnap || w.time - lastSnap.time >= SNAPSHOT_INTERVAL_SEC)) {
        app.snapshots.push({ time: w.time, world: snapshotOf(w) });
        if (app.snapshots.length > 40) app.snapshots.shift();
      }
      if (app.route.length >= 2) app.routeLeg = advanceLeg(app.route, w.own.pos, Math.min(app.routeLeg, app.route.length - 2), 0);
      app.arpaEx?.step(w, app.arpa, { pi: app.pi, navLines: app.navLines.filter((l) => l.length >= 2).length, pmOn: app.pmOn, mobAt: app.mob?.time ?? null, routePoints: app.route.length, ctl: app.ctlName });
      app.recorder?.sample(w, app.roc ? null : app.arpa);
      // Trails are made from the radar picture: none while it is not being painted.
      if (!w.sensors.pictureFrozen && !radarSignalsLostText(w.sensors)) app.trails.sample(w, app.display);
      if (app.roc && app.roc.step(w)) {
        app.running = false;
        app.advanceTo = null;
        app.onRocFinish?.();
      }
    }
    if (advancing && app.advanceTo !== null && w.time >= app.advanceTo - 1e-6) {
      app.advanceTo = null;
      app.running = false;
    }
  }

  // A frozen picture is not updated: no new echoes, and the old ones do not fade (their age stands still).
  const frozen = !!w.sensors.pictureFrozen && !app.radarStandby;
  if (frozen) for (const h of app.hits) h.born += dt;
  const dA = app.radarStandby || frozen ? 0 : w.radar.rpm * 6 * dt;
  if (dA > 0) {
    // With a radar signal lost (video, sync, azimuth or heading marker) nothing is painted; what was there fades out.
    if (!radarSignalsLostText(w.sensors)) for (const h of scanWedge(w, app.sweep, app.sweep + dA, rng)) app.hits.push({ hit: h, born: app.wall });
    app.sweep = (app.sweep + dA) % 360;
  }
  const cutoff = app.wall - ECHO_LIFETIME_S;
  let i = 0;
  while (i < app.hits.length && app.hits[i]!.born < cutoff) i++;
  if (i > 0) app.hits.splice(0, i);
  if (app.hits.length > MAX_HITS) app.hits.splice(0, app.hits.length - MAX_HITS);
}

/** Changing the stabilisation or motion mode invalidates stored trails and recentres the picture. */
export function setDisplayMode(
  app: AppState,
  change: Partial<Pick<DisplayState, "orientation" | "motion" | "stabilisation">>,
): void {
  const d = app.display;
  // Head-up (unstabilised) cannot be used in true motion: the other mode follows the one just chosen.
  const settled = settleDisplayModes({ orientation: change.orientation ?? d.orientation, motion: change.motion ?? d.motion }, change.orientation !== undefined ? "orientation" : "motion");
  change = { ...change, ...settled };
  const motionChanged = change.motion !== undefined && change.motion !== d.motion;
  const stabChanged = change.stabilisation !== undefined && change.stabilisation !== d.stabilisation;
  const orientChanged = change.orientation !== undefined && change.orientation !== d.orientation;
  Object.assign(d, change);
  if (orientChanged && d.orientation === "course-up") d.courseUpRef = measuredHeading(app.world);
  if (motionChanged || stabChanged) {
    app.trails.clear();
    resetTrueMotionAhead(app.world, d);
  }
}

/** Manual true-motion reset (TM RESET): own ship is put back for the view ahead. Only trails of past echoes are dropped. */
export function resetTrueMotion(app: AppState): void {
  resetTrueMotionAhead(app.world, app.display);
  app.trails.clear();
}

export function resetCourseUp(app: AppState): void {
  app.display.courseUpRef = measuredHeading(app.world);
}

export function setRange(app: AppState, rangeNm: number): void {
  app.world.radar.controls.rangeNm = rangeNm;
  resetTrueMotionAhead(app.world, app.display);
}
