import { describe, expect, it } from "vitest";
import { ARPA_EXERCISES } from "../src/train/index";
import { createApp, startFromFrame } from "../src/ui/app";

// DNV-ST-0033 2.2.1.6: start the learner again from a moment of a recorded exercise.
describe("practice from a moment of a recorded exercise", () => {
  it("puts own ship and the recorded ships where the record had them, at that time", () => {
    const ex = ARPA_EXERCISES[0]!;
    const app = createApp(ex.scenario, 62);
    const ships = app.world.targets.filter((t) => t.kind === "ship" || t.kind === "small-craft");
    expect(ships.length).toBeGreaterThan(1);
    const keep = ships[0]!;
    const gone = ships[1]!;
    const frame = {
      t: 600,
      own: { e: 1.25, n: -3.5, hdg: 45, spd: 12, ordC: 50, ordS: 14 },
      tg: [{ id: keep.id, e: 4, n: 5, c: 270, s: 9.5 }],
      tracks: 0,
      alarms: [],
    };
    const placed = startFromFrame(app, frame);
    expect(placed).toBe(1);
    expect(app.world.time).toBe(600);
    expect(app.world.own.pos).toEqual({ e: 1.25, n: -3.5 });
    expect(app.world.own.heading).toBe(45);
    expect(app.world.own.speedThroughWater).toBe(12);
    expect(app.world.own.ordered).toEqual({ course: 50, speed: 14 });
    const t = app.world.targets.find((x) => x.id === keep.id)!;
    expect(t.pos).toEqual({ e: 4, n: 5 });
    expect(t.course).toBe(270);
    expect(t.speed).toBe(9.5);
    expect(t.route).toBeUndefined();
    // A ship the record no longer had is removed; fixed marks stay.
    expect(app.world.targets.some((x) => x.id === gone.id)).toBe(false);
    expect(app.arpa.tracks).toEqual([]);
    expect(app.snapshots).toEqual([]);
  });
});
