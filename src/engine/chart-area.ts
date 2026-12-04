import { Vec2 } from "../core/vec";
import { TidalDiamond, TideHeights } from "../core/tide";
import type { Coast, Scenario } from "./types";
import type { PackedDepths } from "./depth";
import type { SeaMark } from "./seamarks";
import { REAL_TERRAIN } from "./real-terrain";
import { IMPORTED_CHART_AREAS } from "./chart-areas/index";

/**
 * An exercise area imported from official chart data (S-57 ENC cells converted to GeoJSON with GDAL) by
 * scripts/import-chart-area.mjs (the reading itself is engine/chart-import.ts). Each imported area is a generated
 * module in engine/chart-areas/, listed in engine/chart-areas/index.ts, and is used by a scenario exactly as the four
 * real areas are: its id goes in the scenario's `terrain`, and the world looks up its depths, sea marks and tide here.
 *
 * Chart data from a hydrographic office is licensed. The source, edition and licence the importer was given are kept
 * with the area and shown with every scenario that uses it. The repository holds no such data: the list is empty
 * until an institute imports cells it holds a licence for.
 *
 * Training simulator, not type approved, not for navigation.
 */
export interface ChartAreaSounding {
  /** NM east and north of the area's origin. */
  pos: Vec2;
  /** Depth below chart datum, metres, as charted (negative: a drying height). */
  depthM: number;
}

/** The tidal streams and heights of an imported area (from the tables the institute supplies with the cells). */
export interface ChartAreaTide {
  /** Reference port whose high water the stream table is given from. */
  port: string;
  diamonds: TidalDiamond[];
  /** Heights of tide above chart datum at the reference port; null when no height table was given. */
  heights: TideHeights | null;
  /** Where the stream and height tables come from, shown with the tidal stream table. */
  note: string;
}

export interface ChartArea {
  /** Lower case letters, figures and hyphens: what a scenario puts in `terrain`. */
  id: string;
  title: string;
  /** The data source, its edition and its licence, as given to the importer (all three are required). */
  source: string;
  edition: string;
  licence: string;
  /** Latitude and longitude of the frame's origin (0, 0), degrees. */
  origin: { lat: number; lon: number };
  /** The area the depth grid covers, degrees. */
  box: { south: number; north: number; west: number; east: number };
  /**
   * Land areas (S-57 LNDARE) as closed land-only outlines, and the coastline (S-57 COALNE) as open lines that paint.
   * Without a COALNE layer the land areas' outlines paint instead.
   */
  coasts: Coast[];
  /** Depths on a grid (engine/depth.ts), whole metres below chart datum, never deeper than charted; null without depth areas. */
  depths: PackedDepths | null;
  /** The charted soundings, for the area map and for checking. */
  soundings: ChartAreaSounding[];
  /** Buoys, beacons, lights and dangers (engine/seamarks.ts). */
  seaMarks: SeaMark[];
  tide: ChartAreaTide | null;
  /** How many objects of each S-57 class were used. */
  used: Record<string, number>;
  /** How many objects of each class were read but not used (classes the importer does not read, or bad geometry). */
  ignored: Record<string, number>;
}

/** Whether a text is a usable chart area id. */
export const CHART_AREA_ID = /^[a-z][a-z0-9-]{0,39}$/;

const registry = new Map<string, ChartArea>();

/**
 * Make an imported area known to the simulator. The generated areas in engine/chart-areas/ are registered when this
 * module loads; a test or a loader may register one more. The id must not be one of the real areas'.
 */
export function registerChartArea(a: ChartArea): void {
  if (!CHART_AREA_ID.test(a.id)) throw new Error(`Chart area id "${a.id}": use lower case letters, figures and hyphens.`);
  if (a.id in REAL_TERRAIN) throw new Error(`Chart area id "${a.id}" is already a real area of the simulator.`);
  if (!a.source.trim() || !a.edition.trim() || !a.licence.trim()) throw new Error(`Chart area "${a.id}": its source, edition and licence must be recorded.`);
  registry.set(a.id, a);
}

for (const a of IMPORTED_CHART_AREAS) registerChartArea(a);

/** The imported area with this id, if any. */
export function chartAreaById(id: string | undefined): ChartArea | undefined {
  return id ? registry.get(id) : undefined;
}

/** The ids of every imported area. */
export function chartAreaIds(): string[] {
  return [...registry.keys()];
}

/** The credit line of an imported area: its source, edition and licence. */
export function chartAreaCredit(a: ChartArea): string {
  return `Chart data: ${a.source}, edition ${a.edition}. Licence: ${a.licence}.`;
}

/** What a scenario in an imported area says about its data. */
export function chartAreaNote(a: ChartArea): string {
  const marks = a.seaMarks.filter((m) => m.shape !== "danger").length;
  return (
    "The land, depths, buoys, beacons and lights of this area were imported from official chart data (see the credit below). " +
    (a.depths ? "The depths are put on a grid in whole metres, never deeper than charted: the echo sounder reads them and the area map draws their contours. " : "There are no depths. ") +
    (marks ? "The buoys, beacons and lights standing in the water give echoes. " : "There are no buoys or lights. ") +
    (a.tide ? `Tidal streams${a.tide.heights ? " and heights" : ""} are from the tables imported with the area (${a.tide.note}). ` : "There is no tidal stream table. ") +
    "The land has no heights (S-57 gives none): the coastline paints at the simulator's default height. " +
    "Training simulator, not type approved, not for navigation. " +
    chartAreaCredit(a)
  );
}

/**
 * A scenario in an imported area: own ship at `pos` (default the origin), stopped and heading north, no other ships;
 * the instructor adds the ships, wind and tide. The area's buoys and lights are on the radar.
 */
export function chartAreaScenario(a: ChartArea, pos?: Vec2): Scenario {
  return {
    id: `chart-${a.id}`,
    name: `${a.title} (imported chart data)`,
    description: chartAreaNote(a),
    own: { heading: 0, speed: 0, ...(pos ? { pos: { ...pos } } : {}) },
    env: {},
    coasts: a.coasts,
    targets: [],
    terrain: a.id,
    seaMarks: true,
    origin: { ...a.origin },
  };
}

/** A scenario for every area imported in engine/chart-areas/ (none in the repository). */
export function chartAreaScenarios(): Scenario[] {
  return IMPORTED_CHART_AREAS.map((a) => chartAreaScenario(a));
}
