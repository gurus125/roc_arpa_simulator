import { Vec2 } from "../core/vec";
import { positionOfLatLon } from "../core/nav";
import { TidalDiamond, TideHeights } from "../core/tide";
import { packDepths } from "./depth";
import { MAJOR_LIGHT_RANGE_NM, SeaMark, SeaMarkCategory, SeaMarkShape } from "./seamarks";
import type { Coast } from "./types";
import { CHART_AREA_ID, ChartArea, ChartAreaSounding, ChartAreaTide } from "./chart-area";

/**
 * Reading official chart data into a simulator exercise area (engine/chart-area.ts). Used by
 * scripts/import-chart-area.mjs, which reads the files; everything here works on data already parsed, so it is
 * tested with the rest of the simulator. See docs/certification/18-CHART-IMPORT.md.
 *
 * Input: S-57 ENC object classes as GDAL converts them to GeoJSON (`ogr2ogr -f GeoJSON`), one layer per object class,
 * longitude and latitude in degrees (WGS 84), attributes by their S-57 acronyms. Lists such as COLOUR come as a JSON
 * list (["2","6"]), as text ("2,6") or, with GDAL's LIST_AS_STRING, as "(2:2,6)": all three are read.
 *
 * Positions go into the scenario frame with the simulator's own plane sailing (core/nav.ts positionOfLatLon): NM east
 * and north of the area's origin.
 *
 * Training simulator, not type approved, not for navigation.
 */

/** A GeoJSON feature, as far as it is read here. */
export interface GeoFeature {
  type?: string;
  properties?: Record<string, unknown> | null;
  geometry?: { type: string; coordinates: unknown } | null;
}

/** The tidal stream table file (format "roc-arpa-tidal-streams/1"). See docs/certification/18-CHART-IMPORT.md. */
export interface TidalStreamFile {
  format: "roc-arpa-tidal-streams/1";
  port: string;
  source: string;
  diamonds: { id: string; lat: number; lon: number; hours: { hour: number; set: number; spring: number; neap: number }[] }[];
}

/** The tide height file (format "roc-arpa-tide-heights/1"): heights above chart datum at the reference port, metres. */
export interface TideHeightFile {
  format: "roc-arpa-tide-heights/1";
  port: string;
  source: string;
  mhws: number;
  mhwn: number;
  mlwn: number;
  mlws: number;
}

export interface ChartImportInput {
  id: string;
  title: string;
  source: string;
  edition: string;
  licence: string;
  /** The S-57 layers, by object class acronym (upper case): the features of each. */
  layers: Record<string, GeoFeature[]>;
  /** The frame's origin; left out: the middle of the box. */
  origin?: { lat: number; lon: number };
  /** The area of the depth grid; left out: every position in the layers. */
  box?: { south: number; north: number; west: number; east: number };
  /** Spacing of the depth grid, NM. Default `DEFAULT_CELL_NM`. */
  cellNm?: number;
  /** How far a sounding or contour reaches when the depth grid is filled, NM. Default twice the spacing. */
  sampleRadiusNm?: number;
  streams?: unknown;
  heights?: unknown;
}

export interface ChartImportResult {
  area: ChartArea;
  /** Things the person importing should look at (no coastline layer, grid nodes with no depth area, and so on). */
  warnings: string[];
}

/** The object classes read. Every other class in the input is counted as ignored. */
export const S57_BUOYS = ["BOYLAT", "BOYCAR", "BOYSPP", "BOYSAW", "BOYISD"] as const;
export const S57_BEACONS = ["BCNLAT", "BCNCAR", "BCNSPP", "BCNSAW", "BCNISD"] as const;
export const S57_DANGERS = ["OBSTRN", "WRECKS", "UWTROC"] as const;
export const S57_READ = ["LNDARE", "COALNE", "DEPARE", "DRGARE", "DEPCNT", "SOUNDG", ...S57_BUOYS, ...S57_BEACONS, "LITVES", "LITFLT", "LIGHTS", "RTPBCN", "RADRFL", ...S57_DANGERS] as const;

/** Spacing of the depth grid by default, NM (about 185 m). A choice of resolution, not an accuracy. */
export const DEFAULT_CELL_NM = 0.1;
/** Objects closer than this, NM (about 18 m), are taken to be at the same place: a light, racon or reflector on a buoy. */
export const SAME_PLACE_NM = 0.01;
/** A grid node this close to the edge of an area (NM, about 2 mm) is taken to be on it, and so inside. */
const EDGE_NM = 1e-6;

// ---- S-57 attribute values (IHO S-57 Edition 3.1, Appendix A, Chapter 2: attribute values) ----

/** COLOUR: the chart abbreviations of the colours. */
export const S57_COLOUR: Record<string, string> = { "1": "W", "2": "B", "3": "R", "4": "G", "5": "Bu", "6": "Y", "7": "Gy", "8": "Br", "9": "Am", "10": "Vi", "11": "Or", "12": "Mg", "13": "Pk" };
/** LITCHR: the light characters, as a chart writes them. Codes not listed are written out as unknown. */
export const S57_LITCHR: Record<string, string> = {
  "1": "F", "2": "Fl", "3": "LFl", "4": "Q", "5": "VQ", "6": "UQ", "7": "Iso", "8": "Oc", "9": "IQ", "10": "IVQ", "11": "IUQ", "12": "Mo",
  "13": "FFl", "14": "Fl+LFl", "17": "Al.Oc", "18": "Al.LFl", "19": "Al.Fl", "25": "Q+LFl", "26": "VQ+LFl", "27": "UQ+LFl", "28": "Al",
};
/** CATLAM: category of lateral mark. */
export const S57_CATLAM: Record<string, SeaMarkCategory> = { "1": "port", "2": "starboard", "3": "preferred-starboard", "4": "preferred-port" };
/** CATCAM: category of cardinal mark. */
export const S57_CATCAM: Record<string, SeaMarkCategory> = { "1": "north", "2": "east", "3": "south", "4": "west" };
/** WATLEV of a rock: how it stands to the water. */
const ROCK_NAMES: Record<string, string> = { "1": "Rock partly submerged at high water", "2": "Rock above water", "3": "Underwater rock", "4": "Rock that covers and uncovers", "5": "Rock awash" };
/** CATWRK of a wreck. */
const WRECK_NAMES: Record<string, string> = { "1": "Wreck, not dangerous", "2": "Dangerous wreck", "3": "Distributed remains of a wreck", "4": "Wreck showing its mast", "5": "Wreck showing its hull" };

/** A list attribute as its codes: ["2","6"], "2,6", "(2:2,6)", 3 and "3" are all read. Empty when not given. */
export function s57List(v: unknown): string[] {
  if (v === null || v === undefined) return [];
  if (Array.isArray(v)) return v.flatMap((x) => s57List(x));
  if (typeof v === "number") return Number.isFinite(v) ? [String(v)] : [];
  if (typeof v !== "string") return [];
  let t = v.trim();
  // GDAL's LIST_AS_STRING form: "(count:a,b,...)".
  const m = /^\((\d+):(.*)\)$/.exec(t);
  if (m) t = m[2]!;
  return t.split(",").map((x) => x.trim()).filter((x) => x !== "");
}

/** A number attribute; null when not given or not a number. */
export function s57Num(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const x = Number(v.trim());
    return Number.isFinite(x) ? x : null;
  }
  return null;
}

/** A text attribute; "" when not given. */
const s57Text = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

/** The chart abbreviations of a COLOUR list, in the order given; an unknown code is kept as "?<code>". "" when not given. */
export function s57Colours(v: unknown): string {
  return s57List(v).map((c) => S57_COLOUR[c] ?? `?${c}`).join("");
}

/**
 * The light as a chart writes it ("Fl(2) R 6s 12m 5M") from the LIGHTS objects at one place (the sectors of one light):
 * the character and group of the first, the colours of all (each once, in chart order), the period, height and range
 * of the first that gives them. An unknown or missing character is written "LITCHR <code>?" or "?": never guessed.
 */
export function s57LightText(lights: Record<string, unknown>[]): string {
  if (lights.length === 0) return "";
  const first = lights[0]!;
  const code = s57List(first["LITCHR"])[0] ?? "";
  const ch = S57_LITCHR[code] ?? (code ? `LITCHR ${code}?` : "?");
  // SIGGRP: "(2)", "(2+1)", "()" or "(1)" for a single flash; the group is written only when it is more than one.
  const grp = s57Text(first["SIGGRP"]).replace(/^\(|\)$/g, "").replace(/\)\(/g, ")(").trim();
  const group = grp && grp !== "1" ? `(${grp})` : "";
  const colours: string[] = [];
  for (const l of lights) for (const c of s57List(l["COLOUR"])) {
    const a = S57_COLOUR[c] ?? `?${c}`;
    if (!colours.includes(a)) colours.push(a);
  }
  const order = ["W", "R", "G", "Y", "Bu", "Or", "Vi", "Am"];
  const rank = (a: string): number => (order.includes(a) ? order.indexOf(a) : order.length);
  colours.sort((a, b) => rank(a) - rank(b));
  const pick = (k: string): string => {
    for (const l of lights) {
      const x = s57Num(l[k]);
      if (x !== null && x > 0) return String(Math.round(x * 10) / 10);
    }
    return "";
  };
  const period = pick("SIGPER"), height = pick("HEIGHT"), range = pick("VALNMR");
  return [`${ch}${group}`, colours.join(""), period && `${period}s`, height && `${height}m`, range && `${range}M`].filter(Boolean).join(" ");
}

const KIND_NAMES: Record<string, string> = { LAT: "Lateral", CAR: "Cardinal", SPP: "Special", SAW: "Safe water", ISD: "Isolated danger" };
const CATEGORY_NAMES: Partial<Record<SeaMarkCategory, string>> = {
  port: "Port-hand", starboard: "Starboard-hand", "preferred-port": "Preferred channel to port", "preferred-starboard": "Preferred channel to starboard",
  north: "North cardinal", east: "East cardinal", south: "South cardinal", west: "West cardinal",
  "isolated-danger": "Isolated danger", "safe-water": "Safe water", special: "Special",
};

/**
 * A buoy or beacon from its S-57 object class and attributes. The category comes from CATLAM (lateral) or CATCAM
 * (cardinal) or from the class itself; when the attribute is missing or has a value not read here the category is
 * "other" and the name says so. Colours only from COLOUR, never from the category.
 */
export function s57BuoyOrBeacon(cls: string, props: Record<string, unknown>, pos: Vec2): SeaMark | null {
  const shape: SeaMarkShape | null = cls.startsWith("BOY") ? "buoy" : cls.startsWith("BCN") ? "beacon" : null;
  const kind = cls.slice(3);
  if (!shape || !KIND_NAMES[kind]) return null;
  let category: SeaMarkCategory;
  let missing = "";
  if (kind === "LAT") {
    const c = s57List(props["CATLAM"])[0];
    category = (c && S57_CATLAM[c]) || "other";
    if (category === "other") missing = c ? `CATLAM ${c} not read` : "CATLAM not given";
  } else if (kind === "CAR") {
    const c = s57List(props["CATCAM"])[0];
    category = (c && S57_CATCAM[c]) || "other";
    if (category === "other") missing = c ? `CATCAM ${c} not read` : "CATCAM not given";
  } else {
    category = kind === "SPP" ? "special" : kind === "SAW" ? "safe-water" : "isolated-danger";
  }
  const what = category === "other" ? `${KIND_NAMES[kind]} ${shape} (${missing})` : `${CATEGORY_NAMES[category]} ${shape}`;
  const colours = s57Colours(props["COLOUR"]);
  return { name: s57Text(props["OBJNAM"]) || what, shape, category, pos, ...(colours ? { colours } : {}) };
}

/** A danger (rock, wreck or obstruction) for the area map, with its least depth (VALSOU) when charted. */
export function s57Danger(cls: string, props: Record<string, unknown>, pos: Vec2): SeaMark | null {
  const valsou = s57Num(props["VALSOU"]);
  const depth = valsou !== null ? ` (${Math.round(valsou * 10) / 10} m)` : "";
  let category: SeaMarkCategory;
  let what: string;
  if (cls === "UWTROC") {
    category = "rock";
    what = ROCK_NAMES[s57List(props["WATLEV"])[0] ?? ""] ?? "Rock";
  } else if (cls === "WRECKS") {
    category = "wreck";
    what = WRECK_NAMES[s57List(props["CATWRK"])[0] ?? ""] ?? "Wreck";
  } else if (cls === "OBSTRN") {
    category = "obstruction";
    what = "Obstruction";
  } else return null;
  const named = s57Text(props["OBJNAM"]);
  return { name: `${named || what}${depth}`, shape: "danger", category, pos };
}

// ---- geometry ----

type LonLat = [number, number, number?];

const isLonLat = (p: unknown): p is LonLat => Array.isArray(p) && p.length >= 2 && typeof p[0] === "number" && typeof p[1] === "number" && Number.isFinite(p[0]) && Number.isFinite(p[1]);

/**
 * The polygons of a geometry, each as its rings (outer first) of [lon, lat], every ring closed (its first point
 * repeated at the end, as GeoJSON requires but not every program writes); empty for other geometries.
 */
function polygonsOf(g: GeoFeature["geometry"]): LonLat[][][] {
  if (!g) return [];
  const ok = (poly: unknown): poly is LonLat[][] => Array.isArray(poly) && poly.every((r) => Array.isArray(r) && r.length >= 3 && r.every(isLonLat));
  const closed = (r: LonLat[]): LonLat[] => (r[0]![0] === r[r.length - 1]![0] && r[0]![1] === r[r.length - 1]![1] ? r : [...r, r[0]!]);
  const polys = g.type === "Polygon" && ok(g.coordinates) ? [g.coordinates] : g.type === "MultiPolygon" && Array.isArray(g.coordinates) ? g.coordinates.filter(ok) : [];
  return polys.map((poly) => poly.map(closed));
}

/** The smallest box round some frame positions, without spreading them into Math.min (too many points overflow the stack). */
function boundsOf(pts: Vec2[]): { w: number; e: number; s: number; n: number } {
  let w = Infinity, e = -Infinity, s = Infinity, n = -Infinity;
  for (const p of pts) {
    if (p.e < w) w = p.e;
    if (p.e > e) e = p.e;
    if (p.n < s) s = p.n;
    if (p.n > n) n = p.n;
  }
  return { w, e, s, n };
}

/** The lines of a geometry, each a list of [lon, lat]; empty for other geometries. */
function linesOf(g: GeoFeature["geometry"]): LonLat[][] {
  if (!g) return [];
  const ok = (l: unknown): l is LonLat[] => Array.isArray(l) && l.length >= 2 && l.every(isLonLat);
  if (g.type === "LineString" && ok(g.coordinates)) return [g.coordinates];
  if (g.type === "MultiLineString" && Array.isArray(g.coordinates)) return g.coordinates.filter(ok);
  return [];
}

/** The points of a geometry, each [lon, lat] or [lon, lat, z]; empty for other geometries. */
function pointsOf(g: GeoFeature["geometry"]): LonLat[] {
  if (!g) return [];
  if (g.type === "Point" && isLonLat(g.coordinates)) return [g.coordinates];
  if (g.type === "MultiPoint" && Array.isArray(g.coordinates)) return g.coordinates.filter(isLonLat);
  return [];
}

/** One position for an object: a point as it is, a line or area by the mean of its points (closing point left out). */
function placeOf(g: GeoFeature["geometry"]): LonLat | null {
  const p = pointsOf(g);
  if (p.length === 1) return p[0]!;
  const ring = linesOf(g)[0] ?? polygonsOf(g)[0]?.[0];
  if (!ring) return null;
  const pts = ring.length > 2 && ring[0]![0] === ring[ring.length - 1]![0] && ring[0]![1] === ring[ring.length - 1]![1] ? ring.slice(0, -1) : ring;
  return [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
}

const round4 = (x: number): number => Math.round(x * 1e4) / 1e4;

/** Rings in the frame (as given, closing point kept), with the box round them. */
interface FramePolygon {
  rings: Vec2[][];
  w: number;
  s: number;
  e: number;
  n: number;
  props: Record<string, unknown>;
}

/** The east positions, sorted, where the rings cross the line of northing `n` (even-odd: holes count). */
function crossings(p: FramePolygon, n: number): number[] {
  const xs: number[] = [];
  for (const r of p.rings) {
    for (let k = 0; k + 1 < r.length; k++) {
      const a = r[k]!, b = r[k + 1]!;
      if (a.n > n !== b.n > n) xs.push(a.e + ((n - a.n) * (b.e - a.e)) / (b.n - a.n));
    }
  }
  return xs.sort((x, y) => x - y);
}

// ---- tide tables ----

/** The tidal stream file read and checked; throws with a plain message when it is not right. */
export function readTidalStreams(x: unknown, origin: { lat: number; lon: number }): { port: string; source: string; diamonds: TidalDiamond[] } {
  const f = x as Partial<TidalStreamFile> | null;
  const bad = (m: string): never => {
    throw new Error(`Tidal stream file: ${m}`);
  };
  if (!f || typeof f !== "object") bad("not a JSON object.");
  if (f!.format !== "roc-arpa-tidal-streams/1") bad('"format" must be "roc-arpa-tidal-streams/1".');
  if (typeof f!.port !== "string" || !f!.port.trim()) bad('"port" (the reference port) is required.');
  if (typeof f!.source !== "string" || !f!.source.trim()) bad('"source" (where the figures come from) is required.');
  if (!Array.isArray(f!.diamonds) || f!.diamonds.length === 0) bad('"diamonds" must be a list of at least one diamond.');
  const diamonds = f!.diamonds!.map((d, i): TidalDiamond => {
    const name = `diamond ${i + 1}${d && typeof d.id === "string" ? ` (${d.id})` : ""}`;
    if (!d || typeof d.id !== "string" || !d.id.trim()) bad(`${name}: "id" (its letter) is required.`);
    if (typeof d.lat !== "number" || typeof d.lon !== "number" || Math.abs(d.lat) > 85 || Math.abs(d.lon) > 180) bad(`${name}: "lat" and "lon" in degrees are required.`);
    if (!Array.isArray(d.hours) || d.hours.length !== 13) bad(`${name}: "hours" must have 13 entries, HW-6 to HW+6.`);
    const hours = d.hours.map((h, k) => {
      if (!h || h.hour !== k - 6) bad(`${name}: entry ${k + 1} must be "hour": ${k - 6} (the hours in order, HW-6 to HW+6).`);
      if (typeof h.set !== "number" || h.set < 0 || h.set > 360) bad(`${name}, HW${k - 6 >= 0 ? "+" : ""}${k - 6}: "set" must be degrees true, 0 to 360.`);
      if (typeof h.spring !== "number" || typeof h.neap !== "number" || h.spring < 0 || h.neap < 0) bad(`${name}, HW${k - 6 >= 0 ? "+" : ""}${k - 6}: "spring" and "neap" rates must be knots, 0 or more.`);
      return { set: h.set % 360, spring: h.spring, neap: h.neap };
    });
    const p = positionOfLatLon(origin, d.lat, d.lon);
    return { id: d.id.trim(), pos: { e: round4(p.e), n: round4(p.n) }, hours };
  });
  return { port: f!.port!.trim(), source: f!.source!.trim(), diamonds };
}

/** The tide height file read and checked; throws with a plain message when it is not right. */
export function readTideHeights(x: unknown): { port: string; source: string; heights: TideHeights } {
  const f = x as Partial<TideHeightFile> | null;
  const bad = (m: string): never => {
    throw new Error(`Tide height file: ${m}`);
  };
  if (!f || typeof f !== "object") bad("not a JSON object.");
  if (f!.format !== "roc-arpa-tide-heights/1") bad('"format" must be "roc-arpa-tide-heights/1".');
  if (typeof f!.port !== "string" || !f!.port.trim()) bad('"port" (the reference port) is required.');
  if (typeof f!.source !== "string" || !f!.source.trim()) bad('"source" (where the figures come from) is required.');
  const v = [f!.mhws, f!.mhwn, f!.mlwn, f!.mlws];
  if (!v.every((h) => typeof h === "number" && Number.isFinite(h))) bad('"mhws", "mhwn", "mlwn" and "mlws" (metres above chart datum) are required.');
  if (!(f!.mhws! >= f!.mhwn! && f!.mhwn! > f!.mlwn! && f!.mlwn! >= f!.mlws!)) bad("the heights must be in the order MHWS >= MHWN > MLWN >= MLWS.");
  return { port: f!.port!.trim(), source: f!.source!.trim(), heights: { mhws: f!.mhws!, mhwn: f!.mhwn!, mlwn: f!.mlwn!, mlws: f!.mlws! } };
}

// ---- the area ----

/**
 * Turn the S-57 layers and tide tables into an exercise area:
 *
 *  - Land: each LNDARE polygon's outer ring is a closed, land-only outline (holes, such as lakes, are left out: the
 *    whole outline counts as land). COALNE lines are the shoreline that paints. Without COALNE, the LNDARE outlines
 *    paint instead (with a warning: their sides include the edges of the cell). LNDARE points and lines are ignored.
 *  - Depths: a grid `cellNm` apart over the box, each node:
 *      on land (inside an LNDARE polygon): 0;
 *      inside a DEPARE or DRGARE polygon (holes respected) with range DRVAL1..DRVAL2: the inverse-distance-squared
 *        mean of the soundings (SOUNDG) and of the points of the depth contours (DEPCNT, VALDCO; taken every half a
 *        cell along each line) within `sampleRadiusNm`, held inside DRVAL1..DRVAL2; with none in reach, DRVAL1;
 *      anywhere else (outside the data, or unsurveyed): 0, with a warning;
 *    then cut down to whole metres (never rounded up, so the grid is never deeper than the chart) and no less than 0
 *    (drying heights read 0).
 *  - Soundings: kept as they are (depth in Z, or in the DEPTH attribute that GDAL's ADD_SOUNDG_DEPTH adds).
 *  - Buoys and beacons: see `s57BuoyOrBeacon`. Light vessels and light floats (LITVES, LITFLT) as light vessels.
 *    LIGHTS at the same place as a mark (within SAME_PLACE_NM) are that mark's light; other LIGHTS are lights on their
 *    own (a major light when its range VALNMR is MAJOR_LIGHT_RANGE_NM or more, PLACEHOLDER). A racon (RTPBCN, its
 *    letter from SIGGRP) or a radar reflector (RADRFL) at the same place as a mark is put on it.
 *  - Dangers: see `s57Danger`.
 */
export function importChartArea(input: ChartImportInput): ChartImportResult {
  const warnings: string[] = [];
  for (const k of ["source", "edition", "licence"] as const) if (!input[k] || !input[k].trim()) throw new Error(`The ${k} of the chart data must be given.`);
  if (!CHART_AREA_ID.test(input.id)) throw new Error(`Area id "${input.id}": use lower case letters, figures and hyphens, starting with a letter.`);
  const layers: Record<string, GeoFeature[]> = {};
  for (const [k, v] of Object.entries(input.layers)) layers[k.toUpperCase()] = [...(layers[k.toUpperCase()] ?? []), ...v];
  const layer = (k: string): GeoFeature[] => layers[k] ?? [];
  const used: Record<string, number> = {};
  const ignored: Record<string, number> = {};
  const use = (k: string): void => void (used[k] = (used[k] ?? 0) + 1);
  const skip = (k: string, n = 1): void => void (ignored[k] = (ignored[k] ?? 0) + n);
  for (const [k, v] of Object.entries(layers)) if (!(S57_READ as readonly string[]).includes(k)) skip(k, v.length);

  // Every position in the layers that are read: they must be longitude and latitude in degrees. The box is as
  // given, else round all of them.
  let s = Infinity, n = -Infinity, w = Infinity, e = -Infinity;
  let outOfRange: LonLat | null = null;
  const see = (p: LonLat): void => {
    if (Math.abs(p[0]) > 180 || Math.abs(p[1]) > 90) outOfRange ??= p;
    s = Math.min(s, p[1]); n = Math.max(n, p[1]); w = Math.min(w, p[0]); e = Math.max(e, p[0]);
  };
  for (const k of S57_READ) for (const f of layer(k)) {
    for (const p of pointsOf(f.geometry)) see(p);
    for (const l of linesOf(f.geometry)) l.forEach(see);
    for (const poly of polygonsOf(f.geometry)) poly.forEach((r) => r.forEach(see));
  }
  if (outOfRange) {
    const [lon, lat] = outOfRange as LonLat;
    throw new Error(`A position is not longitude and latitude in degrees (${lon}, ${lat}). Export the chart in WGS 84 (EPSG:4326), not in metres (for example EPSG:3857).`);
  }
  let box = input.box;
  if (!box) {
    if (s > n) throw new Error("No positions in the layers that are read: nothing to import.");
    box = { south: s, north: n, west: w, east: e };
  }
  if (!(box.north > box.south && box.east > box.west)) throw new Error("The box must have north above south and east above west (degrees; no crossing of 180).");
  const origin = input.origin ?? { lat: (box.south + box.north) / 2, lon: (box.west + box.east) / 2 };
  const at = (p: LonLat): Vec2 => positionOfLatLon(origin, p[1], p[0]);
  const at4 = (p: LonLat): Vec2 => {
    const q = at(p);
    return { e: round4(q.e), n: round4(q.n) };
  };
  const framePolys = (k: string): FramePolygon[] =>
    layer(k).flatMap((f) => {
      const polys = polygonsOf(f.geometry);
      if (polys.length === 0) skip(`${k} (not an area)`);
      else use(k);
      return polys.map((poly) => {
        const rings = poly.map((r) => r.map(at));
        return { rings, ...boundsOf(rings.flat()), props: f.properties ?? {} };
      });
    });

  // ---- land and coastline ----
  const land = framePolys("LNDARE");
  const shoreline = layer("COALNE").flatMap((f) => {
    const ls = linesOf(f.geometry);
    if (ls.length === 0) skip("COALNE (not a line)");
    else use("COALNE");
    return ls.map((l) => ({ l, name: s57Text(f.properties?.["OBJNAM"]) }));
  });
  const landOnly = shoreline.length > 0;
  if (land.length && !landOnly) warnings.push("No COALNE (coastline) layer: the outlines of the land areas paint as the shoreline, including where they are only the edge of a chart cell.");
  const open = (r: Vec2[]): Vec2[] => (r.length > 2 && r[0]!.e === r[r.length - 1]!.e && r[0]!.n === r[r.length - 1]!.n ? r.slice(0, -1) : r);
  const coasts: Coast[] = [
    ...land.map((p, i): Coast => ({
      name: s57Text(p.props["OBJNAM"]) || `Land ${i + 1}`,
      closed: true,
      ...(landOnly ? { landOnly: true } : {}),
      points: open(p.rings[0]!).map((q) => ({ e: round4(q.e), n: round4(q.n) })),
    })),
    ...shoreline.map(({ l, name }, i): Coast => ({ name: name || `Coastline ${i + 1}`, closed: false, points: l.map(at4) })),
  ];
  if (!land.length && !shoreline.length) warnings.push("No land: neither LNDARE nor COALNE was given.");

  // ---- soundings and contour points ----
  const soundings: ChartAreaSounding[] = [];
  for (const f of layer("SOUNDG")) {
    const pts = pointsOf(f.geometry);
    const attr = s57Num(f.properties?.["DEPTH"]);
    let n = 0;
    for (const p of pts) {
      const z = typeof p[2] === "number" && Number.isFinite(p[2]) ? p[2] : pts.length === 1 ? attr : null;
      if (z === null) continue;
      soundings.push({ pos: at4(p), depthM: Math.round(z * 10) / 10 });
      n++;
    }
    if (n) use("SOUNDG");
    else skip("SOUNDG (no depth)");
  }
  const cellNm = input.cellNm ?? DEFAULT_CELL_NM;
  if (!(cellNm > 0)) throw new Error("The grid spacing must be above 0 NM.");
  const reach = input.sampleRadiusNm ?? 2 * cellNm;
  if (!(reach > 0)) throw new Error("The reach of the soundings must be above 0 NM.");
  const samples: { pos: Vec2; d: number }[] = soundings.map((s) => ({ pos: s.pos, d: s.depthM }));
  for (const f of layer("DEPCNT")) {
    const v = s57Num(f.properties?.["VALDCO"]);
    const ls = linesOf(f.geometry);
    if (v === null || ls.length === 0) {
      skip("DEPCNT (no VALDCO or not a line)");
      continue;
    }
    use("DEPCNT");
    for (const l of ls) {
      const pts = l.map(at);
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k]!, b = pts[k + 1]!;
        const steps = Math.max(1, Math.ceil(Math.hypot(b.e - a.e, b.n - a.n) / (cellNm / 2)));
        for (let s = 0; s < steps; s++) samples.push({ pos: { e: a.e + ((b.e - a.e) * s) / steps, n: a.n + ((b.n - a.n) * s) / steps }, d: v });
      }
      samples.push({ pos: pts[pts.length - 1]!, d: v });
    }
  }

  // ---- depth grid ----
  const areas = [...framePolys("DEPARE"), ...framePolys("DRGARE")].filter((p) => {
    if (s57Num(p.props["DRVAL1"]) === null) {
      skip("DEPARE/DRGARE (no DRVAL1)");
      return false;
    }
    return true;
  });
  let depths: ChartArea["depths"] = null;
  if (areas.length) {
    const corners = [[box.south, box.west], [box.south, box.east], [box.north, box.west], [box.north, box.east]].map(([la, lo]) => positionOfLatLon(origin, la!, lo!));
    const e0 = Math.min(...corners.map((c) => c.e));
    const e1 = Math.max(...corners.map((c) => c.e));
    const n0 = (box.south - origin.lat) * 60;
    const n1 = (box.north - origin.lat) * 60;
    const cols = Math.floor((e1 - e0) / cellNm + 1e-9) + 1;
    const rows = Math.floor((n1 - n0) / cellNm + 1e-9) + 1;
    if (cols * rows > 4e6) throw new Error(`The depth grid would have ${cols} x ${rows} nodes: give a larger spacing or a smaller box.`);
    // Which depth area (index + 1) or land (-1) each node is in; 0 none.
    const owner = new Int32Array(cols * rows);
    const fill = (polys: FramePolygon[], mark: (k: number) => number): void => {
      polys.forEach((p, k) => {
        const j0 = Math.max(0, Math.ceil((p.s - EDGE_NM - n0) / cellNm)), j1 = Math.min(rows - 1, Math.floor((p.n + EDGE_NM - n0) / cellNm));
        for (let j = j0; j <= j1; j++) {
          // A node on the polygon's edge is inside it (the scan line is kept a hair inside the top and bottom).
          const xs = crossings(p, Math.min(p.n - EDGE_NM, Math.max(p.s + EDGE_NM, n0 + j * cellNm)));
          for (let q = 0; q + 1 < xs.length; q += 2) {
            const i0 = Math.max(0, Math.ceil((xs[q]! - EDGE_NM - e0) / cellNm)), i1 = Math.min(cols - 1, Math.floor((xs[q + 1]! + EDGE_NM - e0) / cellNm));
            for (let i = i0; i <= i1; i++) owner[j * cols + i] = mark(k);
          }
        }
      });
    };
    fill(areas, (k) => k + 1);
    fill(land, () => -1);
    // The samples in buckets `reach` square.
    const buckets = new Map<string, { pos: Vec2; d: number }[]>();
    const key = (e: number, n: number): string => `${Math.floor(e / reach)},${Math.floor(n / reach)}`;
    for (const s of samples) {
      const kk = key(s.pos.e, s.pos.n);
      const b = buckets.get(kk);
      if (b) b.push(s);
      else buckets.set(kk, [s]);
    }
    const grid = new Float32Array(cols * rows);
    let unknown = 0;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const o = owner[j * cols + i]!;
        if (o <= 0) {
          if (o === 0) unknown++;
          continue;
        }
        const a = areas[o - 1]!;
        const lo = s57Num(a.props["DRVAL1"])!;
        const hi = s57Num(a.props["DRVAL2"]) ?? Infinity;
        const p = { e: e0 + i * cellNm, n: n0 + j * cellNm };
        let wsum = 0, dsum = 0, exact: number | null = null;
        const bi = Math.floor(p.e / reach), bj = Math.floor(p.n / reach);
        for (let dj = -1; dj <= 1 && exact === null; dj++) {
          for (let di = -1; di <= 1 && exact === null; di++) {
            for (const s of buckets.get(`${bi + di},${bj + dj}`) ?? []) {
              const dist = Math.hypot(s.pos.e - p.e, s.pos.n - p.n);
              if (dist > reach) continue;
              if (dist < 1e-9) {
                exact = s.d;
                break;
              }
              wsum += 1 / (dist * dist);
              dsum += s.d / (dist * dist);
            }
          }
        }
        const est = exact ?? (wsum > 0 ? dsum / wsum : lo);
        const d = Math.min(hi, Math.max(lo, est));
        grid[j * cols + i] = Math.max(0, Math.floor(d + 1e-6));
      }
    }
    if (unknown) warnings.push(`${unknown} of the ${cols * rows} depth grid nodes are in no depth area and not on land (outside the data, or unsurveyed): they read 0 m.`);
    depths = packDepths({ e0: round4(e0), n0: round4(n0), cellNm, cols, rows, depths: grid });
  } else warnings.push("No depth areas (DEPARE): the area has no depths.");

  // ---- sea marks ----
  const marks: SeaMark[] = [];
  const pointOf = (k: string, f: GeoFeature): Vec2 | null => {
    const p = placeOf(f.geometry);
    if (!p) skip(`${k} (no position)`);
    return p ? at4(p) : null;
  };
  for (const k of [...S57_BUOYS, ...S57_BEACONS]) {
    for (const f of layer(k)) {
      const pos = pointOf(k, f);
      if (!pos) continue;
      const m = s57BuoyOrBeacon(k, f.properties ?? {}, pos);
      if (!m) {
        skip(k);
        continue;
      }
      use(k);
      marks.push(m);
    }
  }
  for (const k of ["LITVES", "LITFLT"]) {
    for (const f of layer(k)) {
      const pos = pointOf(k, f);
      if (!pos) continue;
      use(k);
      const colours = s57Colours(f.properties?.["COLOUR"]);
      marks.push({ name: s57Text(f.properties?.["OBJNAM"]) || (k === "LITVES" ? "Light vessel" : "Light float"), shape: "light-vessel", category: "major-light", pos, ...(colours ? { colours } : {}) });
    }
  }
  const near = (a: Vec2, b: Vec2): boolean => Math.hypot(a.e - b.e, a.n - b.n) <= SAME_PLACE_NM;
  // Lights: the sectors at one place are one light.
  const lightGroups: { pos: Vec2; props: Record<string, unknown>[] }[] = [];
  for (const f of layer("LIGHTS")) {
    const pos = pointOf("LIGHTS", f);
    if (!pos) continue;
    use("LIGHTS");
    const g = lightGroups.find((x) => near(x.pos, pos));
    if (g) g.props.push(f.properties ?? {});
    else lightGroups.push({ pos, props: [f.properties ?? {}] });
  }
  const carriers = marks.slice();
  for (const g of lightGroups) {
    const text = s57LightText(g.props);
    const on = carriers.find((m) => near(m.pos, g.pos));
    if (on) {
      on.light = text;
      continue;
    }
    const ranges = g.props.map((p) => s57Num(p["VALNMR"])).filter((r): r is number => r !== null);
    const major = ranges.length > 0 && Math.max(...ranges) >= MAJOR_LIGHT_RANGE_NM;
    const named = g.props.map((p) => s57Text(p["OBJNAM"])).find(Boolean);
    const m: SeaMark = { name: named || "Light", shape: "light", category: major ? "major-light" : "minor-light", pos: g.pos, light: text };
    marks.push(m);
  }
  for (const f of layer("RTPBCN")) {
    const pos = pointOf("RTPBCN", f);
    if (!pos) continue;
    const letter = s57Text(f.properties?.["SIGGRP"]).replace(/Mo|[()\s]/g, "").toUpperCase();
    const on = marks.find((m) => near(m.pos, pos));
    if (!on) {
      skip("RTPBCN (not on a buoy, beacon or light)");
      continue;
    }
    use("RTPBCN");
    on.racon = /^[A-Z0-9]$/.test(letter) ? letter : "?";
  }
  for (const f of layer("RADRFL")) {
    const pos = pointOf("RADRFL", f);
    if (!pos) continue;
    const on = marks.find((m) => near(m.pos, pos));
    if (!on) {
      skip("RADRFL (not on a buoy, beacon or light)");
      continue;
    }
    use("RADRFL");
    on.reflector = true;
  }
  for (const k of S57_DANGERS) {
    for (const f of layer(k)) {
      const pos = pointOf(k, f);
      if (!pos) continue;
      const m = s57Danger(k, f.properties ?? {}, pos);
      if (m) {
        use(k);
        marks.push(m);
      }
    }
  }
  marks.sort((a, b) => b.pos.n - a.pos.n || a.pos.e - b.pos.e);

  // ---- tide ----
  let tide: ChartAreaTide | null = null;
  const st = input.streams !== undefined ? readTidalStreams(input.streams, origin) : null;
  const ht = input.heights !== undefined ? readTideHeights(input.heights) : null;
  if (st && ht && st.port !== ht.port) warnings.push(`The stream table is from HW at ${st.port} but the heights are for ${ht.port}.`);
  if (st || ht) {
    const sources = [...new Set([st?.source, ht?.source].filter((s): s is string => !!s))];
    tide = {
      port: st?.port ?? ht!.port,
      diamonds: st?.diamonds ?? [],
      heights: ht?.heights ?? null,
      note: `Tidal ${st && ht ? "streams and heights" : st ? "streams" : "heights"}: ${sources.join("; ")}. Training simulator, not for navigation.`,
    };
  } else warnings.push("No tidal stream table or tide heights given: the area has no tide of its own.");

  const area: ChartArea = {
    id: input.id,
    title: input.title,
    source: input.source.trim(),
    edition: input.edition.trim(),
    licence: input.licence.trim(),
    origin: { lat: origin.lat, lon: origin.lon },
    box: { ...box },
    coasts,
    depths,
    soundings,
    seaMarks: marks,
    tide,
    used,
    ignored,
  };
  return { area, warnings };
}
