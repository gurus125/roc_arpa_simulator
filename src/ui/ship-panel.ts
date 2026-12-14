import { Store } from "../train/index";
import { TELEGRAPH } from "../core/shipmodel";
import { SignalId, recogniseBlasts } from "../core/signals";
import { byId, esc, query } from "./dom";
import { SHIP_KEY_ACTIONS } from "./panel-map";
import { startBlast, stopBlast } from "./whistle";
import {
  BlastTimer, ButtonRef, Claims, PadRef, PadState, SHIP_CONTROLS, ShipControl, ShipPanelConfig, Snapshot, claims, cleanConfig,
  isButtonControl, learnMode, learnTelegraph, learnWheel, modeOf, padKey, risingEdges, snapshot, telegraphFromAxis,
  telegraphFromButtons, wheelOrder, withControl,
} from "./ship-panel-map";

/**
 * The ship control unit: a box with a wheel, an engine telegraph, a course knob and push buttons, plugged in as a
 * USB game controller. Its controls work the same screen controls as the mouse does (hand steering scale, telegraph
 * keys, autopilot course, AUTOPILOT / HAND STEERING, PUMP 2), so the simulation, the record and the marking see no
 * difference. Each control is learnt once under SETTINGS (see ship-panel-map.ts).
 *
 *  - The wheel works in hand steering. It takes over from the screen keys when it moves, and on going over to hand
 *    steering the rudder order goes at once to the wheel's angle, as on a ship.
 *  - The telegraph lever takes over when it moves to another position.
 *  - The course knob: with a push learnt (or a key set for it), turning it sets a course that the push then
 *    steers; without one, each click changes the autopilot course at once. It does nothing in hand steering.
 *  - The whistle sounds while its button is held; the blasts are read as a signal once it has been let go for long
 *    enough (core/signals.ts, BLAST_TIMING: placeholders) and written in the record like a signal key.
 *  - The emergency stop stops the exercise on this display, as PAUSE does.
 */
export interface ShipPanelHooks {
  /** The game controllers connected now (gamepads.ts). */
  pads: () => Gamepad[];
  /** The pitch of own ship's whistle, Hz. */
  whistleHz: () => number;
  /** Blasts given on the whistle key: the signal they make (null: none) and what they were. */
  signal: (id: SignalId | null, text: string) => void;
  /** The emergency stop. */
  stop: () => void;
}

export interface ShipPanel {
  /** Read the boxes (often: a knob's click is a short press). */
  tick: () => void;
  /** A ship control's key from a box that acts as a keyboard; true when it is one. */
  act: (id: string, down: boolean) => boolean;
  /** The inputs the ship controls use, for the radar panel to leave alone. */
  claims: () => Claims & { shared: boolean };
  /** True while a control is being learnt. */
  learning: () => boolean;
}

interface Learning {
  control: ShipControl;
  /** What to do at each position (none for a button: it is learnt by pressing it). */
  steps: string[];
  snaps: Snapshot[];
}

const pad3 = (x: number): string => String(((Math.round(x) % 360) + 360) % 360).padStart(3, "0");
const padName = (r: PadRef): string => `"${r.id.length > 48 ? `${r.id.slice(0, 46)}…` : r.id}"${r.nth > 0 ? ` (box ${r.nth + 1} of that name)` : ""}`;
const rudderText = (deg: number): string => (deg === 0 ? "amidships" : `${deg < 0 ? "port" : "starboard"} ${Math.abs(deg)}°`);
const KEY_ACTIONS: ReadonlySet<string> = new Set(SHIP_KEY_ACTIONS);
const STEPS: Partial<Record<ShipControl, string[]>> = {
  wheel: ["Put the wheel amidships (on its centre mark).", "Turn the wheel hard to port.", "Turn the wheel hard to starboard."],
  telegraph: TELEGRAPH.map((t) => `Put the telegraph lever firmly at ${t.label}.`),
  mode: ["Set the steering selector to AUTO.", "Set the steering selector to HAND."],
};

export function initShipPanel(store: Store, hooks: ShipPanelHooks): ShipPanel {
  let cfg: ShipPanelConfig = cleanConfig(store.data.shipPanel);
  let cl: Claims = claims(cfg);

  // ---- what the box reads, and what it last did
  let prev = new Map<string, PadState>();
  let lastSnap: Snapshot = [];
  let wheelPrev: number | null = null;
  let telPrev: number | null = null;
  let lastHand = false;
  let preset: number | null = null;
  let padWhistleDown = false;
  const blasts = new BlastTimer();
  let learning: Learning | null = null;

  const seconds = (): number => performance.now() / 1000;
  const isHand = (): boolean => byId("steerHand")?.classList.contains("on") ?? false;
  /** Set a screen control as a person would, so that the page applies it. */
  const setRange = (id: string, v: number): void => {
    const el = byId<HTMLInputElement>(id);
    if (!el || Number(el.value) === v) return;
    el.value = String(v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const course = (): number => Number(byId<HTMLInputElement>("ordCourse")?.value ?? 0);
  const pushable = (): boolean => !!cfg.courseSet || !!store.data.panelKeys["courseSet"];
  const showPreset = (): void => {
    const el = byId("apPreset");
    if (!el) return;
    el.hidden = preset === null;
    el.textContent = preset === null ? "" : `Course knob: ${pad3(preset)}° set. Push the knob to steer it.`;
  };
  const knob = (d: number): void => {
    if (isHand()) return; // the autopilot is off
    const next = (((preset ?? course()) + d) % 360 + 360) % 360;
    if (pushable()) {
      preset = next;
      showPreset();
    } else setRange("ordCourse", next);
  };
  const push = (): void => {
    if (preset === null || isHand()) return;
    setRange("ordCourse", preset);
    preset = null;
    showPreset();
  };
  const mode = (hand: boolean): void => {
    if (hand !== isHand()) byId(hand ? "steerHand" : "steerAuto")?.click();
  };
  const pump = (): void => query<HTMLElement>('#teleKeys button[data-u="2"]')?.click();
  const telegraph = (i: number): void => {
    const k = TELEGRAPH[i]?.key;
    if (k) query<HTMLElement>(`#telegraph button[data-k="${k}"]`)?.click();
  };
  const whistle = (down: boolean): void => {
    if (down) {
      if (blasts.sounding()) return;
      blasts.press(seconds());
      startBlast(hooks.whistleHz());
    } else {
      if (!blasts.sounding()) return;
      blasts.release(seconds());
      stopBlast();
    }
  };

  // ---- keys of a box that acts as a keyboard
  const act = (id: string, down: boolean): boolean => {
    if (!KEY_ACTIONS.has(id)) return false;
    if (learning) return true;
    if (id === "whistle") {
      whistle(down);
      return true;
    }
    if (!down) return true;
    if (id === "courseUp") knob(1);
    else if (id === "courseDown") knob(-1);
    else if (id === "courseSet") push();
    else if (id === "modeAuto") mode(false);
    else if (id === "modeHand") mode(true);
    else if (id === "pump2") pump();
    else if (id === "stop") hooks.stop();
    return true;
  };

  // ---- reading the boxes
  const tick = (): void => {
    const snap = snapshot(hooks.pads());
    const map = new Map(snap.map((p) => [padKey(p.ref), p]));
    if (learning) {
      if (isButtonControl(learning.control)) {
        const edge = risingEdges(lastSnap, snap)[0];
        if (edge) finishLearning(learning.control, edge);
      }
    } else {
      const hand = isHand();
      // The wheel.
      if (cfg.wheel) {
        const v = map.get(padKey(cfg.wheel.pad))?.axes[cfg.wheel.axis];
        if (v !== undefined) {
          const order = wheelOrder(v, cfg.wheel, wheelPrev);
          if (hand && (order !== wheelPrev || !lastHand)) setRange("helm", order);
          wheelPrev = order;
        }
      }
      lastHand = hand;
      if (hand && preset !== null) {
        preset = null;
        showPreset();
      }
      // The telegraph.
      const tc = cfg.telegraph;
      const ts = tc ? map.get(padKey(tc.pad)) : undefined;
      if (tc && ts) {
        const v = "axis" in tc ? ts.axes[tc.axis] : undefined;
        const pos = "axis" in tc ? (v === undefined ? null : telegraphFromAxis(v, tc.values, telPrev)) : telegraphFromButtons(ts.buttons, tc.buttons);
        if (pos !== null && pos !== telPrev) {
          if (telPrev !== null) telegraph(pos);
          telPrev = pos;
        }
      }
      // Buttons: what changed since the last reading.
      const edge = (r: ButtonRef | undefined): -1 | 0 | 1 => {
        if (!r) return 0;
        const a = prev.get(padKey(r.pad));
        const b = map.get(padKey(r.pad));
        if (!a || !b) return 0;
        const x = a.buttons[r.button] ?? false;
        const y = b.buttons[r.button] ?? false;
        return x === y ? 0 : y ? 1 : -1;
      };
      if (edge(cfg.courseUp) === 1) knob(1);
      if (edge(cfg.courseDown) === 1) knob(-1);
      if (edge(cfg.courseSet) === 1) push();
      if (cfg.mode) {
        const e = edge(cfg.mode);
        if (e !== 0) mode(modeOf(e === 1, cfg.mode) === "hand");
      }
      const we = edge(cfg.whistle);
      if (we === 1) {
        padWhistleDown = true;
        whistle(true);
      } else if (we === -1 || (padWhistleDown && cfg.whistle && !map.has(padKey(cfg.whistle.pad)))) {
        // Let go, or the box unplugged while the whistle was sounding.
        padWhistleDown = false;
        whistle(false);
      }
      if (edge(cfg.pump2) === 1) pump();
      if (edge(cfg.stop) === 1) hooks.stop();
    }
    const done = blasts.due(seconds());
    if (done) {
      const h = recogniseBlasts(done);
      hooks.signal(h.id, h.text);
    }
    prev = map;
    lastSnap = snap;
    live(snap);
  };

  // ---- setting up, under SETTINGS
  const msg = (text: string): void => {
    const el = byId("spMsg");
    if (el) el.textContent = text;
  };
  const save = (next: ShipPanelConfig): void => {
    cfg = next;
    cl = claims(cfg);
    store.data.shipPanel = cfg;
    store.save();
    wheelPrev = null;
    telPrev = null;
    draw();
  };
  const label = (c: ShipControl): string => SHIP_CONTROLS.find((x) => x.id === c)!.label;
  /** The input a control was learnt on, without the box ("axis 3", "button 4"). */
  const inputOf = (c: ShipControl): string => {
    if (c === "wheel") return cfg.wheel ? `axis ${cfg.wheel.axis + 1}` : "";
    if (c === "telegraph") {
      const t = cfg.telegraph;
      if (!t) return "";
      return "axis" in t ? `axis ${t.axis + 1}` : `buttons ${t.buttons.map((b) => b + 1).join(", ")}`;
    }
    const r = cfg[c] as ButtonRef | undefined;
    return r ? `button ${r.button + 1}` : "";
  };
  const padOf = (c: ShipControl): PadRef | undefined => (c === "wheel" ? cfg.wheel?.pad : c === "telegraph" ? cfg.telegraph?.pad : cfg[c]?.pad);
  const modeNote = (c: ShipControl): string => (c === "mode" && cfg.mode ? `, pressed = ${cfg.mode.pressedIs.toUpperCase()}` : "");
  /** In full, with the box's name: for messages and the table's tooltip. */
  const learntAs = (c: ShipControl): string => {
    const ref = padOf(c);
    return ref ? `${inputOf(c)} of ${padName(ref)}${modeNote(c)}` : "";
  };
  /** Short, for the table: the box by its number in the "Connected" line above it. */
  const learntShort = (c: ShipControl): string => {
    const ref = padOf(c);
    if (!ref) return "";
    const i = lastSnap.findIndex((p) => padKey(p.ref) === padKey(ref));
    const box = i >= 0 ? `box ${i + 1}` : `${padName(ref)}, not connected`;
    return `${inputOf(c)}, ${box}${modeNote(c)}`;
  };
  /** Fills the "Learnt as" cells; again whenever the boxes connected change, as the numbers may. */
  const drawLearnt = (): void => {
    const table = byId("spRows");
    if (!table) return;
    for (const { id } of SHIP_CONTROLS) {
      const cell = table.querySelector<HTMLElement>(`td[data-as="${id}"]`);
      if (!cell) continue;
      const short = learntShort(id);
      cell.textContent = short || "not learnt";
      cell.title = short ? learntAs(id) : "";
    }
  };
  /** What a control reads now, for checking each one at commissioning. */
  const reading = (c: ShipControl, map: Map<string, PadState>): string => {
    const ref = padOf(c);
    if (!ref) return "";
    const s = map.get(padKey(ref));
    if (!s) return "not connected";
    if (c === "wheel" && cfg.wheel) {
      const v = s.axes[cfg.wheel.axis];
      return v === undefined ? "?" : rudderText(wheelOrder(v, cfg.wheel, null));
    }
    if (c === "telegraph" && cfg.telegraph) {
      const t = cfg.telegraph;
      const pos = "axis" in t ? (s.axes[t.axis] === undefined ? null : telegraphFromAxis(s.axes[t.axis]!, t.values, null)) : telegraphFromButtons(s.buttons, t.buttons);
      return pos === null ? "between positions" : TELEGRAPH[pos]!.label;
    }
    if (c === "mode" && cfg.mode) return modeOf(s.buttons[cfg.mode.button] ?? false, cfg.mode).toUpperCase();
    const r = cfg[c as keyof ShipPanelConfig] as ButtonRef | undefined;
    return r && (s.buttons[r.button] ?? false) ? "PRESSED" : "-";
  };
  let padsSig = "";
  let liveAt = 0;
  const live = (snap: Snapshot): void => {
    const now = performance.now();
    if (now - liveAt < 100) return;
    liveAt = now;
    const sig = snap.length === 0
      ? "No game controller found. A box is found when it is plugged in and one of its buttons is pressed."
      : `Connected: ${snap.map((p, i) => `${i + 1}. ${padName(p.ref)}, ${p.axes.length} axes, ${p.buttons.length} buttons`).join("; ")}.`;
    if (sig !== padsSig) {
      padsSig = sig;
      const el = byId("spPads");
      if (el) el.textContent = sig;
      drawLearnt();
    }
    const table = byId("spRows");
    if (!table || table.offsetParent === null) return; // SETTINGS not shown
    const map = new Map(snap.map((p) => [padKey(p.ref), p]));
    for (const { id } of SHIP_CONTROLS) {
      const cell = table.querySelector<HTMLElement>(`td[data-now="${id}"]`);
      const t = reading(id, map);
      if (cell && cell.textContent !== t) cell.textContent = t;
    }
  };
  const draw = (): void => {
    const table = byId("spRows");
    if (table) {
      table.innerHTML = SHIP_CONTROLS.map(({ id }) => {
        const as = padOf(id) !== undefined;
        return `<tr><td>${esc(label(id))}</td><td class="small" data-as="${id}"></td><td class="val" data-now="${id}"></td>` +
          `<td><button data-sp-learn="${id}">LEARN</button>${as ? ` <button data-sp-forget="${id}">FORGET</button>` : ""}</td></tr>`;
      }).join("");
      drawLearnt();
    }
    const shared = byId<HTMLInputElement>("spShared");
    if (shared) shared.checked = cfg.sharedWithRadar === true;
    const box = byId("spLearn");
    if (box) box.hidden = learning === null;
    const step = byId("spStep");
    const rec = byId("spRecord");
    if (learning && step) {
      const n = learning.steps.length;
      step.textContent = n === 0
        ? `${label(learning.control)}: press it now${learning.control === "courseUp" || learning.control === "courseDown" ? " (turn the knob one click that way)" : ""}. CANCEL to stop.`
        : `${label(learning.control)}, step ${learning.snaps.length + 1} of ${n}: ${learning.steps[learning.snaps.length]} Then press RECORD THIS POSITION.`;
    }
    if (rec) rec.hidden = !learning || learning.steps.length === 0;
    padsSig = "";
    liveAt = 0;
  };
  const startLearning = (c: ShipControl): void => {
    if (lastSnap.length === 0) {
      msg("No game controller found. Plug the box in and press one of its buttons (the browser shows a box only after that), then press LEARN again.");
      return;
    }
    if (blasts.sounding()) whistle(false);
    learning = { control: c, steps: STEPS[c] ?? [], snaps: [] };
    msg("");
    draw();
    byId("spLearn")?.scrollIntoView({ block: "nearest" });
  };
  const finishLearning = (c: ShipControl, value: NonNullable<ShipPanelConfig[ShipControl]> | string): void => {
    learning = null;
    if (typeof value === "string") {
      msg(`${label(c)}: not learnt. ${value}`);
      draw();
      return;
    }
    const r = withControl(cfg, c, value);
    save(r.cfg);
    const lost = r.dropped.map((d) => label(d)).join("; ");
    msg(`${label(c)}: learnt as ${learntAs(c)}.${lost ? ` It uses an input that was set for: ${lost}. That has been forgotten; learn it again on another input.` : ""}`);
  };
  const record = (): void => {
    if (!learning || learning.steps.length === 0) return;
    learning.snaps.push(lastSnap.map((p) => ({ ref: p.ref, axes: [...p.axes], buttons: [...p.buttons] })));
    if (learning.snaps.length < learning.steps.length) {
      draw();
      return;
    }
    const { control, snaps } = learning;
    const result = control === "wheel" ? learnWheel(snaps[0]!, snaps[1]!, snaps[2]!) : control === "telegraph" ? learnTelegraph(snaps) : learnMode(snaps[0]!, snaps[1]!);
    finishLearning(control, result);
  };

  byId("spRows")?.addEventListener("click", (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>("button");
    if (!b) return;
    const learn = b.dataset["spLearn"] as ShipControl | undefined;
    const forget = b.dataset["spForget"] as ShipControl | undefined;
    if (learn) startLearning(learn);
    else if (forget) {
      const next = { ...cfg };
      delete next[forget];
      save(next);
      msg(`${label(forget)}: forgotten.`);
    }
  });
  byId("spRecord")?.addEventListener("click", record);
  byId("spCancel")?.addEventListener("click", () => {
    learning = null;
    msg("Nothing changed.");
    draw();
  });
  byId("spShared")?.addEventListener("change", () => {
    const next = { ...cfg };
    if (byId<HTMLInputElement>("spShared")?.checked) next.sharedWithRadar = true;
    else delete next.sharedWithRadar;
    save(next);
  });
  byId("spForgetAll")?.addEventListener("click", () => {
    if (!window.confirm("Forget every ship control learnt on this display?")) return;
    learning = null;
    save({});
    msg("All ship controls forgotten.");
  });
  draw();

  return {
    tick,
    act,
    claims: () => ({ ...cl, shared: cfg.sharedWithRadar === true }),
    learning: () => learning !== null,
  };
}
