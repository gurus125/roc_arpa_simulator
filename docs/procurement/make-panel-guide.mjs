// Draws the radar control panel with an arrow from every knob, key and the trackball to what it does, and saves it as
// docs/procurement/pictures/fig9-radar-panel-guide.png (and .svg). The layout is the indicative one of the hardware
// specification, section 8; the functions are those the simulator gives the panel (src/ui/panel-map.ts, panel.ts).
//   node docs/procurement/make-panel-guide.mjs
// Training simulator equipment. The simulator is not type approved and is not for navigation.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "pictures");
const NAVY = "#0A1D3A", ACCENT = "#0B7FD0", LINE = "#B8C7DA", MUTED = "#55657A";
const W = 1960, H = 1110;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
let b = "";

// ---- the panel: knobs on the left, then the two encoders, the keys in a row above and a row below (spare keys
// between them), the trackball block on the right. Every control sits on an outer edge or a clear path, so that each
// arrow reaches its control without crossing another.
const P = { x: 400, y: 300, w: 1170, h: 500 };
b += `<rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="20" fill="#2E3640" stroke="#11161C" stroke-width="3"/>`;
b += `<rect x="${P.x + 12}" y="${P.y + 12}" width="${P.w - 24}" height="${P.h - 24}" rx="14" fill="none" stroke="#4A5562"/>`;
const label = (x, y, s, size = 15, fill = "#E8EDF3") => `<text x="${x}" y="${y}" text-anchor="middle" style="font:700 ${size}px 'DejaVu Sans',Arial;fill:${fill}">${esc(s)}</text>`;
function knob(cx, cy, r, deg, scale) {
  let s = "";
  if (scale) for (let a = -135; a <= 135; a += 27) {
    const t = (a * Math.PI) / 180;
    s += `<line x1="${cx + (r + 8) * Math.sin(t)}" y1="${cy - (r + 8) * Math.cos(t)}" x2="${cx + (r + 13) * Math.sin(t)}" y2="${cy - (r + 13) * Math.cos(t)}" stroke="#B9C3CF" stroke-width="2"/>`;
  } else for (let a = 0; a < 360; a += 12) {
    const t = (a * Math.PI) / 180;
    s += `<line x1="${cx + (r - 1) * Math.sin(t)}" y1="${cy - (r - 1) * Math.cos(t)}" x2="${cx + (r + 4) * Math.sin(t)}" y2="${cy - (r + 4) * Math.cos(t)}" stroke="#596472" stroke-width="2.5"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#11161C"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#3A434E" stroke="#596472"/>`;
  const t = (deg * Math.PI) / 180;
  s += `<line x1="${cx + r * 0.25 * Math.sin(t)}" y1="${cy - r * 0.25 * Math.cos(t)}" x2="${cx + r * 0.85 * Math.sin(t)}" y2="${cy - r * 0.85 * Math.cos(t)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  return s;
}
function key(x, y, w, h, s, fill = "#3A434E", tc = "#E8EDF3") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="#11161C" stroke-width="2"/>` +
    `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="5" fill="none" stroke="#6B7685"/>` + label(x + w / 2, y + h / 2 + 5, s, 13, tc);
}
// Each control's shape, for where its arrow stops: a circle {x, y, r} or a box {x, y, hw, hh}.
const at = {};
// Analogue knobs, one column, the label beside each.
for (const [n, y] of [["GAIN", 385], ["SEA", 490], ["RAIN", 595], ["BRILL", 700]]) {
  b += knob(500, y, 30, -50, true) + `<text x="548" y="${y + 6}" style="font:700 15px 'DejaVu Sans',Arial;fill:#E8EDF3">${n}</text>`;
  at[n] = { x: 500, y, r: 46 };
}
// Encoders with push.
b += knob(680, 440, 42, 40, false) + label(680, 512, "EBL");
b += knob(680, 640, 42, -20, false) + label(680, 600, "VRM");
at.EBL = { x: 680, y: 440, r: 48 };
at.VRM = { x: 680, y: 640, r: 48 };
// Keys: a row along the top edge and a row along the bottom edge.
const top = ["RANGE +", "RANGE −", "RINGS", "ACQ", "SEL", "CNCL"];
const bottom = ["X BAND", "S BAND", "DAY/NIGHT", "HL OFF", "ALARM ACK", "STBY / TX"];
const kx = (i) => 790 + i * 110;
top.forEach((n, i) => { b += key(kx(i) - 45, 330, 90, 46, n); at[n] = { x: kx(i), y: 353, hw: 45, hh: 23 }; });
bottom.forEach((n, i) => {
  const ack = n === "ALARM ACK";
  b += key(kx(i) - 45, 725, 90, 46, n, ack ? "#D9A21B" : "#3A434E", ack ? "#1A1200" : "#E8EDF3");
  if (n === "STBY / TX") b += `<rect x="${kx(i) - 50}" y="720" width="100" height="56" rx="9" fill="#F3D34A" fill-opacity="0.35" stroke="#B8961A" stroke-width="2"/>`;
  at[n] = { x: kx(i), y: 748, hw: n === "STBY / TX" ? 50 : 45, hh: n === "STBY / TX" ? 28 : 23 };
});
// Spare keys, two rows of five in the middle.
for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) b += key(800 + i * 110, 545 + r * 56, 80, 38, `F${r * 5 + i + 1}`);
at.F = { x: 800 + 4 * 110 + 40, y: 545 + 56 + 19, hw: 40, hh: 19 };
// Trackball block.
b += key(1405, 330, 140, 46, "ENTER");
at.ENTER = { x: 1475, y: 353, hw: 70, hh: 23 };
b += `<circle cx="1475" cy="470" r="62" fill="#11161C"/><circle cx="1475" cy="470" r="50" fill="#5B6B80"/><circle cx="1461" cy="454" r="18" fill="#9FB0C5" opacity="0.55"/>`;
at.BALL = { x: 1475, y: 470, r: 66 };
b += key(1405, 555, 66, 40, "L") + key(1479, 555, 66, 40, "R");
at.L = { x: 1438, y: 575, hw: 33, hh: 20 };
at.R = { x: 1512, y: 575, hw: 33, hh: 20 };

// ---- the notes, and an arrow from each to its control (stopping at the control's edge, not on its label)
let arrows = "";
let notes = "";
function edgePoint(s, t) {
  const dx = s.x - t.x, dy = s.y - t.y, d = Math.hypot(dx, dy);
  if (t.r !== undefined) return { x: t.x + (dx / d) * t.r, y: t.y + (dy / d) * t.r };
  // A box, 5 px outside it: the first point of its boundary on the way from the control to the note.
  const kx2 = Math.abs(dx) > 1e-9 ? (t.hw + 5) / Math.abs(dx) : Infinity;
  const ky2 = Math.abs(dy) > 1e-9 ? (t.hh + 5) / Math.abs(dy) : Infinity;
  const k = Math.min(kx2, ky2);
  return { x: t.x + dx * k, y: t.y + dy * k };
}
function note(x, y, w, title, lines, target, side) {
  const h = 32 + lines.length * 21;
  notes += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${LINE}" stroke-width="1.5"/>`;
  notes += `<text x="${x + 14}" y="${y + 25}" style="font:700 16px 'DejaVu Sans',Arial;fill:${NAVY}">${esc(title)}</text>`;
  lines.forEach((l, i) => (notes += `<text x="${x + 14}" y="${y + 48 + i * 21}" style="font:14px 'DejaVu Sans',Arial;fill:#2B3A4D">${esc(l)}</text>`));
  const list = [].concat(target);
  list.forEach((t, i) => {
    const frac = list.length === 1 ? 0.5 : 0.25 + (0.5 * i) / (list.length - 1);
    let s = side === "left" ? { x, y: y + h / 2 } : side === "right" ? { x: x + w, y: y + h / 2 } : side === "bottom" ? { x: x + w * frac, y: y + h } : { x: x + w * frac, y };
    // A control reached past another one gives its own start (on the note) and end (on its edge).
    if (t.from) s = { x: side === "left" ? x : x + w, y: y + t.from };
    const e = t.to ?? edgePoint(s, t);
    arrows += `<line x1="${s.x}" y1="${s.y}" x2="${e.x}" y2="${e.y}" stroke="#F4F7FB" stroke-width="7" stroke-linecap="round"/>`;
    arrows += `<circle cx="${s.x}" cy="${s.y}" r="4.5" fill="${ACCENT}"/><line x1="${s.x}" y1="${s.y}" x2="${e.x}" y2="${e.y}" stroke="${ACCENT}" stroke-width="2.5" marker-end="url(#ah)"/>`;
  });
}
// Left: the analogue knobs.
note(20, 345, 340, "GAIN (knob)", ["Receiver gain. Turn up until a light", "speckle of noise just shows."], at.GAIN, "right");
note(20, 450, 340, "SEA (STC) (knob)", ["Sea clutter: cuts the sea echoes close", "round own ship. Too much hides", "small targets close by."], at.SEA, "right");
note(20, 576, 340, "RAIN (FTC) (knob)", ["Rain clutter: breaks up rain and", "squalls so that targets in them show."], at.RAIN, "right");
note(20, 682, 340, "BRILL (knob)", ["Brilliance of the picture: turn", "down for night exercises."], at.BRILL, "right");
// Top: the EBL and the top row of keys.
note(380, 60, 260, "EBL (turn and push)", ["Turn: moves the electronic", "bearing line round.", "Push: EBL on / off."], at.EBL, "bottom");
note(660, 60, 270, "RANGE + / RANGE −", ["Range scale longer or shorter", "(0.25 to 96 NM)."], [at["RANGE +"], at["RANGE −"]], "bottom");
note(950, 60, 180, "RINGS", ["Range rings", "on / off."], at.RINGS, "bottom");
note(1150, 60, 400, "ACQ / SEL / CNCL (cursor mode)", ["ACQuire a target, SELect it to see its", "data, or CaNCeL its tracking. Then", "point with the trackball and press ENTER."], [at.ACQ, at.SEL, at.CNCL], "bottom");
// Right: the trackball block and the spare keys.
note(1610, 300, 330, "ENTER", ["Does the cursor mode (ACQ, SEL or", "CNCL) at the cursor's place."], at.ENTER, "left");
note(1610, 420, 330, "TRACKBALL", ["Rolls the cursor over the radar", "picture (it works as the mouse)."], at.BALL, "left");
// The arrow to L passes just below R, to its lower edge.
note(1610, 548, 330, "L and R keys", ["The trackball's left and right", "buttons, as a mouse's buttons."], [{ ...at.L, from: 64, to: { x: 1438, y: 600 } }, { ...at.R, from: 22 }], "left");
note(1610, 660, 330, "F1 to F10 (spare keys)", ["Set by the institute: for example", "vectors, trial manoeuvre, menu.", "Any key can be changed in SETTINGS."], at.F, "left");
// Bottom: the VRM and the bottom row of keys.
note(380, 870, 240, "VRM (turn and push)", ["Turn: range marker in", "or out (to 96 NM).", "Push: VRM on / off."], at.VRM, "top");
note(635, 870, 250, "X BAND / S BAND", ["Chooses the radar:", "X band (3 cm) or", "S band (10 cm)."], [at["X BAND"], at["S BAND"]], "top");
note(900, 870, 190, "DAY/NIGHT", ["Screen colours", "for day or for", "night."], at["DAY/NIGHT"], "top");
note(1105, 870, 210, "HL OFF (hold)", ["Hold: heading line", "and graphics off, to", "see a target under them."], at["HL OFF"], "top");
note(1330, 870, 200, "ALARM ACK (lit)", ["Acknowledges the", "alarm shown. Lit", "while an alarm waits."], at["ALARM ACK"], "top");
note(1545, 870, 250, "STBY / TX (guarded)", ["Radar standby or", "transmit. The guard stops", "it being pressed by mistake."], at["STBY / TX"], "top");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${ACCENT}"/></marker></defs>
<rect width="${W}" height="${H}" fill="#F4F7FB"/>
<text x="${W / 2}" y="${H - 52}" text-anchor="middle" style="font:700 22px 'DejaVu Sans',Arial;fill:${NAVY}">Radar control panel: what each knob, key and the trackball does</text>
<text x="${W / 2}" y="${H - 26}" text-anchor="middle" style="font:14px 'DejaVu Sans',Arial;fill:${MUTED}">Indicative layout (hardware specification, section 8), about 450 × 200 mm, generic labels. Functions as the simulator gives them. Training simulator, not type approved, not for navigation.</text>
${b}${arrows}${notes}
</svg>`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "fig9-radar-panel-guide.svg"), svg);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 });
await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
await page.locator("svg").screenshot({ path: join(OUT, "fig9-radar-panel-guide.png") });
await browser.close();
console.log("pictures/fig9-radar-panel-guide.png");
