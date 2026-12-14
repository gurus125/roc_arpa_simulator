import { describe, expect, it } from "vitest";
import {
  BlastTimer, Snapshot, TelegraphCal, WheelCal, claims, cleanConfig, learnMode, learnTelegraph, learnWheel, modeOf, padRefs,
  risingEdges, snapshot, telegraphFromAxis, telegraphFromButtons, wheelAngle, wheelOrder, withControl,
} from "../src/ui/ship-panel-map";
import { TELEGRAPH } from "../src/core/shipmodel";
import { blastKind, recogniseBlasts } from "../src/core/signals";

// Expected values below are worked by hand from the definitions (straight-line wheel, nearest telegraph position
// with a 20% band past half-way, Rule 32 blast lengths), not taken from the functions.

const A = { id: "Box", nth: 0 };
const B = { id: "Lever", nth: 0 };
const pad = (ref: { id: string; nth: number }, axes: number[], buttons: boolean[] = []) => ({ ref, axes, buttons });

describe("ship control unit: the wheel", () => {
  const cal: WheelCal = { pad: A, axis: 0, port: -0.9, mid: 0.02, stbd: 0.95 };
  it("amidships is 0, hard over each way is 35, half way is half the angle", () => {
    expect(wheelAngle(0.02, cal)).toBe(0);
    expect(wheelAngle(0.95, cal)).toBeCloseTo(35, 9);
    expect(wheelAngle(-0.9, cal)).toBeCloseTo(-35, 9);
    // (0.485 - 0.02) / (0.95 - 0.02) = 0.465 / 0.93 = 0.5 of starboard: 17.5
    expect(wheelAngle(0.485, cal)).toBeCloseTo(17.5, 9);
    // (-0.44 - 0.02) / (-0.9 - 0.02) = -0.46 / -0.92 = 0.5 of port: -17.5
    expect(wheelAngle(-0.44, cal)).toBeCloseTo(-17.5, 9);
    expect(wheelAngle(1, cal)).toBe(35);
    expect(wheelAngle(-1, cal)).toBe(-35);
  });
  it("a wheel wired the other way round still gives starboard when turned to starboard", () => {
    const rev: WheelCal = { pad: A, axis: 0, port: 0.8, mid: 0, stbd: -0.8 };
    expect(wheelAngle(-0.4, rev)).toBeCloseTo(17.5, 9); // half way to starboard
    expect(wheelAngle(0.2, rev)).toBeCloseTo(-8.75, 9); // a quarter of the way to port: 35 x 0.25
  });
  it("the order is in whole degrees, port and starboard alike, and does not flicker on the edge of a degree", () => {
    const c: WheelCal = { pad: A, axis: 0, port: -1, mid: 0, stbd: 1 }; // 35 degrees per unit
    expect(wheelOrder(0.3, c, null)).toBe(11); // 10.5 -> 11
    expect(wheelOrder(-0.3, c, null)).toBe(-11); // -10.5 -> -11, not -10
    expect(wheelOrder(0.3, c, 10)).toBe(10); // 10.5 is within 0.75 of 10
    expect(wheelOrder(0.31, c, 10)).toBe(11); // 10.85 is 0.85 past 10
    expect(wheelOrder(0.265, c, 10)).toBe(10); // 9.275 is within 0.75
    expect(wheelOrder(0.26, c, 10)).toBe(9); // 9.1 is 0.9 below
    expect(wheelOrder(0.02, c, 0)).toBe(0); // 0.7 of a degree: still amidships
    expect(wheelOrder(0.022, c, 0)).toBe(1); // 0.77
  });
  it("is found as the axis that moved most both ways from amidships", () => {
    const mid: Snapshot = [pad(A, [0.1, 0, 0.01]), pad(B, [0, 0])];
    const port: Snapshot = [pad(A, [0.12, 0, -0.85]), pad(B, [0.05, 0])];
    const stbd: Snapshot = [pad(A, [0.08, 0, 0.9]), pad(B, [-0.05, 0])];
    expect(learnWheel(mid, port, stbd)).toEqual({ pad: A, axis: 2, port: -0.85, mid: 0.01, stbd: 0.9 });
    // Turned only one way: no wheel found.
    expect(typeof learnWheel(mid, port, [pad(A, [0.1, 0, -0.5]), pad(B, [0, 0])])).toBe("string");
    // Moved too little (0.1 each way, less than the 0.2 needed).
    expect(typeof learnWheel([pad(A, [0])], [pad(A, [-0.1])], [pad(A, [0.1])])).toBe("string");
  });
});

describe("ship control unit: the engine telegraph", () => {
  const values = [-0.9, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3, 0.5, 0.7, 0.9]; // 0.2 apart
  it("takes the nearest position, and needs the lever 20% of the gap past half way to move on", () => {
    expect(telegraphFromAxis(-0.88, values, null)).toBe(0);
    expect(telegraphFromAxis(0.02, values, 4)).toBe(4); // past half way (0) by 0.02, less than 0.04
    expect(telegraphFromAxis(0.05, values, 4)).toBe(5); // by 0.05
    expect(telegraphFromAxis(-0.03, values, 5)).toBe(5); // back by 0.03 only
    expect(telegraphFromAxis(-0.05, values, 5)).toBe(4);
    expect(telegraphFromAxis(0.9, values, 0)).toBe(9); // a sweep across several positions is taken at once
  });
  it("works the same with a lever whose readings fall from astern to ahead", () => {
    const rev = values.map((v) => -v); // index 4 reads 0.1, index 5 reads -0.1
    expect(telegraphFromAxis(-0.02, rev, 4)).toBe(4);
    expect(telegraphFromAxis(-0.05, rev, 4)).toBe(5);
  });
  it("one button per position: the position whose button is pressed, or none between positions", () => {
    const buttons = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
    const pressed = Array.from({ length: 20 }, (_, i) => i === 13 || i === 3);
    expect(telegraphFromButtons(pressed, buttons)).toBe(3);
    expect(telegraphFromButtons(Array(20).fill(false), buttons)).toBeNull();
  });
  it("is learnt on an axis, or as one button per position, from a snapshot at each of the ten positions", () => {
    expect(TELEGRAPH).toHaveLength(10);
    // A lever on axis 1 of its own box; the selector (button 3 of the other box) stays pressed throughout.
    const axisSteps: Snapshot[] = values.map((v) => [pad(A, [0, 0], [false, false, false, true]), pad(B, [0.2, v])]);
    expect(learnTelegraph(axisSteps)).toEqual({ pad: B, axis: 1, values } satisfies TelegraphCal);
    // A rotary switch: button 10 + i at position i, with button 3 pressed throughout.
    const btnSteps: Snapshot[] = values.map((_, i) => [pad(A, [0], Array.from({ length: 20 }, (_, k) => k === 3 || k === 10 + i))]);
    expect(learnTelegraph(btnSteps)).toEqual({ pad: A, buttons: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19] });
    // Two positions read the same: no axis, no buttons.
    const flat = values.map((v, i) => [pad(B, [i === 5 ? -0.1 : v])]);
    expect(typeof learnTelegraph(flat)).toBe("string");
    expect(typeof learnTelegraph(axisSteps.slice(0, 9))).toBe("string");
  });
});

describe("ship control unit: the steering selector, buttons and controllers", () => {
  it("the selector is the first button that differs between AUTO and HAND", () => {
    const cal = learnMode([pad(A, [], [false, false, true])], [pad(A, [], [false, false, false])]);
    expect(cal).toEqual({ pad: A, button: 2, pressedIs: "auto" });
    if (typeof cal === "string") throw new Error(cal);
    expect(modeOf(true, cal)).toBe("auto");
    expect(modeOf(false, cal)).toBe("hand");
    expect(learnMode([pad(A, [], [true, false])], [pad(A, [], [false, true])])).toEqual({ pad: A, button: 0, pressedIs: "auto" });
    expect(typeof learnMode([pad(A, [], [true])], [pad(A, [], [true])])).toBe("string");
  });
  it("a press is a button down now that was up before; a box just plugged in gives none", () => {
    expect(risingEdges([pad(A, [], [false, true])], [pad(A, [], [true, true])])).toEqual([{ pad: A, button: 0 }]);
    expect(risingEdges([], [pad(A, [], [true])])).toEqual([]);
  });
  it("two boxes of the same make are told apart by their order", () => {
    expect(padRefs([{ id: "A" }, { id: "B" }, { id: "A" }])).toEqual([{ id: "A", nth: 0 }, { id: "B", nth: 0 }, { id: "A", nth: 1 }]);
    const s = snapshot([
      { id: "A", index: 2, axes: [0.5], buttons: [{ pressed: true }] },
      { id: "A", index: 0, axes: [0.1], buttons: [{ pressed: false }] },
    ]);
    expect(s).toEqual([pad({ id: "A", nth: 0 }, [0.1], [false]), pad({ id: "A", nth: 1 }, [0.5], [true])]);
  });
  it("lists the inputs in use, and one input never works two controls", () => {
    const cfg = { wheel: { pad: A, axis: 2, port: -1, mid: 0, stbd: 1 }, whistle: { pad: B, button: 1 }, pump2: { pad: A, button: 5 } };
    const c = claims(cfg);
    expect([...c.inputs].sort()).toEqual(["Box#0|a2", "Box#0|b5", "Lever#0|b1"]);
    expect([...c.pads].sort()).toEqual(["Box#0", "Lever#0"]);
    const r = withControl(cfg, "stop", { pad: A, button: 5 });
    expect(r.dropped).toEqual(["pump2"]);
    expect(r.cfg.stop).toEqual({ pad: A, button: 5 });
    expect(r.cfg.pump2).toBeUndefined();
    const t = withControl(cfg, "telegraph", { pad: B, buttons: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11] });
    expect(t.dropped).toEqual(["whistle"]);
  });
  it("settings read back from storage keep only what has the right shape", () => {
    expect(cleanConfig(null)).toEqual({});
    expect(cleanConfig({ wheel: { pad: A, axis: 1, port: 0.5, mid: 0, stbd: 0.9 } })).toEqual({}); // both ends on one side
    expect(cleanConfig({ telegraph: { pad: A, axis: 1, values: [0, 1] } })).toEqual({}); // not ten positions
    const ok = { wheel: { pad: A, axis: 1, port: -0.9, mid: 0, stbd: 0.9 }, mode: { pad: A, button: 4, pressedIs: "hand" }, whistle: { pad: A, button: 2 }, sharedWithRadar: true };
    expect(cleanConfig(ok)).toEqual(ok);
    expect(cleanConfig({ whistle: { pad: { id: 7, nth: 0 }, button: 2 } })).toEqual({});
  });
});

describe("whistle key: blasts timed by hand (Rule 32 lengths; other limits are placeholders)", () => {
  it("short up to 2 s (placeholder), prolonged 4 to 6 s (Rule 32(c)), anything else neither", () => {
    expect(blastKind(1)).toBe("short");
    expect(blastKind(2)).toBe("short");
    expect(blastKind(2.01)).toBe("unclear");
    expect(blastKind(3.9)).toBe("unclear");
    expect(blastKind(4)).toBe("prolonged");
    expect(blastKind(6)).toBe("prolonged");
    expect(blastKind(6.1)).toBe("unclear");
  });
  it("recognises the signals of rules 34 and 35", () => {
    expect(recogniseBlasts([1]).id).toBe("starboard");
    expect(recogniseBlasts([0.9, 1.1]).id).toBe("port");
    expect(recogniseBlasts([1, 1, 1]).id).toBe("astern");
    expect(recogniseBlasts([0.5, 0.5, 0.5, 0.5, 0.5]).id).toBe("doubt");
    expect(recogniseBlasts([0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4]).id).toBe("doubt"); // "at least five"
    expect(recogniseBlasts([5]).id).toBe("fog-making-way");
    expect(recogniseBlasts([4.5, 5.5]).id).toBe("fog-stopped");
    expect(recogniseBlasts([0.9, 1.1]).text).toBe("2 short blasts (0.9 s, 1.1 s): I am altering my course to port (Rule 34).");
  });
  it("does not take as a signal four short, a blast of neither length, mixed blasts or three prolonged", () => {
    const four = recogniseBlasts([1, 1, 1, 1]);
    expect(four.id).toBeNull();
    expect(four.text).toContain("4 short blasts");
    expect(recogniseBlasts([3]).id).toBeNull();
    expect(recogniseBlasts([3]).text).toContain("neither short (up to 2 s) nor prolonged (4 to 6 s)");
    expect(recogniseBlasts([1, 5]).id).toBeNull();
    expect(recogniseBlasts([5, 5, 5]).id).toBeNull();
  });
  it("gathers blasts into one signal once the key has been left for 3 s, and ignores a bounce", () => {
    const t = new BlastTimer();
    t.press(0);
    t.release(1.0);
    t.press(2.0);
    expect(t.sounding()).toBe(true);
    expect(t.due(10)).toBeNull(); // the key is down
    t.release(2.9);
    expect(t.due(5.8)).toBeNull(); // 2.9 s since the last blast
    const b = t.due(5.9);
    expect(b).toHaveLength(2);
    expect(b![0]).toBeCloseTo(1.0, 9);
    expect(b![1]).toBeCloseTo(0.9, 9);
    expect(t.due(20)).toBeNull(); // given once
    t.press(30);
    t.release(30.05); // 0.05 s: the switch bouncing
    expect(t.due(40)).toBeNull();
  });
});
