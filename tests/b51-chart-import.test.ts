import { describe, expect, it } from "vitest";
import {
  SCENARIOS, SEA_MARK_FIRST_ID, chartAreaById, chartAreaScenario, createWorld, currentVelocity, depthAt, isLand, registerChartArea, seaMarksOf,
  stepWorld, tideHeightNow, waterDepthAt,
} from "../src/engine/index";
import { importChartArea, s57BuoyOrBeacon, s57Colours, s57Danger, s57LightText, s57List, readTidalStreams } from "../src/engine/chart-import";
import { validateScenario, SCENARIO_FORMAT } from "../src/train/scenario-io";
import { CHART_AREA } from "./fixtures/chart-area/generated/fixture-island";

/*
 * The chart importer (src/engine/chart-import.ts; the script itself in b51-chart-import-script.test.mjs) on the
 * module it made from the INVENTED fixture in
 * tests/fixtures/chart-area/ (not from any chart). The fixture's frame: origin 60 00'N 030 00'W, box 59.9 to 60.1 N,
 * 30.2 to 29.8 W.
 *
 * Expected positions worked out independently (Python, plane sailing by mid-latitude, the project's convention):
 *   e = (lon - lon0) * 60 * cos((lat0 + lat) / 2), n = (lat - lat0) * 60
 *   sounding 59.95 N 030.10 W   -> e -3.002267, n -3.0      sounding 59.95 N 029.90 W -> e 3.002267, n -3.0
 *   sounding 60.08 N 030.15 W   -> e -4.494558, n 4.8       port buoy 59.98 N 030.05 W -> e -1.500453, n -1.2
 *   N cardinal 60.06 N 029.94 W -> e 1.798367, n 3.6        light 60.03 N 029.94 W -> e 1.799184, n 1.8
 *   rock 60.05 N 030.12 W       -> e -3.597279, n 3.0       diamond A 60.00 N 030.05 W -> e -1.5 (cos 60 = 0.5), n 0
 *   island corners 60.02 N 029.96 W -> e 1.199637, n 1.2;   60.04 N 029.92 W -> e 2.398549, n 2.4
 * Streams (hand): at HW-3 springs diamond A runs 1.4 kn towards 045: e = n = 1.4 sin 45 = 0.989949; at HW+3 neaps
 * 0.7 kn towards 225: e = n = -0.494975.
 * Height (rule of twelfths, Python): HW-3 springs, LW 0.4 m at HW-6.21 h, HW 4.0 m; x = 3.21 / 6.21 * 6 = 3.101449
 * "hours" after LW, (6 + 3 * 0.101449) / 12 = 0.525362 of the range: 0.4 + 3.6 * 0.525362 = 2.291304 m.
 * Depths (hand): grid nodes 0.1 NM apart; a sounding or contour point reaches 0.2 NM. Far from every sounding and
 * contour a node reads DRVAL1 of its depth area (20 m in the west half, 10 m in the east); round a single sounding it
 * reads the sounding cut to whole metres (33.7 -> 33); next to the 20 m contour the east half reads 20.
 */

registerChartArea(CHART_AREA);

describe("the imported fixture in the simulator's frame", () => {
  it("records the source, edition and licence, and what was used and left out", () => {
    expect(CHART_AREA.source).toBe("INVENTED test fixture, not from any chart");
    expect(CHART_AREA.edition).toBe("none: invented");
    expect(CHART_AREA.licence).toBe("none needed: invented test data");
    expect(CHART_AREA.origin).toEqual({ lat: 60, lon: -30 });
    expect(CHART_AREA.ignored).toEqual({ RESARE: 1 });
    expect(CHART_AREA.used).toMatchObject({ LNDARE: 1, COALNE: 1, DEPARE: 2, DEPCNT: 1, SOUNDG: 2, BOYLAT: 1, BOYCAR: 1, LIGHTS: 2, UWTROC: 1 });
  });

  it("soundings: both GDAL forms (depth in Z, and in DEPTH) at the hand-worked positions", () => {
    const s = CHART_AREA.soundings;
    expect(s).toHaveLength(3);
    const near = (e: number, n: number) => s.find((x) => Math.abs(x.pos.e - e) < 1e-3 && Math.abs(x.pos.n - n) < 1e-3);
    expect(near(-3.002267, -3.0)?.depthM).toBe(33.7);
    expect(near(3.002267, -3.0)?.depthM).toBe(12.4);
    expect(near(-4.494558, 4.8)?.depthM).toBe(41.2);
    for (const [e, n] of [[-3.002267, -3.0], [3.002267, -3.0], [-4.494558, 4.8]] as const) {
      const x = near(e, n)!;
      expect(x.pos.e).toBeCloseTo(e, 4);
      expect(x.pos.n).toBeCloseTo(n, 4);
    }
  });

  it("coast: the island as a land-only outline and its coastline as the line that paints", () => {
    const [land, shore] = CHART_AREA.coasts;
    expect(CHART_AREA.coasts).toHaveLength(2);
    expect(land).toMatchObject({ name: "Invented Island", closed: true, landOnly: true });
    expect(land!.points).toHaveLength(4);
    expect(land!.points[0]!.e).toBeCloseTo(1.199637, 4);
    expect(land!.points[0]!.n).toBeCloseTo(1.2, 4);
    expect(land!.points[2]!.e).toBeCloseTo(2.398549, 4);
    expect(land!.points[2]!.n).toBeCloseTo(2.4, 4);
    expect(shore).toMatchObject({ closed: false });
    expect(shore!.landOnly).toBeUndefined();
    expect(shore!.points).toHaveLength(5);
  });

  it("sea marks: categories, colours and lights from the S-57 attributes, at the hand-worked positions", () => {
    const m = CHART_AREA.seaMarks;
    const by = (name: string) => m.find((x) => x.name === name)!;
    const port = by("Test No. 1");
    expect(port).toMatchObject({ shape: "buoy", category: "port", colours: "R", light: "Fl(2) R 6s" });
    expect(port.pos.e).toBeCloseTo(-1.500453, 4);
    expect(port.pos.n).toBeCloseTo(-1.2, 4);
    const north = by("North cardinal buoy");
    expect(north).toMatchObject({ shape: "buoy", category: "north", colours: "BY" });
    expect(north.light).toBeUndefined();
    expect(north.pos.e).toBeCloseTo(1.798367, 4);
    expect(north.pos.n).toBeCloseTo(3.6, 4);
    const light = by("Invented Island light");
    expect(light).toMatchObject({ shape: "light", category: "major-light", light: "Fl W 10s 25m 15M" });
    expect(light.pos.e).toBeCloseTo(1.799184, 4);
    expect(light.pos.n).toBeCloseTo(1.8, 4);
    const rock = by("Rock that covers and uncovers (1.5 m)");
    expect(rock).toMatchObject({ shape: "danger", category: "rock" });
    expect(rock.pos.e).toBeCloseTo(-3.597279, 4);
    expect(rock.pos.n).toBeCloseTo(3.0, 4);
    expect(m).toHaveLength(4);
  });

  it("tidal diamond A: at 60 00'N 030 05'W, 1.5 NM west of the origin, with its 13 hours", () => {
    const t = CHART_AREA.tide!;
    expect(t.port).toBe("Invented Port");
    expect(t.diamonds).toHaveLength(1);
    const a = t.diamonds[0]!;
    expect(a.id).toBe("A");
    expect(a.pos.e).toBeCloseTo(-1.5, 6);
    expect(a.pos.n).toBeCloseTo(0, 9);
    expect(a.hours).toHaveLength(13);
    expect(a.hours[3]).toEqual({ set: 45, spring: 1.4, neap: 0.7 });
    expect(a.hours[9]).toEqual({ set: 225, spring: 1.4, neap: 0.7 });
    expect(t.heights).toEqual({ mhws: 4, mhwn: 3, mlwn: 1.2, mlws: 0.4 });
    expect(t.note).toMatch(/Invented for the importer's tests/);
  });
});

describe("a scenario in the imported area", () => {
  const sc = chartAreaScenario(CHART_AREA);

  it("is registered by its id and used as the real areas are; the repository itself has no chart areas", () => {
    expect(chartAreaById("fixture-island")).toBe(CHART_AREA);
    expect(SCENARIOS.some((s) => s.id.startsWith("chart-"))).toBe(false);
    expect(sc.terrain).toBe("fixture-island");
    expect(sc.description).toMatch(/Licence: none needed: invented test data/);
    expect(sc.description).toMatch(/not for navigation/);
    expect(validateScenario({ format: SCENARIO_FORMAT, ...sc })).toEqual([]);
    expect(validateScenario({ format: SCENARIO_FORMAT, ...sc, terrain: "no-such-area" }).join(" ")).toMatch(/imported chart area/);
  });

  it("depths: DRVAL1 far from soundings, the sounding round it, the contour next to it, 0 on land, nothing outside", () => {
    const w = createWorld(sc);
    expect(depthAt(w, { e: -3.002267, n: -3.0 })).toBeCloseTo(33, 6);
    expect(depthAt(w, { e: 3.002267, n: -3.0 })).toBeCloseTo(12, 6);
    expect(depthAt(w, { e: -4.494558, n: 4.8 })).toBeCloseTo(41, 6);
    expect(depthAt(w, { e: -5, n: -5 })).toBeCloseTo(20, 6);
    expect(depthAt(w, { e: 5, n: 5 })).toBeCloseTo(10, 6);
    expect(depthAt(w, { e: 0.5, n: -2 })).toBeCloseTo(10, 6);
    expect(depthAt(w, { e: 0.03, n: -2 })).toBeCloseTo(20, 6);
    expect(depthAt(w, { e: 1.8, n: 1.8 })).toBeCloseTo(0, 6);
    expect(depthAt(w, { e: 7, n: 0 })).toBeNull();
  });

  it("land: inside the island is land, the origin is not; only the coastline gives edges", () => {
    const w = createWorld(sc);
    expect(w.terrain).toBeUndefined();
    expect(isLand(w, { e: 1.8, n: 1.8 })).toBe(true);
    expect(isLand(w, { e: 0, n: 0 })).toBe(false);
    expect(w.edges).toHaveLength(4);
  });

  it("the buoys give echoes; the light on the island and the rock do not", () => {
    const w = createWorld(sc);
    expect(seaMarksOf("fixture-island")).toBe(CHART_AREA.seaMarks);
    const echoes = w.targets.filter((t) => t.id >= SEA_MARK_FIRST_ID);
    expect(echoes.map((t) => t.name).sort()).toEqual(["North cardinal buoy", "Test No. 1"]);
    for (const t of echoes) expect(t.kind).toBe("buoy");
  });

  it("tidal streams and heights from the imported tables", () => {
    const w = createWorld({ ...sc, env: { tide: { hwAtStartH: -3, springs: 1 } } });
    const at = currentVelocity(w, { e: -1.5, n: 0 });
    expect(at.e).toBeCloseTo(0.989949, 6);
    expect(at.n).toBeCloseTo(0.989949, 6);
    // One diamond: the same stream everywhere.
    const away = currentVelocity(w, { e: 4, n: -4 });
    expect(away.e).toBeCloseTo(0.989949, 6);
    expect(tideHeightNow(w)).toBeCloseTo(2.291304, 6);
    expect(waterDepthAt(w, { e: -3.002267, n: -3.0 })).toBeCloseTo(33 + 2.291304, 6);
    const w2 = createWorld({ ...sc, env: { tide: { hwAtStartH: 2, springs: 0 } } });
    stepWorld(w2, 3600);
    const v = currentVelocity(w2, { e: -1.5, n: 0 });
    expect(v.e).toBeCloseTo(-0.494975, 6);
    expect(v.n).toBeCloseTo(-0.494975, 6);
    expect(tideHeightNow(createWorld({ ...sc, env: { tide: { hwAtStartH: 0, springs: 0 } } }))).toBeCloseTo(3.0, 9);
  });
});

describe("reading S-57 attributes", () => {
  const P = { e: 1, n: 2 };
  it("lists in every form GDAL writes them", () => {
    expect(s57List(["2", "6"])).toEqual(["2", "6"]);
    expect(s57List("2,6")).toEqual(["2", "6"]);
    expect(s57List("(2:2,6)")).toEqual(["2", "6"]);
    expect(s57List(3)).toEqual(["3"]);
    expect(s57List(null)).toEqual([]);
    expect(s57Colours("(3:3,4,3)")).toBe("RGR");
    expect(s57Colours(["14"])).toBe("?14");
  });

  it("lights: sectors as one light; an unknown character is written as unknown", () => {
    expect(s57LightText([{ LITCHR: "4", SIGGRP: "(9)", SIGPER: 15, COLOUR: ["1"] }])).toBe("Q(9) W 15s");
    expect(s57LightText([{ LITCHR: 2, SIGPER: 10, COLOUR: "4", HEIGHT: 79, VALNMR: 20 }, { LITCHR: 2, COLOUR: "1" }, { LITCHR: 2, COLOUR: "3" }])).toBe("Fl WRG 10s 79m 20M");
    expect(s57LightText([{ LITCHR: 99, COLOUR: "1" }])).toBe("LITCHR 99? W");
    expect(s57LightText([{ COLOUR: "1" }])).toBe("? W");
  });

  it("marks: an unknown category stays unknown, and colours are never guessed", () => {
    expect(s57BuoyOrBeacon("BOYLAT", { CATLAM: 2 }, P)).toEqual({ name: "Starboard-hand buoy", shape: "buoy", category: "starboard", pos: P });
    expect(s57BuoyOrBeacon("BOYLAT", {}, P)).toEqual({ name: "Lateral buoy (CATLAM not given)", shape: "buoy", category: "other", pos: P });
    expect(s57BuoyOrBeacon("BCNCAR", { CATCAM: "9", COLOUR: "2,6,2" }, P)).toEqual({ name: "Cardinal beacon (CATCAM 9 not read)", shape: "beacon", category: "other", pos: P, colours: "BYB" });
    expect(s57BuoyOrBeacon("BOYISD", { OBJNAM: "Shoal", COLOUR: ["2", "3", "2"] }, P)).toMatchObject({ name: "Shoal", category: "isolated-danger", colours: "BRB" });
    expect(s57BuoyOrBeacon("BOYSAW", {}, P)).toEqual({ name: "Safe water buoy", shape: "buoy", category: "safe-water", pos: P });
    expect(s57Danger("WRECKS", { CATWRK: 2, VALSOU: 7.25 }, P)).toEqual({ name: "Dangerous wreck (7.3 m)", shape: "danger", category: "wreck", pos: P });
    expect(s57Danger("OBSTRN", {}, P)).toEqual({ name: "Obstruction", shape: "danger", category: "obstruction", pos: P });
  });

  it("without COALNE the land areas' outlines paint, with a warning; a racon and reflector go on the buoy", () => {
    const sq = [[-30.01, 59.99], [-29.99, 59.99], [-29.99, 60.01], [-30.01, 60.01], [-30.01, 59.99]];
    const r = importChartArea({
      id: "unit", title: "Unit", source: "invented", edition: "none", licence: "none",
      layers: {
        LNDARE: [{ properties: {}, geometry: { type: "Polygon", coordinates: [sq] } }],
        BOYSAW: [{ properties: {}, geometry: { type: "Point", coordinates: [-30.05, 60.05] } }],
        RTPBCN: [{ properties: { SIGGRP: "(Mo(T))" }, geometry: { type: "Point", coordinates: [-30.05, 60.05] } }],
        RADRFL: [{ properties: {}, geometry: { type: "Point", coordinates: [-30.05, 60.05] } }],
      },
      origin: { lat: 60, lon: -30 },
    });
    expect(r.area.coasts).toHaveLength(1);
    expect(r.area.coasts[0]!.landOnly).toBeUndefined();
    expect(r.warnings.join(" ")).toMatch(/No COALNE/);
    expect(r.area.seaMarks[0]).toMatchObject({ name: "Safe water buoy", racon: "T", reflector: true });
    expect(r.area.depths).toBeNull();
    expect(r.area.tide).toBeNull();
  });

  it("refuses a missing licence, a real area's id and a stream table without 13 hours", () => {
    const base = { id: "unit", title: "Unit", source: "s", edition: "e", licence: "l", layers: { BOYSAW: [{ geometry: { type: "Point", coordinates: [0, 0] } }] } };
    expect(() => importChartArea({ ...base, licence: " " })).toThrow(/licence/);
    expect(() => registerChartArea({ ...CHART_AREA, id: "mumbai" })).toThrow(/already a real area/);
    expect(() => registerChartArea({ ...CHART_AREA, id: "x2", licence: "" })).toThrow(/licence/);
    expect(() => readTidalStreams({ format: "roc-arpa-tidal-streams/1", port: "P", source: "S", diamonds: [{ id: "A", lat: 0, lon: 0, hours: [] }] }, { lat: 0, lon: 0 })).toThrow(/13 entries/);
  });
});

describe("the importer with files other programs write (0.8.1)", () => {
  const closedSq = [[-30.01, 59.99], [-29.99, 59.99], [-29.99, 60.01], [-30.01, 60.01], [-30.01, 59.99]];
  const openSq = closedSq.slice(0, -1);
  const area = (ring: number[][]) => importChartArea({
    id: "ring", title: "Ring", source: "invented", edition: "none", licence: "none",
    layers: {
      LNDARE: [{ properties: {}, geometry: { type: "Polygon", coordinates: [ring.map(([x, y]) => [x! + 0.003, y!])] } }],
      DEPARE: [{ properties: { DRVAL1: 10, DRVAL2: 20 }, geometry: { type: "Polygon", coordinates: [ring] } }],
    },
    origin: { lat: 60, lon: -30 },
  }).area;
  it("a ring that does not repeat its first point is read as closed: the same area as the closed ring", () => {
    expect(JSON.stringify(area(openSq))).toBe(JSON.stringify(area(closedSq)));
  });
  it("positions in metres (EPSG:3857) are refused with a plain message, not imported a million degrees away", () => {
    expect(() => importChartArea({
      id: "metres", title: "M", source: "invented", edition: "none", licence: "none",
      layers: { LNDARE: [{ properties: {}, geometry: { type: "Polygon", coordinates: [[[-3339584, 8399737], [-3337358, 8399737], [-3337358, 8404186], [-3339584, 8399737]]] } }] },
    })).toThrow(/WGS 84/);
  });
  it("a land area of 150,000 points imports (no Math.min of every point)", () => {
    const n = 150_000;
    const ring = Array.from({ length: n }, (_, i) => [-30 + 0.01 * Math.cos((2 * Math.PI * i) / n), 60 + 0.005 * Math.sin((2 * Math.PI * i) / n)]);
    expect(() => importChartArea({ id: "big", title: "B", source: "invented", edition: "none", licence: "none", layers: { LNDARE: [{ properties: {}, geometry: { type: "Polygon", coordinates: [ring] } }] }, origin: { lat: 60, lon: -30 } })).not.toThrow();
  });
});
