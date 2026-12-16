// Draws the pictures that go with the hardware requirement specification and saves them as PNG files in
// docs/procurement/pictures/. The pictures are indicative drawings made for this project. They are not
// photographs or copies of any maker's product; the supplier proposes the final design for approval.
//   node docs/procurement/make-hardware-pictures.mjs
// The room layouts are taken from docs/course/06-ROOM-LAYOUT.md (made by scripts/make-room-layout.mjs).
// Training simulator equipment. The simulator is not type approved and is not for navigation.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OUT = join(HERE, "pictures");

const NAVY = "#0A1D3A", ACCENT = "#0B7FD0", LINE = "#B8C7DA", SHADE = "#EEF3F9", MUTED = "#55657A";
const BODY = "#2E3640", PANEL = "#1E242C", STEEL = "#C9CED6", AMBER = "#D9A21B", RED = "#C62828", GREEN = "#20A070";

const STYLE = `<style>
text{font-family:'DejaVu Sans','Segoe UI',Arial,sans-serif;fill:${NAVY}}
.t{font-size:22px;font-weight:700}.st{font-size:13px;fill:${MUTED}}
.lab{font-size:13px;font-weight:700}.sm{font-size:12px;fill:${MUTED}}.xs{font-size:10.5px;fill:${MUTED}}
.pl{font-size:11px;font-weight:700;fill:#E8EDF3}.pls{font-size:9.5px;fill:#B9C3CF}
.dim{stroke:${MUTED};stroke-width:1.2;fill:none}.lead{stroke:${ACCENT};stroke-width:1.3;fill:none}
.num{fill:${ACCENT}}.numt{font-size:13px;font-weight:700;fill:#fff}
</style>
<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
<path d="M0,0 L10,5 L0,10 z" fill="${MUTED}"/></marker></defs>`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const T = (x, y, s, cls = "sm", extra = "") => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${esc(s)}</text>`;
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${STYLE}
<rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
const header = (w, title, sub) =>
  T(30, 40, title, "t") + T(30, 62, sub, "st") + `<line x1="30" y1="74" x2="${w - 30}" y2="74" stroke="${LINE}"/>`;
const footer = (w, h, s) => `<line x1="30" y1="${h - 34}" x2="${w - 30}" y2="${h - 34}" stroke="${LINE}"/>` + T(30, h - 14, s, "xs");
const FOOT = "Indicative drawing for the request for quotation. Not to scale unless dimensioned. The supplier proposes the final design for the institute's approval.";
const badge = (x, y, n) => `<circle cx="${x}" cy="${y}" r="12" class="num"/>` + T(x, y + 4.5, n, "numt", 'text-anchor="middle"');
/** Horizontal dimension line with arrows and a label above it. */
const hdim = (x1, x2, y, s) =>
  `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="dim" marker-start="url(#ar)" marker-end="url(#ar)"/>` +
  T((x1 + x2) / 2, y - 6, s, "sm", 'text-anchor="middle"');
const vdim = (x, y1, y2, s, left = true) =>
  `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="dim" marker-start="url(#ar)" marker-end="url(#ar)"/>` +
  `<text x="${x + (left ? -8 : 8)}" y="${(y1 + y2) / 2}" class="sm" text-anchor="middle" transform="rotate(-90 ${x + (left ? -8 : 8)} ${(y1 + y2) / 2})">${esc(s)}</text>`;
/** A rotary knob seen from above, with a pointer at `deg` (0 = up). */
function knob(cx, cy, r, deg = -30, fill = "#3A434E", knurl = true) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#11161C"/>`;
  if (knurl) for (let a = 0; a < 360; a += 12) {
    const rad = (a * Math.PI) / 180;
    s += `<line x1="${cx + (r - 1) * Math.sin(rad)}" y1="${cy - (r - 1) * Math.cos(rad)}" x2="${cx + (r + 3) * Math.sin(rad)}" y2="${cy - (r + 3) * Math.cos(rad)}" stroke="#596472" stroke-width="2"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#596472"/>`;
  const rad = (deg * Math.PI) / 180;
  s += `<line x1="${cx + r * 0.25 * Math.sin(rad)}" y1="${cy - r * 0.25 * Math.cos(rad)}" x2="${cx + r * 0.85 * Math.sin(rad)}" y2="${cy - r * 0.85 * Math.cos(rad)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}
/** A rectangular key with a label. */
const key = (x, y, w, h, s, fill = "#3A434E", tc = "pl") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="#11161C" stroke-width="1.5"/>` +
  `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="4" fill="none" stroke="#6B7685" stroke-width="0.8"/>` +
  T(x + w / 2, y + h / 2 + 4, s, tc, 'text-anchor="middle"');

// ----------------------------------------------------------------------------------------------- 1. ship control unit
function shipControlUnit() {
  const W = 1240, H = 860;
  let b = header(W, "Ship control unit (section 9)", "Indicative layout, seen from above. Ahead is away from the trainee. All controls are read through one USB game controller, no driver.");
  // Panel.
  b += `<rect x="40" y="96" width="1160" height="520" rx="18" fill="${BODY}" stroke="#11161C" stroke-width="2"/>`;
  b += `<rect x="52" y="108" width="1136" height="496" rx="12" fill="none" stroke="#4A5562"/>`;
  // 1 Steering wheel.
  const wx = 250, wy = 350, wr = 150;
  b += `<circle cx="${wx}" cy="${wy}" r="${wr + 40}" fill="${PANEL}"/>`;
  // End stops arc (about ±150° of wheel travel).
  b += `<path d="M ${wx + (wr + 26) * Math.sin(-150 * Math.PI / 180)} ${wy - (wr + 26) * Math.cos(-150 * Math.PI / 180)} A ${wr + 26} ${wr + 26} 0 1 1 ${wx + (wr + 26) * Math.sin(150 * Math.PI / 180)} ${wy - (wr + 26) * Math.cos(150 * Math.PI / 180)}" fill="none" stroke="${AMBER}" stroke-width="3" stroke-dasharray="7 5"/>`;
  for (const a of [-150, 150]) {
    const r = (a * Math.PI) / 180;
    b += `<line x1="${wx + (wr + 18) * Math.sin(r)}" y1="${wy - (wr + 18) * Math.cos(r)}" x2="${wx + (wr + 34) * Math.sin(r)}" y2="${wy - (wr + 34) * Math.cos(r)}" stroke="${AMBER}" stroke-width="5"/>`;
  }
  b += T(wx - 150, wy + wr + 36, "hard to port", "pls") + T(wx + 92, wy + wr + 36, "hard to stbd", "pls");
  for (let a = 0; a < 360; a += 60) {
    const r = (a * Math.PI) / 180;
    b += `<line x1="${wx + 28 * Math.sin(r)}" y1="${wy - 28 * Math.cos(r)}" x2="${wx + (wr - 6) * Math.sin(r)}" y2="${wy - (wr - 6) * Math.cos(r)}" stroke="#8C96A3" stroke-width="12" stroke-linecap="round"/>`;
  }
  b += `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="#151A20" stroke-width="26"/>`;
  b += `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="#3D4652" stroke-width="20"/>`;
  b += `<circle cx="${wx}" cy="${wy}" r="34" fill="#596472" stroke="#151A20" stroke-width="3"/>`;
  b += `<path d="M ${wx - 9} ${wy - wr - 14} L ${wx + 9} ${wy - wr - 14} L ${wx} ${wy - wr + 2} z" fill="${AMBER}"/>`;
  b += T(wx, wy - wr - 50, "centre mark", "pls", 'text-anchor="middle"');
  b += badge(wx - wr - 28, 140, "1");
  // 2 Engine telegraph lever.
  const names = ["SEA FULL", "FULL AHEAD", "HALF AHEAD", "SLOW AHEAD", "DEAD SLOW AHEAD", "STOP", "DEAD SLOW ASTERN", "SLOW ASTERN", "HALF ASTERN", "FULL ASTERN"];
  const lx = 670, ly0 = 150, step = 42;
  b += `<rect x="${lx - 215}" y="${ly0 - 40}" width="290" height="${step * 9 + 80}" rx="10" fill="${PANEL}"/>`;
  b += T(lx + 38, ly0 - 20, "AHEAD", "pl", `text-anchor="middle" style="fill:${GREEN}"`);
  b += T(lx + 38, ly0 + step * 9 + 32, "ASTERN", "pl", `text-anchor="middle" style="fill:${AMBER}"`);
  b += `<rect x="${lx - 8}" y="${ly0 - 8}" width="16" height="${step * 9 + 16}" rx="8" fill="#0B0E12"/>`;
  names.forEach((n, i) => {
    const y = ly0 + i * step;
    b += `<line x1="${lx + 12}" y1="${y}" x2="${lx + 30}" y2="${y}" stroke="#B9C3CF" stroke-width="2"/>`;
    b += T(lx - 44, y + 4, n, "pl", `text-anchor="end"${n === "STOP" ? ` style="fill:#FF6B6B"` : ""}`);
  });
  const sy = ly0 + 5 * step;
  b += `<rect x="${lx - 34}" y="${sy - 13}" width="68" height="26" rx="12" fill="${STEEL}" stroke="#596472" stroke-width="2"/>`;
  b += `<rect x="${lx - 22}" y="${sy - 4}" width="44" height="8" rx="4" fill="#8C96A3"/>`;
  b += badge(lx + 60, sy, "2");
  // Right-hand group.
  b += knob(860, 200, 44, 25);
  b += T(860, 270, "COURSE", "pl", 'text-anchor="middle"') + T(860, 285, "turn: ±1° per click · push: set", "pls", 'text-anchor="middle"');
  b += `<path d="M 805 150 A 70 70 0 0 1 830 135" class="lead" stroke="#B9C3CF" marker-end="url(#ar)"/>`;
  b += `<path d="M 915 150 A 70 70 0 0 0 890 135" class="lead" stroke="#B9C3CF" marker-end="url(#ar)"/>`;
  b += badge(805, 245, "3");
  // Selector.
  b += `<circle cx="1060" cy="200" r="40" fill="#11161C"/><circle cx="1060" cy="200" r="34" fill="#3A434E" stroke="#596472"/>`;
  b += `<rect x="1053" y="166" width="14" height="68" rx="6" fill="${STEEL}" transform="rotate(40 1060 200)"/>`;
  b += T(1010, 150, "HAND", "pl", 'text-anchor="middle"') + T(1110, 150, "AUTO", "pl", 'text-anchor="middle"');
  b += T(1060, 270, "STEERING MODE", "pl", 'text-anchor="middle"') + T(1060, 285, "2 positions, latching", "pls", 'text-anchor="middle"');
  b += badge(1118, 245, "4");
  // Whistle.
  b += `<circle cx="860" cy="400" r="64" fill="#11161C"/><circle cx="860" cy="400" r="56" fill="${AMBER}" stroke="#8A6510" stroke-width="3"/>`;
  b += `<circle cx="846" cy="384" r="20" fill="#F1C95A" opacity="0.6"/>`;
  b += T(860, 490, "WHISTLE", "pl", 'text-anchor="middle"') + T(860, 505, "sounds while held", "pls", 'text-anchor="middle"');
  b += badge(790, 340, "5");
  // Pump.
  b += `<circle cx="1060" cy="400" r="34" fill="#11161C"/><circle cx="1060" cy="400" r="27" fill="${ACCENT}" stroke="#08558C" stroke-width="2"/>`;
  b += T(1060, 460, "STEERING PUMP 2", "pl", 'text-anchor="middle"') + T(1060, 475, "on / off", "pls", 'text-anchor="middle"');
  b += badge(1112, 362, "6");
  // Guarded exercise stop.
  b += `<rect x="1012" y="510" width="96" height="70" rx="8" fill="#11161C"/>`;
  b += `<circle cx="1060" cy="545" r="22" fill="${RED}" stroke="#7A1010" stroke-width="2"/>`;
  b += `<rect x="1008" y="506" width="104" height="78" rx="10" fill="#F3D34A" opacity="0.45" stroke="#B8961A" stroke-width="2"/>`;
  b += `<rect x="1004" y="500" width="112" height="8" rx="3" fill="#8C96A3"/>`;
  b += T(900, 540, "STOP EXERCISE", "pl", 'text-anchor="middle"') + T(900, 555, "under a flip-up guard", "pls", 'text-anchor="middle"');
  b += T(900, 570, "(not a mains e-stop)", "pls", 'text-anchor="middle"');
  b += badge(1130, 520, "7");
  // Legend.
  const rows = [
    ["1", "Steering wheel 25–30 cm: no spring return, adjustable friction, centre mark,", "end stops about ±120° to ±180°; one analogue axis (Hall sensor preferred)."],
    ["2", "Engine telegraph (thrust lever): 10 firm detents in the order shown, engraved", "scale; one analogue axis, or one button closed in each detent."],
    ["3", "Autopilot course knob: detented encoder; each click one button press of at least", "50 ms with at least 50 ms between presses; push is a third button."],
    ["4", "Steering mode selector AUTO / HAND: two positions, latching.", ""],
    ["5", "Whistle: large mushroom push button, momentary; bounce no longer than 0.1 s.", ""],
    ["6", "Steering pump 2: momentary push button.", ""],
    ["7", "Stop exercise (instructor's use): under a flip-up guard. Must not cut power.", ""],
  ];
  let y = 650;
  rows.forEach((r, i) => {
    const col = i < 4 ? 0 : 1;
    const yy = i < 4 ? y + i * 44 : y + (i - 4) * 44;
    const x = col ? 650 : 40;
    b += badge(x + 12, yy, r[0]) + T(x + 32, yy + 4, r[1], "sm") + (r[2] ? T(x + 32, yy + 20, r[2], "sm") : "");
  });
  b += footer(W, H, FOOT);
  return { name: "fig7-ship-control-unit", w: W, h: H, svg: svg(W, H, b) };
}

// ----------------------------------------------------------------------------------------------- 2. telegraph detail
function telegraph() {
  const W = 1240, H = 760;
  let b = header(W, "Engine telegraph lever (thrust lever): side view", "One lever with 10 detented positions. The detents must hold the lever firmly and be clearly felt.");
  const px = 480, py = 600, R = 330;
  const names = ["FULL ASTERN", "HALF ASTERN", "SLOW ASTERN", "DEAD SLOW ASTERN", "STOP", "DEAD SLOW AHEAD", "SLOW AHEAD", "HALF AHEAD", "FULL AHEAD", "SEA FULL"];
  const ang = (i) => -52 + i * 13; // degrees from vertical; STOP (i = 4) at 0
  const pt = (a, r) => [px + r * Math.sin((a * Math.PI) / 180), py - r * Math.cos((a * Math.PI) / 180)];
  // Quadrant housing.
  const [ax, ay] = pt(-72, R + 20), [bx, by] = pt(72, R + 20);
  b += `<path d="M ${px - 380} ${py + 40} L ${ax} ${ay} A ${R + 20} ${R + 20} 0 0 1 ${bx} ${by} L ${px + 380} ${py + 40} z" fill="${SHADE}" stroke="${MUTED}" stroke-width="1.5"/>`;
  b += `<rect x="${px - 400}" y="${py + 40}" width="800" height="22" fill="${BODY}"/>`;
  b += T(px, py + 56, "console top", "pl", 'text-anchor="middle"');
  // Detent arc with notches.
  const [cx1, cy1] = pt(-60, R), [cx2, cy2] = pt(72, R);
  b += `<path d="M ${cx1} ${cy1} A ${R} ${R} 0 0 1 ${cx2} ${cy2}" fill="none" stroke="${MUTED}" stroke-width="10"/>`;
  names.forEach((n, i) => {
    const a = ang(i);
    const [x1, y1] = pt(a, R - 9), [x2, y2] = pt(a, R + 9);
    b += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="5"/>`;
    const [tx, ty] = pt(a, R + 46);
    const anchor = a < -3 ? "end" : a > 3 ? "start" : "middle";
    b += `<text x="${tx}" y="${ty + 4}" class="lab" text-anchor="${anchor}" style="${n === "STOP" ? `fill:${RED}` : ""}">${n}</text>`;
  });
  // Ghost lever at HALF AHEAD and real lever at STOP.
  const lever = (a, op) => {
    const [ex, ey] = pt(a, R - 10);
    const [hx, hy] = pt(a, R + 4);
    return `<line x1="${px}" y1="${py}" x2="${ex}" y2="${ey}" stroke="#596472" stroke-width="16" stroke-linecap="round" opacity="${op}"/>` +
      `<circle cx="${hx}" cy="${hy}" r="22" fill="${STEEL}" stroke="#596472" stroke-width="3" opacity="${op}"/>`;
  };
  b += lever(ang(7), 0.3) + lever(0, 1);
  b += `<circle cx="${px}" cy="${py}" r="20" fill="#3A434E" stroke="#11161C" stroke-width="3"/>`;
  // Callouts: A at a detent notch, B at the pivot.
  const [ax2, ay2] = pt(ang(6), R - 50);
  const [nx2, ny2] = pt(ang(6), R - 12);
  b += `<line x1="${ax2}" y1="${ay2}" x2="${nx2}" y2="${ny2}" class="lead"/>` + badge(ax2, ay2, "A");
  b += `<line x1="${px + 20}" y1="${py}" x2="${px + 70}" y2="${py - 20}" class="lead"/>` + badge(px + 80, py - 24, "B");
  // Direction arrows.
  b += `<line x1="${px + 200}" y1="${py + 100}" x2="${px + 360}" y2="${py + 100}" class="dim" marker-end="url(#ar)"/>` + T(px + 280, py + 92, "towards the bow (ahead)", "sm", 'text-anchor="middle"');
  b += `<line x1="${px - 200}" y1="${py + 100}" x2="${px - 360}" y2="${py + 100}" class="dim" marker-end="url(#ar)"/>` + T(px - 280, py + 92, "towards the trainee (astern)", "sm", 'text-anchor="middle"');
  // Notes.
  const nx = 940;
  b += badge(nx, 140, "A") + T(nx + 22, 145, "Detent", "lab");
  ["Spring-loaded ball or roller in a notch,", "one notch per position. Holds the lever", "firmly and is clearly felt. Metal parts."].forEach((s, i) => (b += T(nx + 22, 166 + i * 17, s)));
  b += badge(nx, 260, "B") + T(nx + 22, 265, "Sensor at the pivot", "lab");
  ["Contactless (Hall-effect) angle sensor read as", "one analogue axis, with a clearly different", "reading in each detent; OR one micro-switch", "per detent (10 buttons, only one closed)."].forEach((s, i) => (b += T(nx + 22, 286 + i * 17, s)));
  b += T(nx, 380, "Scale", "lab");
  ["Position names engraved or printed on the", "quadrant so they do not wear off."].forEach((s, i) => (b += T(nx, 401 + i * 17, s)));
  b += T(nx, 450, "Light", "lab");
  ["If lit, dimmable to off with the console", "lighting (for night exercises)."].forEach((s, i) => (b += T(nx, 471 + i * 17, s)));
  b += footer(W, H, FOOT);
  return { name: "fig8-engine-telegraph-lever", w: W, h: H, svg: svg(W, H, b) };
}

// ----------------------------------------------------------------------------------------------- 3. radar control panel
function radarPanel() {
  const W = 1240, H = 810;
  let b = header(W, "Radar control panel (section 8)", "Indicative layout, about 450 × 200 mm. Generic labels: it must not copy any radar maker's panel.");
  b += `<rect x="40" y="96" width="1160" height="520" rx="18" fill="${BODY}" stroke="#11161C" stroke-width="2"/>`;
  b += `<rect x="52" y="108" width="1136" height="496" rx="12" fill="none" stroke="#4A5562"/>`;
  // Analogue knobs.
  [["GAIN", 130, 200], ["SEA", 260, 200], ["RAIN", 130, 360], ["BRILL", 260, 360]].forEach(([n, x, y]) => {
    b += T(x, y - 52, n, "pl", 'text-anchor="middle"') + knob(x, y, 34, -60, "#3A434E", false);
    // Travel scale.
    for (let a = -135; a <= 135; a += 27) {
      const r = (a * Math.PI) / 180;
      b += `<line x1="${x + 42 * Math.sin(r)}" y1="${y - 42 * Math.cos(r)}" x2="${x + 48 * Math.sin(r)}" y2="${y - 48 * Math.cos(r)}" stroke="#B9C3CF" stroke-width="1.5"/>`;
    }
  });
  b += T(195, 440, "analogue knobs, about 270°", "pls", 'text-anchor="middle"');
  b += badge(70, 130, "1");
  // Encoders.
  b += T(420, 150, "EBL", "pl", 'text-anchor="middle"') + knob(420, 210, 46, 40);
  b += T(420, 316, "VRM", "pl", 'text-anchor="middle"') + knob(420, 376, 46, -20);
  b += T(420, 448, "turn + push", "pls", 'text-anchor="middle"');
  b += badge(480, 140, "2");
  // Keys.
  const kx = 530, kw = 92, kh = 46, g = 14;
  const grid = [
    ["RANGE +", "RANGE −", "RINGS"],
    ["ACQ", "SEL", "CNCL"],
    ["X BAND", "S BAND", "DAY/NIGHT"],
    ["HL OFF", "ALARM ACK", "STBY / TX"],
  ];
  grid.forEach((row, r) => row.forEach((n, c) => {
    const x = kx + c * (kw + g), y = 140 + r * (kh + g);
    b += key(x, y, kw, kh, n, n === "ALARM ACK" ? AMBER : "#3A434E", n === "ALARM ACK" ? "pl" : "pl");
    if (n === "STBY / TX") b += `<rect x="${x - 5}" y="${y - 5}" width="${kw + 10}" height="${kh + 10}" rx="8" fill="#F3D34A" opacity="0.35" stroke="#B8961A" stroke-width="2"/>`;
  }));
  b += T(kx + 1.5 * kw + g, 400, "STBY / TX under a guard · ALARM ACK illuminated", "pls", 'text-anchor="middle"');
  b += badge(kx - 18, 130, "3");
  // Trackball.
  b += key(925, 140, 160, 46, "ENTER");
  b += `<circle cx="1005" cy="290" r="70" fill="#11161C"/><circle cx="1005" cy="290" r="56" fill="#5B6B80"/>`;
  b += `<circle cx="990" cy="272" r="20" fill="#9FB0C5" opacity="0.55"/>`;
  b += key(915, 378, 80, 40, "L") + key(1015, 378, 80, 40, "R");
  b += T(1005, 440, "trackball about 50 mm, two keys", "pls", 'text-anchor="middle"');
  b += badge(1130, 140, "4");
  // Spare keys.
  for (let i = 0; i < 10; i++) b += key(130 + i * 96, 500, 80, 40, `F${i + 1}`);
  b += T(610, 565, "at least 10 spare keys, to be assigned by the institute (vectors, trial manoeuvre, menu, ...)", "pls", 'text-anchor="middle"');
  b += badge(100, 520, "5");
  const rows = [
    ["1", "GAIN, SEA (STC), RAIN (FTC), BRILL: analogue knobs, 10 kΩ linear or equivalent, read as axes 1–4."],
    ["2", "EBL and VRM: large rotary encoders with push; each click a key press, the push another key."],
    ["3", "Keys with a positive click, backlit; backlight dimmable to off for night use."],
    ["4", "ENTER beside the trackball; the trackball and its two keys work as a USB mouse."],
    ["5", "One USB cable, no driver: the panel is a USB keyboard and/or game controller plus a mouse."],
  ];
  rows.forEach((r, i) => (b += badge(52, 644 + i * 24, r[0]) + T(72, 648 + i * 24, r[1], "sm")));
  b += footer(W, H, FOOT);
  return { name: "fig6-radar-control-panel", w: W, h: H, svg: svg(W, H, b) };
}

// ----------------------------------------------------------------------------------------------- 4. own-ship console
function console_() {
  const W = 1240, H = 860;
  let b = header(W, "Own-ship console (section 4.6)", "One console per station, built and wired by the supplier. Indicative dimensions; final size to suit the cubicle.");
  const s = 0.36; // px per mm
  // ---- Side view (trainee on the left, bow to the right).
  const fx = 250, fy = 740; // front-bottom corner at floor
  const X = (mm) => fx + mm * s, Y = (mm) => fy - mm * s;
  b += T(40, 104, "Side view", "lab");
  b += `<line x1="30" y1="${fy}" x2="600" y2="${fy}" stroke="${NAVY}" stroke-width="2"/>`;
  // Side panel outline: desk top 750 high, flat 330 deep, sloping 300 deep rising to 840, rear 220 flat.
  const side = [[0, 735], [330, 735], [630, 840], [850, 840], [850, 0], [0, 0]].map(([x, y]) => `${X(x)},${Y(y)}`).join(" ");
  b += `<polygon points="${side}" fill="#3A434E" stroke="#11161C" stroke-width="2"/>`;
  b += `<polyline points="${X(-15)},${Y(735)} ${X(330)},${Y(735)} ${X(630)},${Y(840)} ${X(860)},${Y(840)}" fill="none" stroke="#151A20" stroke-width="7" stroke-linejoin="round"/>`;
  // Knee space and PC compartment (dashed).
  b += `<rect x="${X(40)}" y="${Y(690)}" width="${460 * s}" height="${670 * s}" fill="none" stroke="#B9C3CF" stroke-dasharray="6 5"/>`;
  b += T(X(270), Y(380), "knee space", "pl", 'text-anchor="middle"');
  b += `<rect x="${X(540)}" y="${Y(700)}" width="${280 * s}" height="${660 * s}" fill="#2A313A" stroke="#B9C3CF" stroke-dasharray="6 5"/>`;
  for (let i = 0; i < 6; i++) b += `<line x1="${X(570)}" y1="${Y(640 - i * 18)}" x2="${X(790)}" y2="${Y(640 - i * 18)}" stroke="#596472" stroke-width="2"/>`;
  b += T(X(680), Y(330), "PC, locked,", "pl", 'text-anchor="middle"') + T(X(680), Y(290), "ventilated", "pl", 'text-anchor="middle"');
  // Monitor on an arm: screen centre at about 1150 mm.
  b += `<line x1="${X(780)}" y1="${Y(840)}" x2="${X(780)}" y2="${Y(1000)}" stroke="#596472" stroke-width="8"/>`;
  b += `<line x1="${X(780)}" y1="${Y(1000)}" x2="${X(720)}" y2="${Y(1100)}" stroke="#596472" stroke-width="8"/>`;
  b += `<rect x="${X(700)}" y="${Y(1360)}" width="${30 * s}" height="${420 * s}" fill="${NAVY}" transform="rotate(-8 ${X(715)} ${Y(1150)})"/>`;
  b += T(X(660), Y(1340), "32 inch radar", "sm", 'text-anchor="end"') + T(X(660), Y(1340) + 15, "monitor on an arm", "sm", 'text-anchor="end"');
  // Controls on the slope.
  b += `<rect x="${X(380)}" y="${Y(770)}" width="${150 * s}" height="10" fill="${MUTED}" transform="rotate(-19.3 ${X(380)} ${Y(770)})"/>`;
  b += T(X(470), Y(905), "control area", "sm", 'text-anchor="middle"') + T(X(470), Y(905) + 14, "(sloping)", "sm", 'text-anchor="middle"');
  b += T(X(160), Y(800), "writing space ≥ A3", "sm", 'text-anchor="middle"');
  // Seated eye and sight line.
  const ex = X(-560), ey = Y(1180);
  b += `<circle cx="${ex}" cy="${ey}" r="9" fill="#fff" stroke="${NAVY}" stroke-width="2"/><circle cx="${ex + 3}" cy="${ey}" r="3.5" fill="${NAVY}"/>`;
  b += `<line x1="${ex + 10}" y1="${ey}" x2="${X(700)}" y2="${Y(1155)}" stroke="${ACCENT}" stroke-dasharray="7 5" stroke-width="1.5"/>`;
  b += T(ex - 10, ey + 28, "seated trainee's eye", "sm");
  b += T(ex + 30, ey - 12, "screen centre at seated eye height", "xs");
  // Dimensions.
  b += hdim(X(0), X(850), fy + 30, "800–900 mm deep");
  b += vdim(X(-40), Y(0), Y(735), "desk top ≈ 720–760 mm");
  b += `<line x1="${X(-55)}" y1="${Y(735)}" x2="${X(0)}" y2="${Y(735)}" class="dim" stroke-dasharray="3 3"/>`;
  // ---- Plan view.
  const ox = 660, oy = 150; // back-left corner
  const P = (x, y) => [ox + x * s, oy + y * s];
  b += T(ox, 104, "Plan view (from above)", "lab");
  const [w, d] = [1300, 850];
  b += `<rect x="${ox}" y="${oy}" width="${w * s}" height="${d * s}" rx="6" fill="#3A434E" stroke="#11161C" stroke-width="2"/>`;
  // Zones: back 220, slope 300, writing 330.
  b += `<rect x="${ox}" y="${oy}" width="${w * s}" height="${220 * s}" fill="#2A313A"/>`;
  b += `<rect x="${ox}" y="${oy + 220 * s}" width="${w * s}" height="${300 * s}" fill="${BODY}"/>`;
  b += `<line x1="${ox}" y1="${oy + 520 * s}" x2="${ox + w * s}" y2="${oy + 520 * s}" stroke="#11161C" stroke-width="3"/>`;
  // Monitors (top view).
  b += `<rect x="${P(80, 70)[0]}" y="${P(80, 70)[1]}" width="${720 * s}" height="${40 * s}" rx="3" fill="${NAVY}" stroke="#7F8C9C"/>`;
  b += T(P(440, 0)[0], P(0, 175)[1], "32\" radar monitor", "pl", 'text-anchor="middle"');
  b += `<rect x="${P(850, 90)[0]}" y="${P(850, 90)[1]}" width="${420 * s}" height="${30 * s}" rx="3" fill="${ACCENT}" stroke="#7F8C9C"/>`;
  b += T(P(1060, 0)[0], P(0, 175)[1], "ship control screen", "pl", 'text-anchor="middle"');
  // Radar panel and ship control unit on the slope.
  b += `<rect x="${P(215, 255)[0]}" y="${P(215, 255)[1]}" width="${450 * s}" height="${200 * s}" rx="5" fill="#1E242C" stroke="#7F8C9C"/>`;
  b += `<circle cx="${P(600, 355)[0]}" cy="${P(600, 355)[1]}" r="${30 * s}" fill="#5B6B80"/>`;
  for (let i = 0; i < 4; i++) b += `<circle cx="${P(260 + i * 50, 320)[0]}" cy="${P(0, 320)[1]}" r="${16 * s}" fill="#596472"/>`;
  b += T(P(440, 0)[0], P(0, 500)[1], "radar control panel", "pl", 'text-anchor="middle"');
  b += `<rect x="${P(780, 240)[0]}" y="${P(780, 240)[1]}" width="${490 * s}" height="${270 * s}" rx="5" fill="#1E242C" stroke="#7F8C9C"/>`;
  b += `<circle cx="${P(900, 375)[0]}" cy="${P(900, 375)[1]}" r="${95 * s}" fill="none" stroke="#8C96A3" stroke-width="5"/>`;
  b += `<rect x="${P(1050, 270)[0]}" y="${P(1050, 270)[1]}" width="${14 * s}" height="${210 * s}" fill="#0B0E12"/>`;
  b += `<circle cx="${P(1180, 320)[0]}" cy="${P(1180, 320)[1]}" r="${22 * s}" fill="#596472"/>`;
  b += `<circle cx="${P(1180, 420)[0]}" cy="${P(1180, 420)[1]}" r="${28 * s}" fill="${AMBER}"/>`;
  b += T(P(1025, 0)[0], P(0, 500)[1], "ship control unit", "pl", 'text-anchor="middle"');
  // Writing space with an A3 sheet.
  b += `<rect x="${P(140, 545)[0]}" y="${P(140, 545)[1]}" width="${420 * s}" height="${297 * s}" fill="#F4F6F9" stroke="#B9C3CF"/>`;
  b += T(P(350, 0)[0], P(0, 705)[1], "A3", "lab", `text-anchor="middle" style="fill:${MUTED}"`);
  b += T(P(930, 0)[0], P(0, 700)[1], "writing space", "pl", 'text-anchor="middle"');
  // Seats.
  [250, 650, 1050].forEach((x, i) => {
    const [sx, sy] = P(x, 1010);
    b += `<circle cx="${sx}" cy="${sy}" r="${210 * s / 2}" fill="#fff" stroke="${MUTED}" stroke-width="1.5"/>` + T(sx, sy + 4, `seat ${i + 1}`, "xs", 'text-anchor="middle"');
  });
  b += T(P(650, 0)[0], P(0, 1150)[1], "3 trainees side by side; controls reachable from the centre seat", "sm", 'text-anchor="middle"');
  // Labels of zones on the right.
  const zx = ox + w * s + 14;
  b += T(zx, oy + 110 * s + 4, "back", "xs") + T(zx, oy + 370 * s + 4, "slope", "xs") + T(zx, oy + 685 * s + 4, "desk", "xs");
  b += hdim(ox, ox + w * s, oy - 24, "1200–1400 mm wide");
  b += vdim(ox - 22, oy, oy + d * s, "800–900 mm");
  // Notes.
  const notes = [
    "Delivered complete: only mains power (from the UPS) and one network cable.",
    "All cables inside, tied and labelled; one USB cable from each of the two panels.",
    "Dark matt finish, rounded edges; control lighting dimmable to off.",
    "Generic look: no maker's styling, names or labels.",
  ];
  notes.forEach((n, i) => (b += T(ox, 660 + i * 20, "• " + n, "sm")));
  b += footer(W, H, FOOT);
  return { name: "fig3-own-ship-console", w: W, h: H, svg: svg(W, H, b) };
}

// ----------------------------------------------------------------------------------------------- 5. equipment cards
function icon(kind) {
  const g = (s) => `<g>${s}</g>`;
  switch (kind) {
    case "pc": return g(`<rect x="-40" y="-55" width="80" height="110" rx="6" fill="#3A434E"/><rect x="-28" y="-42" width="56" height="8" rx="2" fill="#596472"/><circle cx="0" cy="-15" r="6" fill="${ACCENT}"/>${[0, 1, 2, 3, 4].map((i) => `<line x1="-26" y1="${10 + i * 8}" x2="26" y2="${10 + i * 8}" stroke="#596472" stroke-width="3"/>`).join("")}`);
    case "monitor": return g(`<rect x="-80" y="-55" width="160" height="92" rx="5" fill="${NAVY}"/><rect x="-72" y="-48" width="144" height="78" fill="#10325F"/><circle cx="-8" cy="-9" r="30" fill="none" stroke="#2ED37A" stroke-width="1.5"/><line x1="-8" y1="-9" x2="18" y2="-26" stroke="#2ED37A" stroke-width="2"/><rect x="-8" y="37" width="16" height="14" fill="#596472"/><rect x="-36" y="50" width="72" height="6" rx="3" fill="#596472"/>`);
    case "touch": return g(`<rect x="-62" y="-50" width="124" height="76" rx="5" fill="${NAVY}"/><rect x="-55" y="-44" width="110" height="64" fill="#1C4E8A"/><rect x="-44" y="-34" width="30" height="44" rx="3" fill="#2B6CB3"/><rect x="-6" y="-34" width="50" height="18" rx="3" fill="#2B6CB3"/><rect x="-6" y="-10" width="50" height="20" rx="3" fill="#2B6CB3"/><rect x="-6" y="26" width="12" height="14" fill="#596472"/><rect x="-30" y="39" width="60" height="6" rx="3" fill="#596472"/><path d="M 30 0 l 0 -18 a 5 5 0 0 1 10 0 l 0 16 l 14 4 a 6 6 0 0 1 4 8 l -6 20 l -22 0 l -10 -18 a 5 5 0 0 1 8 -6 z" fill="#F1D3B0" stroke="#8A6A4A"/>`);
    case "two": return g(`<g transform="translate(-44 0) scale(0.62)"><rect x="-80" y="-55" width="160" height="92" rx="5" fill="${NAVY}"/><rect x="-72" y="-48" width="144" height="78" fill="#10325F"/><rect x="-8" y="37" width="16" height="14" fill="#596472"/><rect x="-36" y="50" width="72" height="6" rx="3" fill="#596472"/></g><g transform="translate(58 0) scale(0.62)"><rect x="-80" y="-55" width="160" height="92" rx="5" fill="${NAVY}"/><rect x="-72" y="-48" width="144" height="78" fill="#10325F"/><circle cx="0" cy="-9" r="30" fill="none" stroke="#2ED37A" stroke-width="2"/><rect x="-8" y="37" width="16" height="14" fill="#596472"/><rect x="-36" y="50" width="72" height="6" rx="3" fill="#596472"/></g>`);
    case "panel": return g(`<rect x="-85" y="-40" width="170" height="80" rx="8" fill="#2E3640"/>${[-62, -38].map((x) => `<circle cx="${x}" cy="-14" r="9" fill="#596472"/><circle cx="${x}" cy="14" r="9" fill="#596472"/>`).join("")}<circle cx="-8" cy="0" r="14" fill="#596472"/>${[0, 1, 2].map((r) => [0, 1].map((c) => `<rect x="${14 + c * 18}" y="${-28 + r * 19}" width="14" height="13" rx="2" fill="#4A5562"/>`).join("")).join("")}<circle cx="64" cy="4" r="15" fill="#5B6B80"/>`);
    case "ship": return g(`<rect x="-85" y="-45" width="170" height="90" rx="8" fill="#2E3640"/><circle cx="-42" cy="0" r="30" fill="none" stroke="#8C96A3" stroke-width="6"/><line x1="-42" y1="-30" x2="-42" y2="30" stroke="#8C96A3" stroke-width="3"/><line x1="-72" y1="0" x2="-12" y2="0" stroke="#8C96A3" stroke-width="3"/><rect x="8" y="-34" width="8" height="68" rx="4" fill="#0B0E12"/><rect x="0" y="-5" width="24" height="10" rx="4" fill="${STEEL}"/><circle cx="50" cy="-20" r="10" fill="#596472"/><circle cx="50" cy="14" r="14" fill="${AMBER}"/><circle cx="74" cy="-20" r="6" fill="${ACCENT}"/><circle cx="74" cy="22" r="6" fill="${RED}"/>`);
    case "speakers": return g([-45, 45].map((x) => `<rect x="${x - 24}" y="-45" width="48" height="90" rx="6" fill="#3A434E"/><circle cx="${x}" cy="-20" r="10" fill="#1E242C"/><circle cx="${x}" cy="15" r="17" fill="#1E242C"/>`).join(""));
    case "headset": return g(`<path d="M -45 15 A 45 50 0 0 1 45 15" fill="none" stroke="#3A434E" stroke-width="10"/><rect x="-60" y="5" width="28" height="42" rx="10" fill="#3A434E"/><rect x="32" y="5" width="28" height="42" rx="10" fill="#3A434E"/><path d="M -46 40 Q -40 62 -10 60" fill="none" stroke="#3A434E" stroke-width="4"/><circle cx="-8" cy="60" r="6" fill="${ACCENT}"/>`);
    case "ups": return g(`<rect x="-35" y="-55" width="70" height="110" rx="6" fill="#3A434E"/><rect x="-24" y="-42" width="48" height="22" rx="2" fill="#1E242C"/><path d="M -4 -39 l -6 10 h 8 l -4 9 l 12 -13 h -8 l 4 -6 z" fill="${GREEN}"/><circle cx="0" cy="8" r="7" fill="${GREEN}"/>`);
    case "switch": return g(`<rect x="-90" y="-22" width="180" height="44" rx="4" fill="#3A434E"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-78 + (i % 6) * 18 + (i >= 6 ? 0 : 0)}" y="${i < 6 ? -14 : 2}" width="13" height="11" fill="#1E242C"/>`).join("")}${[0, 1, 2].map((i) => `<circle cx="${40 + i * 14}" cy="-6" r="3" fill="${GREEN}"/>`).join("")}`);
    case "cable": return g(`<path d="M -80 30 C -40 -40, 20 60, 60 -10" fill="none" stroke="${ACCENT}" stroke-width="7"/><rect x="52" y="-28" width="26" height="22" rx="3" fill="#D5DCE5" stroke="#7F8C9C" transform="rotate(-50 65 -17)"/><rect x="-60" y="-40" width="40" height="52" rx="4" fill="#fff" stroke="#7F8C9C"/><rect x="-50" y="-22" width="20" height="16" fill="#3A434E"/>`);
    case "printer": return g(`<rect x="-60" y="-20" width="120" height="55" rx="6" fill="#596472"/><rect x="-40" y="-50" width="80" height="34" fill="#fff" stroke="#7F8C9C"/><rect x="-40" y="25" width="80" height="26" fill="#fff" stroke="#7F8C9C"/><line x1="-30" y1="33" x2="25" y2="33" stroke="#B9C3CF" stroke-width="3"/><line x1="-30" y1="41" x2="15" y2="41" stroke="#B9C3CF" stroke-width="3"/><circle cx="44" cy="-4" r="4" fill="${GREEN}"/>`);
    case "drive": return g(`<rect x="-42" y="-56" width="84" height="96" rx="10" fill="#3A434E"/><circle cx="26" cy="26" r="4" fill="${ACCENT}"/><path d="M 0 40 Q 0 54 30 56" fill="none" stroke="#3A434E" stroke-width="5"/>`);
    case "kbd": return g(`<rect x="-85" y="-25" width="140" height="50" rx="6" fill="#3A434E"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${-78 + (i % 8) * 16.5}" y="${-18 + Math.floor(i / 8) * 14}" width="12" height="10" rx="2" fill="#596472"/>`).join("")}<rect x="62" y="-20" width="26" height="40" rx="13" fill="#3A434E"/>`);
    case "console": return g(`<polygon points="-90,50 -90,0 -20,0 30,-15 90,-15 90,50" fill="#3A434E" stroke="#11161C" stroke-width="2"/><rect x="60" y="-60" width="8" height="44" fill="${NAVY}" transform="rotate(-8 64 -38)"/><line x1="70" y1="-15" x2="70" y2="-25" stroke="#596472" stroke-width="5"/><rect x="40" y="8" width="40" height="38" fill="#2A313A" stroke="#B9C3CF" stroke-dasharray="3 3"/>`);
    case "desk": return g(`<rect x="-90" y="0" width="180" height="10" fill="#596472"/><rect x="-84" y="10" width="8" height="45" fill="#596472"/><rect x="76" y="10" width="8" height="45" fill="#596472"/><rect x="-75" y="-48" width="66" height="40" rx="3" fill="${NAVY}"/><rect x="5" y="-48" width="66" height="40" rx="3" fill="${NAVY}"/><rect x="-46" y="-8" width="8" height="8" fill="#596472"/><rect x="34" y="-8" width="8" height="8" fill="#596472"/><path d="M -60 30 h 120" stroke="${ACCENT}" stroke-width="3" stroke-dasharray="6 4"/>`);
    default: return "";
  }
}
function cards(name, title, items) {
  const W = 1240, cols = 4, cw = 281, ch = 270, gx = 18, gy = 18, top = 96;
  const rowsN = Math.ceil(items.length / cols);
  const H = top + rowsN * (ch + gy) + 50;
  let b = header(W, title, "What each item is, its key requirement and the quantity. Section numbers refer to the specification.");
  items.forEach((it, i) => {
    const x = 30 + (i % cols) * (cw + gx), y = top + Math.floor(i / cols) * (ch + gy);
    b += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="10" fill="${SHADE}" stroke="${LINE}"/>`;
    b += `<rect x="${x}" y="${y}" width="${cw}" height="34" rx="10" fill="${NAVY}"/><rect x="${x}" y="${y + 20}" width="${cw}" height="14" fill="${NAVY}"/>`;
    b += `<text x="${x + 12}" y="${y + 23}" style="font-size:13px;font-weight:700;fill:#fff">${esc(it.no + "  " + it.name)}</text>`;
    b += `<rect x="${x + 10}" y="${y + 44}" width="${cw - 20}" height="128" rx="8" fill="#fff"/>`;
    b += `<g transform="translate(${x + cw / 2} ${y + 108})">${icon(it.icon)}</g>`;
    it.spec.forEach((s, k) => (b += T(x + 12, y + 192 + k * 17, s, "sm", 'style="fill:#0A1D3A"')));
    b += T(x + 12, y + ch - 12, it.qty, "xs", 'style="font-weight:700;fill:#0B7FD0"');
  });
  b += footer(W, H, "Icons are generic illustrations, not the product to be supplied. Quantities: A = pilot room, 2 stations; B = full room, 8 stations.");
  return { name, w: W, h: H, svg: svg(W, H, b) };
}
const CARDS_1 = [
  { no: "3.1", name: "Desktop computer", icon: "pc", spec: ["6+ cores, 16 GB RAM, 512 GB NVMe", "drives 2560×1440 + 1920×1080", "Windows 11 Pro, 4+ USB, gigabit LAN"], qty: "1 per station · A: 4 · B: 10" },
  { no: "3.2", name: "Radar monitor 32\"", icon: "monitor", spec: ["32 inch, 2560 × 1440 (QHD)", "matte IPS/VA, dims for night use", "VESA 100 for the console arm"], qty: "1 per station · A: 2 · B: 8" },
  { no: "3.3", name: "Ship control monitor", icon: "touch", spec: ["15–22 inch, 1920 × 1080", "touch screen preferred (USB,", "no special driver)"], qty: "1 per station · A: 2 · B: 8" },
  { no: "3.4", name: "Instructor monitors", icon: "two", spec: ["2 × 27 inch, 2560 × 1440, matte", "one for the class table,", "one for the instructor's radar"], qty: "Instructor · A: 2 · B: 2" },
  { no: "3.5", name: "Radar control panel", icon: "panel", spec: ["knobs, encoders, keys, trackball", "one USB cable, no driver", "backlit, dimmable (section 8)"], qty: "Station + instructor · A: 3 · B: 9" },
  { no: "3.6", name: "Ship control unit", icon: "ship", spec: ["wheel, 10-detent telegraph lever,", "course knob, selector, whistle,", "pump, guarded stop (section 9)"], qty: "1 per station · A: 2 · B: 8" },
  { no: "3.7", name: "Speakers", icon: "speakers", spec: ["desktop pair, alarms and whistle", "clearly heard in the cubicle", "volume control within reach"], qty: "1 pair each · A: 3 · B: 9" },
  { no: "3.8", name: "USB headset with mic", icon: "headset", spec: ["noise-cancelling microphone", "comfortable for 3 hours", "for voice messages"], qty: "Station + instructor · A: 3 · B: 9" },
];
const CARDS_2 = [
  { no: "3.9", name: "UPS, line-interactive", icon: "ups", spec: ["computer + monitors for 10 min", "(server + switch: 20 min)", "state VA rating and runtime"], qty: "Every computer · A: 4 · B: 10" },
  { no: "3.10", name: "Network switch", icon: "switch", spec: ["gigabit, managed", "ports for all computers and the", "printer plus 4 spare"], qty: "Room · A: 1 · B: 1" },
  { no: "3.11", name: "Cat 6 network points", icon: "cable", spec: ["one point at every station,", "tested and labelled; private", "classroom network, in a rack"], qty: "Every computer · A: 4 · B: 10" },
  { no: "3.12", name: "Laser printer, A4", icon: "printer", spec: ["network printer for reports,", "marking sheets and results"], qty: "Instructor · A: 1 · B: 1" },
  { no: "3.13", name: "Backup drive, 2 TB", icon: "drive", spec: ["external USB drive for the", "institute's copies of records;", "server RAID 1 preferred"], qty: "Server · A: 1 · B: 1" },
  { no: "3.14", name: "Keyboard and mouse", icon: "kbd", spec: ["spare, for set-up and service", "(trainees use the panels)"], qty: "Every computer · A: 4 · B: 10" },
  { no: "3.15", name: "Own-ship console", icon: "console", spec: ["1200–1400 × 800–900 mm, holds", "monitor, panels, locked PC; dark", "matt, wired, dimmable (4.6)"], qty: "1 per station · A: 2 · B: 8" },
  { no: "3.16", name: "Instructor desk", icon: "desk", spec: ["2 monitors, panel, printer,", "cable management; view into", "every cubicle (section 5)"], qty: "Instructor · A: 1 · B: 1" },
];

// ----------------------------------------------------------------------------------------------- room layouts
function rooms() {
  const md = readFileSync(join(ROOT, "docs/course/06-ROOM-LAYOUT.md"), "utf8");
  const svgs = [...md.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]);
  const [full, legend, pilot] = svgs;
  const vb = (s) => s.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  const one = (name, title, sub, room) => {
    const [rw, rh] = vb(room);
    const W = 1240, scale = Math.min(1180 / rw, 560 / rh);
    const H = Math.round(96 + rh * scale + 24 + 80 + 50);
    let b = header(W, title, sub);
    b += `<g transform="translate(${(W - rw * scale) / 2} 96) scale(${scale})">${room.replace(/<svg[^>]*>/, "").replace("</svg>", "")}</g>`;
    b += `<g transform="translate(300 ${96 + rh * scale + 24}) scale(1.0)">${legend.replace(/<svg[^>]*>/, "").replace("</svg>", "")}</g>`;
    b += footer(W, H, "Proposed layout (docs/course/06-ROOM-LAYOUT.pdf). Cubicles of at least 4 m² with a chart table. To be adapted to the actual room.");
    return { name, w: W, h: H, svg: svg(W, H, b) };
  };
  return [
    one("fig4-room-pilot", "Simulator room: pilot (Config. A, 2 own-ship stations)", "Proposed layout drawn to scale. Each cubicle: console, chart table, 3 seats; the instructor can see every cubicle.", pilot),
    one("fig5-room-full", "Simulator room: full (Config. B, 8 own-ship stations)", "Proposed layout drawn to scale. Stations on both sides of a corridor; instructor station at the end.", full),
  ];
}

// ----------------------------------------------------------------------------------------------- render
const pics = [
  ...rooms(),
  console_(),
  radarPanel(),
  shipControlUnit(),
  telegraph(),
  cards("fig1-equipment-items-a", "Equipment items (1 of 2): computers, screens, panels, audio", CARDS_1),
  cards("fig2-equipment-items-b", "Equipment items (2 of 2): power, network, furniture, accessories", CARDS_2),
];
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const p of pics) {
  await page.setViewportSize({ width: p.w, height: p.h });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#fff">${p.svg}</body></html>`);
  await page.locator("svg").first().screenshot({ path: join(OUT, `${p.name}.png`) });
  writeFileSync(join(OUT, `${p.name}.svg`), p.svg);
  console.log(`pictures/${p.name}.png  ${p.w}x${p.h}`);
}
await browser.close();
