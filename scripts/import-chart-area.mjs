// Makes an exercise area of the simulator from official chart data: src/engine/chart-areas/<id>.ts, and the list of
// imported areas src/engine/chart-areas/index.ts. The area then appears like the four real areas: a scenario uses it
// by its id ("terrain": "<id>"), and one scenario per imported area is offered at the end of the list.
//
// Full instructions: docs/certification/18-CHART-IMPORT.md. In short:
//
//   1. Convert the ENC cell(s) with GDAL, one GeoJSON file per S-57 object class, named as GDAL names the layer
//      (<CLASS>.geojson; for several cells <CLASS>.<cell>.geojson):
//        ogr2ogr -f GeoJSON -oo SPLIT_MULTIPOINT=ON -oo ADD_SOUNDG_DEPTH=ON chart/SOUNDG.geojson CELL.000 SOUNDG
//        ogr2ogr -f GeoJSON chart/LNDARE.geojson CELL.000 LNDARE      (and so on for each class)
//   2. Write the tidal stream table and the tide heights as JSON (formats in the document above).
//   3. node scripts/import-chart-area.mjs <folder> --id <id> --title "<title>" \
//        --source "<data source>" --edition "<edition and date>" --licence "<licence>" \
//        [--streams streams.json] [--heights heights.json] [--origin LAT,LON] [--box S,N,W,E] \
//        [--cell-nm 0.1] [--reach-nm 0.2] [--out-dir src/engine/chart-areas]
//
// --source, --edition and --licence are REQUIRED: the importer refuses to run without them, so that no chart data is
// imported without a record of where it came from and the licence it is used under. ENC data from a hydrographic
// office is licensed; the institute must hold a licence that allows its use in a simulator.
//
// The reading of the data is the simulator's own (src/engine/chart-import.ts), so it is tested with the rest.
// Keep the input files out of the repository. Training simulator, not type approved, not for navigation.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "esbuild";

const USAGE = `Usage: node scripts/import-chart-area.mjs <folder of GeoJSON layers> --id <id> --title "<title>"
         --source "<data source>" --edition "<edition>" --licence "<licence>"
         [--streams <tidal streams JSON>] [--heights <tide heights JSON>] [--origin LAT,LON] [--box S,N,W,E]
         [--cell-nm <grid spacing, NM>] [--reach-nm <reach of soundings, NM>] [--out-dir <folder>]
See docs/certification/18-CHART-IMPORT.md.`;

function fail(message, code = 2) {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(code);
}

// ---- the command line ----
const VALUE_OPTIONS = ["id", "title", "source", "edition", "licence", "streams", "heights", "origin", "box", "cell-nm", "reach-nm", "out-dir"];
const opts = {};
const positional = [];
const argv = process.argv.slice(2);
for (let k = 0; k < argv.length; k++) {
  const a = argv[k];
  if (a === "--help" || a === "-h") {
    console.log(USAGE);
    process.exit(0);
  }
  if (a.startsWith("--")) {
    const eq = a.indexOf("=");
    const name = eq > 0 ? a.slice(2, eq) : a.slice(2);
    if (!VALUE_OPTIONS.includes(name)) fail(`Unknown option --${name}.`);
    const value = eq > 0 ? a.slice(eq + 1) : argv[++k];
    if (value === undefined) fail(`--${name} needs a value.`);
    opts[name] = value;
  } else positional.push(a);
}
// The licence first: nothing is read before the data's source, edition and licence are on record.
const missing = ["source", "edition", "licence"].filter((k) => !opts[k] || !String(opts[k]).trim());
if (missing.length) {
  fail(`Refused: ${missing.map((k) => `--${k}`).join(", ")} ${missing.length > 1 ? "are" : "is"} required. Chart data is licensed: record the data source, its edition and the licence it is used under (one that allows use in a simulator).`);
}
for (const k of ["id", "title"]) if (!opts[k] || !String(opts[k]).trim()) fail(`--${k} is required.`);
if (positional.length !== 1) fail("Give one folder of GeoJSON layers.");
const folder = positional[0];
if (!existsSync(folder)) fail(`No folder ${folder}.`);

const numbers = (text, count, name) => {
  const v = String(text).split(",").map((x) => Number(x.trim()));
  if (v.length !== count || !v.every(Number.isFinite)) fail(`--${name} needs ${count} numbers separated by commas.`);
  return v;
};
const origin = opts.origin ? (([lat, lon]) => ({ lat, lon }))(numbers(opts.origin, 2, "origin")) : undefined;
const box = opts.box ? (([south, north, west, east]) => ({ south, north, west, east }))(numbers(opts.box, 4, "box")) : undefined;
const cellNm = opts["cell-nm"] !== undefined ? numbers(opts["cell-nm"], 1, "cell-nm")[0] : undefined;
const reachNm = opts["reach-nm"] !== undefined ? numbers(opts["reach-nm"], 1, "reach-nm")[0] : undefined;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.resolve(opts["out-dir"] ?? path.join(root, "src", "engine", "chart-areas"));

// ---- the layers: one GeoJSON file per object class, named <CLASS>.geojson or <CLASS>.json ----
const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    fail(`${file}: not JSON (${e.message}).`, 1);
  }
};
const layers = {};
for (const name of readdirSync(folder).sort()) {
  // <CLASS>.geojson, or <CLASS>.<anything>.geojson for the same class from several cells (LNDARE.GB4X0001.geojson).
  const m = /^([A-Za-z_]{6})(?:\.[^/\\]+)?\.(?:geo)?json$/i.exec(name);
  if (!m) continue;
  const j = readJson(path.join(folder, name));
  if (!Array.isArray(j.features)) fail(`${name}: not a GeoJSON FeatureCollection.`, 1);
  const cls = m[1].toUpperCase();
  layers[cls] = [...(layers[cls] ?? []), ...j.features];
}
if (Object.keys(layers).length === 0) fail(`No <CLASS>.geojson files in ${folder}.`, 1);

// The importer is the simulator's own code (src/engine/chart-import.ts).
const bundled = await build({ entryPoints: [path.join(root, "src", "engine", "chart-import.ts")], bundle: true, format: "esm", platform: "node", write: false });
const { importChartArea } = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString("base64")}`);

let result;
try {
  result = importChartArea({
    id: opts.id.trim(),
    title: opts.title.trim(),
    source: opts.source,
    edition: opts.edition,
    licence: opts.licence,
    layers,
    ...(origin ? { origin } : {}),
    ...(box ? { box } : {}),
    ...(cellNm !== undefined ? { cellNm } : {}),
    ...(reachNm !== undefined ? { sampleRadiusNm: reachNm } : {}),
    ...(opts.streams ? { streams: readJson(opts.streams) } : {}),
    ...(opts.heights ? { heights: readJson(opts.heights) } : {}),
  });
} catch (e) {
  fail(`Not imported: ${e.message}`, 1);
}
const { area, warnings } = result;

// ---- the area module ----
/** Text safe inside a line comment. */
const oneLine = (s) => String(s).replace(/[\r\n]+/g, " ").replace(/\*\//g, "* /");
const counts = (r) => Object.entries(r).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
let typesPath = path.relative(outDir, path.join(root, "src", "engine", "chart-area")).split(path.sep).join("/");
if (!typesPath.startsWith(".")) typesPath = `./${typesPath}`;
const J = (v) => JSON.stringify(v);
const list = (items) => (items.length ? `[\n${items.map((x) => `    ${J(x)},`).join("\n")}\n  ]` : "[]");
const marks = area.seaMarks;
const count = (s) => marks.filter((m) => m.shape === s).length;

let out = `// GENERATED by scripts/import-chart-area.mjs. Do not edit by hand; import the data again instead.
// Exercise area "${oneLine(area.title)}" (id ${area.id}), imported from chart data.
// Data source: ${oneLine(area.source)}
// Edition:     ${oneLine(area.edition)}
// Licence:     ${oneLine(area.licence)}
// The data stays under that licence: do not copy or pass on this file beyond what the licence allows.
// Objects used: ${counts(area.used)}.
// Objects not used: ${counts(area.ignored)}.
// ${area.coasts.length} land outlines and coastlines, ${area.soundings.length} soundings, ${count("buoy")} buoys, ${count("beacon")} beacons, ${count("light")} lights, ${count("light-vessel")} light vessels, ${count("danger")} dangers; ${area.depths ? `depth grid ${area.depths.cols} x ${area.depths.rows} every ${area.depths.cellNm} NM` : "no depths"}; ${area.tide ? `tide: ${area.tide.diamonds.length} diamonds${area.tide.heights ? " and heights" : ""}` : "no tide"}.
// Training simulator, not type approved, not for navigation.
import type { ChartArea } from "${typesPath}";

export const CHART_AREA: ChartArea = {
  id: ${J(area.id)},
  title: ${J(area.title)},
  source: ${J(area.source)},
  edition: ${J(area.edition)},
  licence: ${J(area.licence)},
  origin: ${J(area.origin)},
  box: ${J(area.box)},
  coasts: ${list(area.coasts)},
  depths: ${J(area.depths)},
  soundings: ${list(area.soundings)},
  seaMarks: ${list(area.seaMarks)},
  tide: ${area.tide ? `{\n    port: ${J(area.tide.port)},\n    diamonds: ${list(area.tide.diamonds).replace(/\n/g, "\n  ")},\n    heights: ${J(area.tide.heights)},\n    note: ${J(area.tide.note)},\n  }` : "null"},
  used: ${J(area.used)},
  ignored: ${J(area.ignored)},
};
`;
mkdirSync(outDir, { recursive: true });
const target = path.join(outDir, `${area.id}.ts`);
writeFileSync(target, out);

// ---- the list of imported areas: every module in the folder ----
const ids = readdirSync(outDir).filter((f) => /^[a-z][a-z0-9-]*\.ts$/.test(f) && f !== "index.ts").map((f) => f.slice(0, -3)).sort();
const ident = (id) => `area_${id.replace(/-/g, "_")}`;
const index = `// GENERATED by scripts/import-chart-area.mjs: the exercise areas imported from chart data, one module each in
// this folder. Do not edit by hand; run the importer again (docs/certification/18-CHART-IMPORT.md).
import type { ChartArea } from "${typesPath}";
${ids.map((id) => `import { CHART_AREA as ${ident(id)} } from "./${id}";`).join("\n")}

export const IMPORTED_CHART_AREAS: ChartArea[] = [${ids.map(ident).join(", ")}];
`;
writeFileSync(path.join(outDir, "index.ts"), index);

console.log(`${area.title} (${area.id}): ${area.coasts.length} land outlines and coastlines, ${area.soundings.length} soundings, ${count("buoy")} buoys, ${count("beacon")} beacons, ${count("light")} lights, ${count("danger")} dangers, ${area.depths ? `depths ${area.depths.cols} x ${area.depths.rows}` : "no depths"}, ${area.tide ? "tide" : "no tide"}.`);
console.log(`Used: ${counts(area.used)}. Not used: ${counts(area.ignored)}.`);
for (const w of warnings) console.log(`Warning: ${w}`);
console.log(`Written ${target} (${(out.length / 1024).toFixed(0)} KB) and ${path.join(outDir, "index.ts")} (${ids.length} area${ids.length === 1 ? "" : "s"}).`);
