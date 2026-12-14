/**
 * Ship control unit: which controls of a USB game controller (a box with a wheel, a telegraph lever, a course knob
 * and push buttons, plugged in with no driver) work which ship control, and how a reading becomes an order.
 *
 * Makers number their axes and buttons in their own way, so nothing is assumed: each control is "learnt" once at
 * the display (SETTINGS, Ship control unit). The wheel is learnt at amidships, hard to port and hard to starboard;
 * the telegraph at each of its ten positions (a lever on one axis, or one button per position); the steering
 * selector at AUTO and at HAND; the push buttons by pressing them. What is learnt is kept in this browser.
 *
 * The figures here (how far a control must move to be found, how far past a boundary it must go to change the
 * order) are this simulator's own choices for reading hardware without flicker, not limits from any rule.
 */
import { TELEGRAPH } from "../core/shipmodel";
import { BLAST_TIMING, BlastTiming } from "../core/signals";

/** A game controller as the browser shows it: what the code needs of the Gamepad interface. */
export interface PadLike {
  id: string;
  index: number;
  axes: readonly number[];
  buttons: readonly { pressed: boolean }[];
}

/** Which controller: its name as the browser gives it, and which of the controllers with that name (0 = the first). */
export interface PadRef {
  id: string;
  nth: number;
}
export interface ButtonRef {
  pad: PadRef;
  button: number;
}
/** The wheel: its axis and the readings at hard to port, amidships and hard to starboard. */
export interface WheelCal {
  pad: PadRef;
  axis: number;
  port: number;
  mid: number;
  stbd: number;
}
/** The engine telegraph: one axis with the reading at each position, or one button per position (TELEGRAPH order). */
export type TelegraphCal = { pad: PadRef; axis: number; values: number[] } | { pad: PadRef; buttons: number[] };
/** The steering selector: one button, and which position it means when pressed. */
export interface ModeCal extends ButtonRef {
  pressedIs: "auto" | "hand";
}

export interface ShipPanelConfig {
  wheel?: WheelCal;
  telegraph?: TelegraphCal;
  mode?: ModeCal;
  courseUp?: ButtonRef;
  courseDown?: ButtonRef;
  courseSet?: ButtonRef;
  whistle?: ButtonRef;
  pump2?: ButtonRef;
  stop?: ButtonRef;
  /** The radar panel's knobs and buttons are on the same box: the radar uses its inputs that no ship control uses. */
  sharedWithRadar?: boolean;
}

export type ButtonControl = "courseUp" | "courseDown" | "courseSet" | "whistle" | "pump2" | "stop";
export type ShipControl = "wheel" | "telegraph" | "mode" | ButtonControl;

export const SHIP_CONTROLS: { id: ShipControl; label: string }[] = [
  { id: "wheel", label: "Wheel (hand steering)" },
  { id: "telegraph", label: "Engine telegraph" },
  { id: "mode", label: "Steering selector AUTO / HAND" },
  { id: "courseUp", label: "Autopilot course knob: one click clockwise (to starboard)" },
  { id: "courseDown", label: "Autopilot course knob: one click anticlockwise (to port)" },
  { id: "courseSet", label: "Autopilot course knob: push (steer the course set)" },
  { id: "whistle", label: "Whistle (sounds while held)" },
  { id: "pump2", label: "Steering pump 2 on / off" },
  { id: "stop", label: "Emergency stop of the exercise" },
];
export const isButtonControl = (c: ShipControl): c is ButtonControl => c !== "wheel" && c !== "telegraph" && c !== "mode";

/** Hand steering limit, degrees each side (the hand steering scale's). */
export const HAND_RUDDER_MAX_DEG = 35;
/** The wheel must move this far (degrees of rudder) past the last order before the order changes. */
export const WHEEL_HYSTERESIS_DEG = 0.75;
/** The telegraph lever must go this share of the gap between two positions past their half-way point to change position. */
export const TELEGRAPH_HYSTERESIS = 0.2;
/** When the wheel is learnt, each side must move at least this much of the axis (whose travel is -1 to +1). */
export const WHEEL_MIN_SIDE = 0.2;
/** When the telegraph is learnt on an axis, each position must read at least this much beyond the one before. */
export const TELEGRAPH_MIN_STEP = 0.01;

// ------------------------------------------------------------------ controllers and snapshots

export const padKey = (r: PadRef): string => `${r.id}#${r.nth}`;
const sameRef = (a: PadRef, b: PadRef): boolean => a.id === b.id && a.nth === b.nth;

/** The reference of each controller (in the order given, which should be the browser's index order). */
export function padRefs(pads: readonly Pick<PadLike, "id">[]): PadRef[] {
  const seen = new Map<string, number>();
  return pads.map((p) => {
    const nth = seen.get(p.id) ?? 0;
    seen.set(p.id, nth + 1);
    return { id: p.id, nth };
  });
}

/** Every controller's axes and buttons at one moment. */
export interface PadState {
  ref: PadRef;
  axes: number[];
  buttons: boolean[];
}
export type Snapshot = PadState[];

/** A snapshot of the controllers, in index order. */
export function snapshot(pads: readonly PadLike[]): Snapshot {
  const sorted = [...pads].sort((a, b) => a.index - b.index);
  const refs = padRefs(sorted);
  return sorted.map((p, i) => ({ ref: refs[i]!, axes: [...p.axes], buttons: p.buttons.map((b) => b.pressed) }));
}

const stateOf = (s: Snapshot, ref: PadRef): PadState | undefined => s.find((p) => sameRef(p.ref, ref));

/** Buttons pressed in `now` that were not pressed in `prev` (a controller missing from `prev` gives none). */
export function risingEdges(prev: Snapshot, now: Snapshot): ButtonRef[] {
  const out: ButtonRef[] = [];
  for (const p of now) {
    const q = stateOf(prev, p.ref);
    if (!q) continue;
    p.buttons.forEach((b, i) => {
      if (b && !(q.buttons[i] ?? false)) out.push({ pad: p.ref, button: i });
    });
  }
  return out;
}

// ------------------------------------------------------------------ the wheel

/** Rudder angle for a reading of the wheel's axis, degrees (minus is port): straight lines from hard to port through amidships to hard to starboard. */
export function wheelAngle(v: number, cal: WheelCal, maxDeg = HAND_RUDDER_MAX_DEG): number {
  const x = v - cal.mid;
  const s = cal.stbd - cal.mid;
  const p = cal.port - cal.mid;
  let a = 0;
  if (x * s > 0) a = (maxDeg * x) / s;
  else if (x * p > 0) a = (-maxDeg * x) / p;
  return Math.max(-maxDeg, Math.min(maxDeg, a));
}

/** Whole degrees, halves away from amidships, so that port and starboard are treated alike. */
const roundDeg = (a: number): number => Math.sign(a) * Math.round(Math.abs(a));

/**
 * The rudder order (whole degrees) for a reading of the wheel. The last order (`prev`) is kept until the wheel has
 * moved more than WHEEL_HYSTERESIS_DEG from it, so that a reading on the edge between two degrees does not flicker.
 */
export function wheelOrder(v: number, cal: WheelCal, prev: number | null, maxDeg = HAND_RUDDER_MAX_DEG): number {
  const a = wheelAngle(v, cal, maxDeg);
  if (prev !== null && Math.abs(a - prev) <= WHEEL_HYSTERESIS_DEG) return prev;
  return roundDeg(a);
}

/** Learn the wheel from snapshots at amidships, hard to port and hard to starboard: the axis that moved most both ways. */
export function learnWheel(mid: Snapshot, port: Snapshot, stbd: Snapshot): WheelCal | string {
  let best: WheelCal | null = null;
  let bestScore = 0;
  for (const m of mid) {
    const p = stateOf(port, m.ref);
    const s = stateOf(stbd, m.ref);
    if (!p || !s) continue;
    m.axes.forEach((mv, i) => {
      const pv = p.axes[i];
      const sv = s.axes[i];
      if (pv === undefined || sv === undefined) return;
      const dp = pv - mv;
      const ds = sv - mv;
      if (dp * ds >= 0 || Math.abs(dp) < WHEEL_MIN_SIDE || Math.abs(ds) < WHEEL_MIN_SIDE) return;
      const score = Math.abs(dp) + Math.abs(ds);
      if (score > bestScore) {
        bestScore = score;
        best = { pad: m.ref, axis: i, port: pv, mid: mv, stbd: sv };
      }
    });
  }
  return best ?? "No knob or lever moved both ways from amidships. Check that the box is plugged in, then try again: amidships, hard to port, hard to starboard.";
}

// ------------------------------------------------------------------ the engine telegraph

/**
 * The telegraph position (index in TELEGRAPH) for a reading of the lever's axis: the nearest learnt position. To go
 * to the next position the lever must pass the half-way point between the two by TELEGRAPH_HYSTERESIS of the gap,
 * so that a lever resting between two detents does not flicker. A move of more than one position is taken at once.
 */
export function telegraphFromAxis(v: number, values: readonly number[], prev: number | null): number {
  let best = 0;
  for (let i = 1; i < values.length; i++) if (Math.abs(v - values[i]!) < Math.abs(v - values[best]!)) best = i;
  if (prev === null || best === prev || Math.abs(best - prev) > 1 || prev >= values.length) return best;
  const a = values[prev]!;
  const b = values[best]!;
  const past = (v - (a + b) / 2) * Math.sign(b - a);
  return past >= TELEGRAPH_HYSTERESIS * Math.abs(b - a) ? best : prev;
}

/** The telegraph position whose button is pressed, or null when none is (the lever between two positions). */
export function telegraphFromButtons(pressed: readonly boolean[], buttons: readonly number[]): number | null {
  const i = buttons.findIndex((b) => pressed[b] === true);
  return i < 0 ? null : i;
}

/**
 * Learn the telegraph from a snapshot at each position, FULL ASTERN to SEA FULL. One button per position: each
 * position has a button pressed there and at no other position (all on one controller). Otherwise one axis: the
 * axis whose readings rise (or fall) through all the positions, by at least TELEGRAPH_MIN_STEP each, over the
 * widest range.
 */
export function learnTelegraph(steps: readonly Snapshot[]): TelegraphCal | string {
  if (steps.length !== TELEGRAPH.length) return `The telegraph is learnt at all ${TELEGRAPH.length} positions.`;
  const first = steps[0]!;
  // One button per position.
  for (const p of first) {
    const states = steps.map((s) => stateOf(s, p.ref));
    if (states.some((s) => !s)) continue;
    const buttons: number[] = [];
    for (let i = 0; i < steps.length; i++) {
      const own = states[i]!.buttons.findIndex((b, k) => b && states.every((o, j) => j === i || !(o!.buttons[k] ?? false)));
      if (own < 0) break;
      buttons.push(own);
    }
    if (buttons.length === steps.length && new Set(buttons).size === buttons.length) return { pad: p.ref, buttons };
  }
  // One axis.
  let best: TelegraphCal | null = null;
  let bestSpan = 0;
  for (const p of first) {
    const states = steps.map((s) => stateOf(s, p.ref));
    if (states.some((s) => !s)) continue;
    p.axes.forEach((_, k) => {
      const values = states.map((s) => s!.axes[k]);
      if (values.some((v) => v === undefined)) return;
      const vs = values as number[];
      const dir = Math.sign(vs[1]! - vs[0]!);
      if (dir === 0) return;
      for (let i = 1; i < vs.length; i++) if ((vs[i]! - vs[i - 1]!) * dir < TELEGRAPH_MIN_STEP) return;
      const span = Math.abs(vs[vs.length - 1]! - vs[0]!);
      if (span > bestSpan) {
        bestSpan = span;
        best = { pad: p.ref, axis: k, values: vs };
      }
    });
  }
  return best ?? "The lever did not give a reading of its own at each position (no axis rose or fell through all of them, and no button belonged to each). Try again, putting the lever firmly in each position.";
}

// ------------------------------------------------------------------ the steering selector

/** Learn the selector from snapshots at AUTO and at HAND: the first button that differs between the two. */
export function learnMode(auto: Snapshot, hand: Snapshot): ModeCal | string {
  for (const a of auto) {
    const h = stateOf(hand, a.ref);
    if (!h) continue;
    const n = Math.max(a.buttons.length, h.buttons.length);
    for (let i = 0; i < n; i++) {
      const pa = a.buttons[i] ?? false;
      if (pa !== (h.buttons[i] ?? false)) return { pad: a.ref, button: i, pressedIs: pa ? "auto" : "hand" };
    }
  }
  return "No button changed between AUTO and HAND. Check that the selector is wired to the box, then try again.";
}

export const modeOf = (pressed: boolean, cal: ModeCal): "auto" | "hand" => (pressed === (cal.pressedIs === "auto") ? "auto" : "hand");

// ------------------------------------------------------------------ what is in use

/** Keys of the inputs the ship controls use: `${padKey}|a${axis}` and `${padKey}|b${button}`; and the controllers. */
export interface Claims {
  inputs: Set<string>;
  pads: Set<string>;
}

function inputsOf(cfg: ShipPanelConfig, c: ShipControl): string[] {
  if (c === "wheel") return cfg.wheel ? [`${padKey(cfg.wheel.pad)}|a${cfg.wheel.axis}`] : [];
  if (c === "telegraph") {
    const t = cfg.telegraph;
    if (!t) return [];
    return "axis" in t ? [`${padKey(t.pad)}|a${t.axis}`] : t.buttons.map((b) => `${padKey(t.pad)}|b${b}`);
  }
  const r = cfg[c];
  return r ? [`${padKey(r.pad)}|b${r.button}`] : [];
}
const padOf = (cfg: ShipPanelConfig, c: ShipControl): PadRef | null => cfg[c]?.pad ?? null;

export function claims(cfg: ShipPanelConfig): Claims {
  const inputs = new Set<string>();
  const pads = new Set<string>();
  for (const { id } of SHIP_CONTROLS) {
    for (const k of inputsOf(cfg, id)) inputs.add(k);
    const p = padOf(cfg, id);
    if (p) pads.add(padKey(p));
  }
  return { inputs, pads };
}

/**
 * Put a newly learnt control into the settings. Any other control that used one of its inputs is forgotten (one
 * input never works two controls); their names are returned so that the person setting up can be told.
 */
export function withControl(cfg: ShipPanelConfig, c: ShipControl, value: NonNullable<ShipPanelConfig[ShipControl]>): { cfg: ShipPanelConfig; dropped: ShipControl[] } {
  const out: ShipPanelConfig = { ...cfg };
  (out as Record<string, unknown>)[c] = value;
  const mine = new Set(inputsOf(out, c));
  const dropped: ShipControl[] = [];
  for (const { id } of SHIP_CONTROLS) {
    if (id === c) continue;
    if (inputsOf(out, id).some((k) => mine.has(k))) {
      delete out[id];
      dropped.push(id);
    }
  }
  return { cfg: out, dropped };
}

/** Settings read from storage, kept only where they have the right shape (anything else is dropped). */
export function cleanConfig(x: unknown): ShipPanelConfig {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  const ref = (v: unknown): PadRef | null => {
    const r = v as Partial<PadRef> | null;
    return r && typeof r.id === "string" && Number.isInteger(r.nth) && r.nth! >= 0 ? { id: r.id, nth: r.nth! } : null;
  };
  const idx = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 256;
  const out: ShipPanelConfig = {};
  const w = o["wheel"] as Partial<WheelCal> | undefined;
  if (w && ref(w.pad) && idx(w.axis) && isNum(w.port) && isNum(w.mid) && isNum(w.stbd) && (w.port - w.mid) * (w.stbd - w.mid) < 0) {
    out.wheel = { pad: ref(w.pad)!, axis: w.axis, port: w.port, mid: w.mid, stbd: w.stbd };
  }
  const t = o["telegraph"] as { pad?: unknown; axis?: unknown; values?: unknown; buttons?: unknown } | undefined;
  if (t && ref(t.pad)) {
    if (idx(t.axis) && Array.isArray(t.values) && t.values.length === TELEGRAPH.length && t.values.every(isNum)) out.telegraph = { pad: ref(t.pad)!, axis: t.axis, values: [...t.values] };
    else if (Array.isArray(t.buttons) && t.buttons.length === TELEGRAPH.length && t.buttons.every(idx)) out.telegraph = { pad: ref(t.pad)!, buttons: [...t.buttons] };
  }
  const m = o["mode"] as Partial<ModeCal> | undefined;
  if (m && ref(m.pad) && idx(m.button) && (m.pressedIs === "auto" || m.pressedIs === "hand")) out.mode = { pad: ref(m.pad)!, button: m.button, pressedIs: m.pressedIs };
  for (const c of ["courseUp", "courseDown", "courseSet", "whistle", "pump2", "stop"] as const) {
    const b = o[c] as Partial<ButtonRef> | undefined;
    if (b && ref(b.pad) && idx(b.button)) out[c] = { pad: ref(b.pad)!, button: b.button };
  }
  if (o["sharedWithRadar"] === true) out.sharedWithRadar = true;
  return out;
}

// ------------------------------------------------------------------ the whistle key

/**
 * Times the presses of a whistle key and gathers the blasts into one signal, once the key has been left alone for
 * the timing's end gap after the last blast. Times are seconds on any steady clock.
 */
export class BlastTimer {
  private downAt: number | null = null;
  private blasts: number[] = [];
  private lastUpAt = 0;
  constructor(private readonly t: BlastTiming = BLAST_TIMING) {}
  /** The key went down. */
  press(at: number): void {
    if (this.downAt === null) this.downAt = at;
  }
  /** The key came up: a blast, unless it was too short to be one (the switch bouncing). */
  release(at: number): void {
    if (this.downAt === null) return;
    const len = at - this.downAt;
    this.downAt = null;
    if (len >= this.t.minBlastS) {
      this.blasts.push(len);
      this.lastUpAt = at;
    }
  }
  /** Whether the key is down now. */
  sounding(): boolean {
    return this.downAt !== null;
  }
  /** The blast lengths of a finished signal, once; null while the key is down, nothing was blown, or the gap is not over yet. */
  due(at: number): number[] | null {
    if (this.downAt !== null || this.blasts.length === 0 || at - this.lastUpAt < this.t.endGapS) return null;
    const b = this.blasts;
    this.blasts = [];
    return b;
  }
}
