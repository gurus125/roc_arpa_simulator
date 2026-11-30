// Manoeuvring booklet and wheelhouse poster of the simulator's own-ship models (DNV-ST-0033, April 2025,
// Appendix A.12.3 and A.12.4; layout after IMO resolution A.601(15)), as printable HTML.
//
//   node scripts/ship-booklet.mjs [--ship <id>|all] [--out <folder>] [--compare <booklet.json>]
//
//   --ship     ship type id from src/core/shipmodel.ts (container, bulk, tanker, coaster, vlcc, yukun) or
//              "all" (default).
//   --out      output folder (default release/ship-booklets, which git ignores).
//   --compare  a real ship's figures in the data-sheet format (docs/certification/15-SHIP-DATA-TEMPLATE.json):
//              also writes <ship>-verification.html comparing the model's simulated trials with them. The
//              model compared is the sheet's modelId, or --ship.
//
// All the figures come from the simulator's own code (src/core/ship-data.ts, src/core/manoeuvre-trials.ts,
// bundled here with esbuild), so the booklet cannot drift from the model. Every figure is marked with its
// source. SIMULATOR MODEL DATA, NOT A REAL SHIP'S DATA. TRAINING SIMULATOR, NOT FOR NAVIGATION.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "esbuild";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const shipArg = opt("ship", "all");
const outDir = path.resolve(opt("out", path.join(root, "release", "ship-booklets")));
const compareFile = opt("compare", null);

const bundled = await build({
  stdin: { contents: 'export * from "./src/core/shipmodel"; export * from "./src/core/ship-data"; export * from "./src/core/manoeuvre-trials";', resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", platform: "node", write: false, logLevel: "warning",
});
const core = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString("base64")}`);
const { SHIP_TYPES, SHIP_DATA_SHEETS, runAllTrials, fieldStatus, hasEstimates, compareWithBooklet, sheetFromJson, shipTypeById } = core;

export const BANNER = "Simulator model data — not a real ship's data; not for navigation";
const FOOTER = "ROC / ARPA radar simulator · version 0.6.0 · Training simulator, not type approved, not for navigation. Figures are from the simulator's ship model, calm deep water, no wind.";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v, d = 0) => (v === null || v === undefined || Number.isNaN(v) ? "—" : Number(v).toFixed(d));
const SIM = "simulated";
const tag = (source, note) => `<span class="src src-${esc(source.replace(/\s/g, "-"))}"${note ? ` title="${esc(note)}"` : ""}>${esc(source)}</span>`;
const sv = (s, d = 1, unit = "") => {
  if (!s) return `<span class="missing">not supplied</span>`;
  const v = s.range ? `${num(s.range[0], d)} to ${num(s.range[1], d)}` : typeof s.value === "number" ? num(s.value, d) : s.value === null ? "—" : esc(s.value);
  return `${v}${unit ? ` ${unit}` : ""} ${tag(s.source, s.note)}`;
};
const simv = (v, d = 0, unit = "") => `${num(v, d)}${unit ? ` ${unit}` : ""} ${tag(SIM, "Result of the simulator's trial on the ship model (src/core/manoeuvre-trials.ts)")}`;
const cables = (m) => (m === null || m === undefined ? "—" : (m / 185.2).toFixed(1));
const minsec = (s) => (s === null || s === undefined ? "—" : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")} s`);

const CSS = `
:root { --ink:#111; --line:#999; --warn:#b00020; --muted:#555; }
* { box-sizing: border-box; }
body { font: 10.5pt/1.35 "Segoe UI", Arial, sans-serif; color: var(--ink); background: #fff; margin: 0; padding: 16px; }
.page { max-width: 190mm; margin: 0 auto; }
h1 { font-size: 16pt; margin: 4px 0; } h2 { font-size: 12.5pt; border-bottom: 2px solid var(--ink); margin: 18px 0 6px; padding-bottom: 2px; } h3 { font-size: 11pt; margin: 10px 0 4px; }
.banner { border: 3px solid var(--warn); color: var(--warn); font-weight: 700; text-align: center; padding: 6px; margin: 6px 0; font-size: 12pt; }
table { border-collapse: collapse; width: 100%; margin: 4px 0 8px; } td, th { border: 1px solid var(--line); padding: 2px 5px; text-align: left; vertical-align: top; } th { background: #eee; }
td.n { text-align: right; white-space: nowrap; }
.src { font-size: 7.5pt; border: 1px solid currentColor; border-radius: 3px; padding: 0 3px; margin-left: 3px; white-space: nowrap; color: var(--muted); }
.src-estimate, .src-placeholder { color: var(--warn); } .src-trial, .src-measured { color: #006400; } .src-model-test, .src-published { color: #004a99; }
.missing { color: var(--warn); font-style: italic; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } @media (max-width: 640px) { .grid2 { grid-template-columns: 1fr; } }
.poster { border: 3px solid var(--ink); padding: 10px; }
footer { margin-top: 16px; border-top: 1px solid var(--line); padding-top: 4px; font-size: 8pt; color: var(--muted); }
svg { width: 100%; height: auto; background: #fff; } .small { font-size: 8.5pt; color: var(--muted); }
@media print { body { padding: 0; } .pb { page-break-before: always; } @page { size: A4; margin: 12mm; } }
`;

function page(title, body, banner) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head>
<body><div class="page">
${banner ? `<div class="banner">${esc(BANNER)}</div>` : ""}
${body}
${banner ? `<div class="banner">${esc(BANNER)}</div>` : ""}
<footer>${esc(FOOTER)} Generated by scripts/ship-booklet.mjs.</footer>
</div></body></html>
`;
}

/** Turning circles (port and starboard tracks), metres, start at the origin heading north. */
function turningSvg(rep) {
  const tracks = [["Starboard", rep.tracks.turningStarboard, "#004a99"], ["Port", rep.tracks.turningPort, "#b00020"], ["Starboard, half ahead", rep.tracks.turningHalfStarboard, "#888"]];
  const pts = tracks.flatMap(([, t]) => t);
  const L = rep.lengthM;
  let minX = Math.min(0, ...pts.map((p) => p.x)) - L / 2, maxX = Math.max(0, ...pts.map((p) => p.x)) + L / 2;
  let minY = Math.min(0, ...pts.map((p) => p.y)) - L / 2, maxY = Math.max(0, ...pts.map((p) => p.y)) + L / 2;
  const W = 520, H = Math.round(W * (maxY - minY) / (maxX - minX));
  const sx = (x) => ((x - minX) / (maxX - minX)) * W;
  const sy = (y) => H - ((y - minY) / (maxY - minY)) * H;
  let grid = "";
  for (let g = Math.ceil(minX / L) * L; g <= maxX; g += L) grid += `<line x1="${sx(g).toFixed(1)}" y1="0" x2="${sx(g).toFixed(1)}" y2="${H}" stroke="#ddd"/>`;
  for (let g = Math.ceil(minY / L) * L; g <= maxY; g += L) grid += `<line x1="0" y1="${sy(g).toFixed(1)}" x2="${W}" y2="${sy(g).toFixed(1)}" stroke="#ddd"/>`;
  const paths = tracks.map(([name, t, col]) => `<polyline fill="none" stroke="${col}" stroke-width="${name.includes("half") ? 1 : 2}" ${name.includes("half") ? 'stroke-dasharray="4 3"' : ""} points="${t.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ")}"><title>${esc(name)}</title></polyline>`).join("");
  const s = rep.turningStarboard;
  const mark = s.advanceM !== null && s.transferM !== null ? `<circle cx="${sx(s.transferM).toFixed(1)}" cy="${sy(s.advanceM).toFixed(1)}" r="3" fill="#004a99"/><text x="${(sx(s.transferM) + 5).toFixed(1)}" y="${(sy(s.advanceM) - 4).toFixed(1)}" font-size="10">90°</text>` : "";
  const ship = `<polygon points="${sx(0)},${sy(L / 2)} ${sx(-L / 10)},${sy(-L / 2)} ${sx(L / 10)},${sy(-L / 2)}" fill="#111"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Turning circles"><rect width="${W}" height="${H}" fill="#fff" stroke="#999"/>${grid}${paths}${mark}${ship}</svg>
<p class="small">Grid: one ship length (${num(L)} m). Solid: full sea speed ${num(rep.fullSpeedKn, 1)} kn, ${num(s.rudderDeg)}° rudder, starboard (blue) and port (red). Dashed: starboard at half ahead. Start heading 000° at the ship symbol. ${tag(SIM)}</p>`;
}

function particularsRows(sheet) {
  const g = sheet.general ?? {};
  const rows = [
    ["Vessel type", esc(sheet.type)], ["Loading condition", sv(g.loadingCondition)], ["Call sign", sv(g.callSign)], ["Displacement", sv(g.displacementT, 0, "t")], ["Deadweight", sv(g.deadweightT, 0, "t")],
    ["Length overall", sv(g.loaM, 1, "m")], ["Length between perpendiculars", sv(g.lbpM, 1, "m")], ["Breadth", sv(g.breadthM, 1, "m")],
    ["Draught (mean)", sv(g.draughtMeanM, 1, "m")], ["Draught forward / aft", `${sv(g.draughtFwdM, 1, "m")} / ${sv(g.draughtAftM, 1, "m")}`], ["Block coefficient", sv(g.blockCoefficient, 3)],
    ["Radar antenna height above waterline", sv(g.radarAntennaAboveWaterlineM, 1, "m")],
  ];
  return rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
}

function telegraphTable(sheet, rep) {
  const rows = rep.telegraph.slice().reverse().map((r) => `<tr><td>${esc(r.label)}</td><td class="n">— <span class="missing">no rpm</span></td><td class="n">${simv(r.steadyKn, 1, "kn")}</td><td class="n">${r.timeTo90PercentS === null ? "—" : minsec(r.timeTo90PercentS)}</td></tr>`).join("");
  const src = sheet.speed?.telegraph;
  return `<table><tr><th>Telegraph</th><th>rpm</th><th>Speed (calm deep water)</th><th>From rest to 90% of it</th></tr>${rows}</table>
<p class="small">Telegraph steps as fractions of full sea speed: ${src ? tag(src.source, src.note) : '<span class="missing">not supplied</span>'}. The model has no engine or propeller revolutions.</p>`;
}

function stoppingTable(rep) {
  const c = rep.crashStop;
  const coast = rep.coasting.points.map((p) => `<tr><td>Engine STOP from ${num(rep.coasting.approachSpeedKn, 1)} kn, to ${num(p.toSpeedKn, 1)} kn</td><td class="n">${minsec(p.timeS)}</td><td class="n">${simv(p.distanceM, 0, "m")} (${cables(p.distanceM)} cbl)</td></tr>`).join("");
  return `<table><tr><th>Manoeuvre</th><th>Time</th><th>Distance</th></tr>
<tr><td>Crash stop: FULL AHEAD (${num(c.approachSpeedKn, 1)} kn) to FULL ASTERN, track reach to stopped in the water</td><td class="n">${minsec(c.timeS)}</td><td class="n">${simv(c.trackReachM, 0, "m")} (${cables(c.trackReachM)} cbl)</td></tr>
<tr><td>Crash stop: head reach / lateral deviation</td><td></td><td class="n">${simv(c.headReachM, 0, "m")} / ${num(c.lateralDeviationM, 0)} m</td></tr>
${coast}</table>
<p class="small">The model has no propeller side force: in the simulator the ship does not swing in a crash stop (a real single-screw ship does).</p>`;
}

function turningTable(rep) {
  const row = (name, t) => `<tr><td>${name}</td><td class="n">${num(t.approachSpeedKn, 1)}</td><td class="n">${simv(t.advanceM)}</td><td class="n">${simv(t.transferM)}</td><td class="n">${simv(t.tacticalDiameterM)}</td><td class="n">${minsec(t.timeTo90S)}</td><td class="n">${minsec(t.timeTo180S)}</td><td class="n">${num(t.steadySpeedKn, 1)}</td></tr>`;
  return `<table><tr><th>Turn, ${num(rep.turningStarboard.rudderDeg)}° rudder</th><th>Speed kn</th><th>Advance m</th><th>Transfer m</th><th>Tactical diam. m</th><th>To 90°</th><th>To 180°</th><th>Speed in turn kn</th></tr>
${row("Starboard, full sea speed", rep.turningStarboard)}${row("Port, full sea speed", rep.turningPort)}${row("Starboard, half ahead", rep.turningHalfStarboard)}</table>`;
}

function zigzagTable(rep) {
  const row = (z) => `<tr><td>${z.rudderDeg}/${z.headingChangeDeg}</td><td class="n">${num(z.approachSpeedKn, 1)}</td><td class="n">${simv(z.firstOvershootDeg, 1, "°")}</td><td class="n">${simv(z.secondOvershootDeg, 1, "°")}</td><td class="n">${num(z.initialTurningM)} m</td></tr>`;
  return `<table><tr><th>Zig-zag</th><th>Speed kn</th><th>1st overshoot</th><th>2nd overshoot</th><th>Distance to first check</th></tr>${row(rep.zigZag10)}${row(rep.zigZag20)}</table>`;
}

function publishedTable(sheet, type) {
  const rep = compareWithBooklet(sheet, type, null);
  const rows = rep.rows.filter((r) => r.bookletSource !== "estimate" && r.bookletSource !== "placeholder");
  if (!rows.length) return `<p class="missing">No published, model-test or sea-trial figure exists for this ship type: every handling figure is an estimate. The model is not verified.</p>`;
  return `<table><tr><th>Figure</th><th>Source figure</th><th>Model</th><th>Difference</th></tr>${rows.map((r) => `<tr><td>${esc(r.item)}</td><td class="n">${r.bookletRange ? `${num(r.bookletRange[0])} to ${num(r.bookletRange[1])}` : num(r.booklet, 1)} ${esc(r.unit)} ${tag(r.bookletSource)}</td><td class="n">${num(r.model, 1)} ${tag(SIM)}</td><td class="n">${r.differencePercent === null ? "—" : `${r.differencePercent >= 0 ? "+" : ""}${r.differencePercent.toFixed(1)}%`}</td></tr>`).join("")}</table>
<p class="small">These are the figures the model was fitted to (calibration), so agreement here does not verify the model independently. A real ship's manoeuvring booklet (sea trials) is needed for that.</p>`;
}

function posterHtml(sheet, type, rep) {
  const r = sheet.rudder ?? {};
  const body = `<div class="poster">
<h1>WHEELHOUSE POSTER — ${esc(sheet.name)}</h1>
<p class="small">Layout after IMO resolution A.601(15), appendix 2. Simulator ship type "${esc(type.id)}". Deep water, calm, no wind.</p>
<div class="grid2"><div>
<h3>Ship particulars</h3><table>${particularsRows(sheet)}</table>
<h3>Steering particulars</h3><table>
<tr><th>Max rudder angle</th><td>${sv(r.maxAngleDeg, 0, "°")}</td></tr>
<tr><th>Hard over to hard over, one unit</th><td>${sv(r.hardOverS, 0, "s")}</td></tr>
<tr><th>Hard over to hard over, two units</th><td>${sv(r.hardOverTwoUnitsS, 0, "s")}</td></tr>
<tr><th>Rudder type / area</th><td>${sv(r.rudderType)} / ${sv(r.areaM2, 1, "m²")}</td></tr></table>
<h3>Propulsion particulars</h3><table>
<tr><th>Engine</th><td>${sv(sheet.engine?.engineType)}, ${sv(sheet.engine?.powerEachKw, 0, "kW")}</td></tr>
<tr><th>Propeller</th><td>${sv(sheet.propeller?.propellerType)}</td></tr>
<tr><th>Engine stop to full (simulator)</th><td>${sv(sheet.engine?.stopToFullS, 0, "s")}</td></tr>
<tr><th>Thrusters</th><td><span class="missing">not modelled</span></td></tr></table>
</div><div>
<h3>Turning circles at full sea speed, maximum rudder</h3>${turningSvg(rep)}
</div></div>
<h3>Turning</h3>${turningTable(rep)}
<h3>Stopping</h3>${stoppingTable(rep)}
<h3>Engine telegraph</h3>${telegraphTable(sheet, rep)}
<p class="small">Not on this poster because the model does not have them: anchor and chain data, squat, shallow water effects, wind effect figures, emergency manoeuvres with thrusters.</p>
</div>`;
  return page(`Wheelhouse poster ${sheet.name}`, body, hasEstimates(sheet));
}

function bookletHtml(sheet, type, rep) {
  const status = fieldStatus(sheet);
  const bySection = {};
  for (const f of status) (bySection[f.clause] ??= []).push(f);
  const missingTable = Object.entries(bySection).map(([clause, fs]) => `<tr><th>${clause}</th><td>${fs.map((f) => `${esc(f.label)}: ${f.status === "missing" ? '<span class="missing">missing</span>' : tag(f.status)}`).join("; ")}</td></tr>`).join("");
  const body = `<h1>MANOEUVRING BOOKLET — ${esc(sheet.name)}</h1>
<p>Simulator own-ship model "${esc(type.id)}" of the ROC / ARPA radar simulator. Contents after IMO resolution A.601(15), appendix 3, as asked by DNV-ST-0033 (April 2025) Appendix A.12.3. This booklet includes the information of the wheelhouse poster.</p>
<p class="small">Basis of the model: ${esc(type.basis)}</p>
<p class="small">Source tags: ${["trial", "measured", "model test", "published", "estimate", "placeholder"].map((s) => tag(s)).join(" ")} ${tag(SIM)} = worked out by running the trial on the model (src/core/manoeuvre-trials.ts).</p>
<h2>1. General description and particulars</h2><table>${particularsRows(sheet)}</table>
<h2>2. Manoeuvring characteristics in deep water</h2>
<h3>2.1 Turning circles</h3>${turningSvg(rep)}${turningTable(rep)}
<p class="small">Advance and transfer at 90° change of heading, tactical diameter = transfer at 180°, from the moment the rudder is ordered. Steady turning diameter (between 720° and 900° of turn, when settled): ${simv(rep.turningStarboard.steadyDiameterM, 0, "m")}.</p>
<h3>2.2 Zig-zag tests</h3>${zigzagTable(rep)}
<h3>2.3 Stopping</h3>${stoppingTable(rep)}
<h3>2.4 Speed by telegraph</h3>${telegraphTable(sheet, rep)}
<h3>2.5 Comparison with the published figures the model is fitted to</h3>${publishedTable(sheet, type)}
<h2 class="pb">3. Data held for DNV-ST-0033 Appendix A</h2>
<p>Status of each Appendix A field for this model: its source, or <span class="missing">missing</span>.</p><table>${missingTable}</table>
<h2>4. Not modelled</h2>
<p>Shallow water, squat, bank effect, ship-to-ship interaction, wind on the turning circle, propeller side force (transverse thrust), thrusters, anchors, loading conditions other than the one above. These figures cannot be given.</p>
<h2>5. Data sheet</h2><p class="small">The complete data sheet (src/core/ship-data.ts) with every source note:</p><pre style="white-space:pre-wrap;font-size:7.5pt">${esc(JSON.stringify(sheet, null, 1))}</pre>`;
  return page(`Manoeuvring booklet ${sheet.name}`, body, hasEstimates(sheet));
}

function verificationHtml(sheet, type) {
  const rep = compareWithBooklet(sheet, type);
  const rows = rep.rows.map((r) => `<tr><td>${esc(r.item)}</td><td class="n">${r.bookletRange ? `${num(r.bookletRange[0], 1)} to ${num(r.bookletRange[1], 1)}` : num(r.booklet, 1)} ${esc(r.unit)} ${tag(r.bookletSource)}</td><td class="n">${num(r.model, 1)} ${tag(SIM)}</td><td class="n">${num(r.difference, 1)}</td><td class="n">${r.differencePercent === null ? "—" : `${r.differencePercent.toFixed(1)}%`}</td><td>${r.verifies ? "yes" : "no"}</td><td>${esc(r.verdict)}${r.note ? `<br><span class="small">${esc(r.note)}</span>` : ""}</td></tr>`).join("");
  const body = `<h1>Model verification — ${esc(sheet.name)} against simulator model "${esc(type.id)}"</h1>
<p>Each trial of the booklet was run on the model at the booklet's approach speed and rudder angle (or full speed and maximum rudder when the booklet does not give them). Difference = model minus booklet.</p>
${rep.warnings.map((w) => `<p class="missing">${esc(w)}</p>`).join("")}
<table><tr><th>Figure</th><th>Booklet</th><th>Model</th><th>Difference</th><th>%</th><th>Can verify</th><th>Verdict</th></tr>${rows}</table>
<p class="small">Figures that can verify the model: ${rep.verifyingRows}. Tolerance: ${rep.tolerancePercent === null ? "none set (placeholder): differences are reported, not judged" : `${rep.tolerancePercent}%`}.</p>`;
  return page(`Verification ${sheet.name}`, body, true);
}

mkdirSync(outDir, { recursive: true });
const written = [];
const ids = shipArg === "all" ? SHIP_TYPES.map((t) => t.id) : [shipArg];
for (const id of ids) {
  const type = SHIP_TYPES.find((t) => t.id === id);
  if (!type) {
    console.error(`Unknown ship type "${id}". Known: ${SHIP_TYPES.map((t) => t.id).join(", ")}`);
    process.exit(1);
  }
  const sheet = SHIP_DATA_SHEETS.find((s) => s.modelId === id);
  const rep = runAllTrials(type);
  for (const [name, html] of [[`${id}-booklet.html`, bookletHtml(sheet, type, rep)], [`${id}-poster.html`, posterHtml(sheet, type, rep)]]) {
    writeFileSync(path.join(outDir, name), html);
    written.push(name);
  }
}
if (compareFile) {
  const sheet = sheetFromJson(JSON.parse(readFileSync(compareFile, "utf8")));
  const id = sheet.modelId ?? (shipArg !== "all" ? shipArg : null);
  if (!id || !SHIP_TYPES.some((t) => t.id === id)) {
    console.error("Give the model to compare with: modelId in the JSON, or --ship <id>.");
    process.exit(1);
  }
  const name = `${id}-verification.html`;
  writeFileSync(path.join(outDir, name), verificationHtml(sheet, shipTypeById(id)));
  written.push(name);
}
console.log(`Wrote ${written.length} file(s) to ${outDir}: ${written.join(", ")}`);
