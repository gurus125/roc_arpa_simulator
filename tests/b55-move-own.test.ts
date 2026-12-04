import { describe, expect, it } from "vitest";
import { OPEN_SEA } from "../src/engine/index";
import { advance, createApp, moveOwnShip } from "../src/ui/app";

// DNV-ST-0033 2.2.1.2 a: the instructor moves own ship "in place". Expected positions worked by hand:
// 2 NM on 090° moves her 2 NM east; then 3 NM on 210° moves her 3 sin 210° = -1.5 NM east and 3 cos 210° = -2.598 NM north.
describe("instructor moves own ship", () => {
  it("moves her by a distance on a bearing, leaving the targets and the clock alone", () => {
    const app = createApp(OPEN_SEA, 62);
    advance(app, 30);
    const before = { ...app.world.own.pos };
    const targets = app.world.targets.map((t) => ({ ...t.pos }));
    const time = app.world.time;
    expect(moveOwnShip(app, { bearing: 90, rangeNm: 2 })).toBe(true);
    expect(app.world.own.pos.e - before.e).toBeCloseTo(2, 9);
    expect(app.world.own.pos.n - before.n).toBeCloseTo(0, 9);
    expect(moveOwnShip(app, { bearing: 210, rangeNm: 3 })).toBe(true);
    expect(app.world.own.pos.e - before.e).toBeCloseTo(2 - 1.5, 9);
    expect(app.world.own.pos.n - before.n).toBeCloseTo(-2.598076, 5);
    expect(app.world.targets.map((t) => t.pos)).toEqual(targets);
    expect(app.world.time).toBe(time);
  });

  it("gives her a new heading and speed when asked, and empties the ARPA", () => {
    const app = createApp(OPEN_SEA, 62);
    advance(app, 30);
    const heading = app.world.own.heading;
    moveOwnShip(app, { bearing: 0, rangeNm: 0.5 });
    expect(app.world.own.heading).toBe(heading);
    moveOwnShip(app, { bearing: 0, rangeNm: 0, heading: 370, speed: 8 });
    expect(app.world.own.heading).toBe(10);
    expect(app.world.own.ordered.course).toBe(10);
    expect(app.world.own.speedThroughWater).toBe(8);
    expect(app.world.own.ordered.speed).toBe(8);
    expect(app.arpa.tracks).toEqual([]);
  });

  it("refuses a negative or missing distance", () => {
    const app = createApp(OPEN_SEA, 62);
    expect(moveOwnShip(app, { bearing: 0, rangeNm: -1 })).toBe(false);
    expect(moveOwnShip(app, { bearing: Number.NaN, rangeNm: 1 })).toBe(false);
  });
});
