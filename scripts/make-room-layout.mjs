// Writes docs/course/06-ROOM-LAYOUT.md: the proposed layout of the simulator room, drawn to scale as SVG.
//   node scripts/make-room-layout.mjs
// Dimensions in metres. Every dimension is a PROPOSAL for the institute and its architect to adapt to the real room;
// the only figures taken from a requirement are the cubicle area (at least 4 m², DG Shipping Circular 5 of 2004, as
// the project records it) and at most 3 trainees per display. Training simulator, not type approved.
import { writeFileSync, mkdirSync } from "node:fs";

const S = 46; // pixels per metre in the drawing
const M = 30; // margin, px
const CUB = { w: 2.2, d: 2.0 }; // cubicle inside, m: 4.4 m²
const WALL = 0.1; // partition, m
const AISLE = 1.6; // corridor between the rows, m
const INSTR = 3.2; // depth of the instructor area at the end of the room, m

const f = (x) => Math.round(x * S + M);
const n1 = (x) => x.toFixed(1);

/** One cubicle at (x, y), m, with its door on the aisle side ("top" or "bottom"). */
function cubicle(x, y, door, label) {
  const g = [];
  g.push(`<rect x="${f(x)}" y="${f(y)}" width="${CUB.w * S}" height="${CUB.d * S}" class="cub"/>`);
  // Door gap on the aisle side.
  const dy = door === "bottom" ? y + CUB.d : y;
  g.push(`<line x1="${f(x + 0.15)}" y1="${f(dy)}" x2="${f(x + 0.95)}" y2="${f(dy)}" class="door"/>`);
  // Desk against the back wall with radar monitor, ship control monitor and panels.
  const back = door === "bottom" ? y : y + CUB.d - 0.7;
  g.push(`<rect x="${f(x + 0.1)}" y="${f(back)}" width="${1.6 * S}" height="${0.7 * S}" class="desk"/>`);
  const mon = door === "bottom" ? back + 0.05 : back + 0.55;
  g.push(`<rect x="${f(x + 0.3)}" y="${f(mon)}" width="${0.75 * S}" height="${0.1 * S}" class="mon"/>`);
  g.push(`<rect x="${f(x + 1.1)}" y="${f(mon)}" width="${0.4 * S}" height="${0.1 * S}" class="mon2"/>`);
  const panel = door === "bottom" ? back + 0.3 : back + 0.2;
  g.push(`<rect x="${f(x + 0.4)}" y="${f(panel)}" width="${0.45 * S}" height="${0.2 * S}" class="panel"/>`);
  g.push(`<rect x="${f(x + 0.95)}" y="${f(panel)}" width="${0.45 * S}" height="${0.2 * S}" class="ship"/>`);
  // Chart table at the side.
  const ct = door === "bottom" ? y + 0.8 : y + 0.1;
  g.push(`<rect x="${f(x + CUB.w - 0.95)}" y="${f(ct)}" width="${0.85 * S}" height="${1.1 * S}" class="chart"/>`);
  // Three seats.
  const sy = door === "bottom" ? back + 0.95 : back - 0.3;
  for (const sx of [0.3, 0.68, 1.06]) g.push(`<circle cx="${f(x + sx)}" cy="${f(sy)}" r="${0.17 * S}" class="seat"/>`);
  g.push(`<text x="${f(x + 0.12)}" y="${f(door === "bottom" ? y + CUB.d - 0.12 : y + 0.3)}" class="lab">${label}</text>`);
  return g.join("\n");
}

/** A room with `perRow` cubicles in each of two rows, the instructor area at the right-hand end. */
function room(perRow, title) {
  const rowLen = perRow * CUB.w + (perRow + 1) * WALL;
  const W = rowLen + INSTR;
  const H = 2 * CUB.d + AISLE + 2 * WALL;
  const parts = [];
  parts.push(`<rect x="${f(0)}" y="${f(0)}" width="${W * S}" height="${H * S}" class="room"/>`);
  let k = 1;
  for (let i = 0; i < perRow; i++) parts.push(cubicle(WALL + i * (CUB.w + WALL), WALL, "bottom", `OS ${k++}`));
  for (let i = 0; i < perRow; i++) parts.push(cubicle(WALL + i * (CUB.w + WALL), WALL + CUB.d + AISLE, "top", `OS ${k++}`));
  // Aisle label.
  parts.push(`<text x="${f(rowLen / 2)}" y="${f(WALL + CUB.d + AISLE / 2 + 0.08)}" class="aisle" text-anchor="middle" dy="16">corridor ${n1(AISLE)} m</text>`);
  // Instructor area: desk with two monitors, printer, rack, facing the cubicles.
  const ix = rowLen + 0.4;
  parts.push(`<rect x="${f(ix)}" y="${f(H / 2 - 1.0)}" width="${0.8 * S}" height="${2.0 * S}" class="desk"/>`);
  parts.push(`<rect x="${f(ix + 0.05)}" y="${f(H / 2 - 0.75)}" width="${0.1 * S}" height="${0.6 * S}" class="mon"/>`);
  parts.push(`<rect x="${f(ix + 0.05)}" y="${f(H / 2 + 0.15)}" width="${0.1 * S}" height="${0.6 * S}" class="mon"/>`);
  parts.push(`<circle cx="${f(ix + 1.15)}" cy="${f(H / 2)}" r="${0.2 * S}" class="seat"/>`);
  parts.push(`<rect x="${f(W - 0.8)}" y="${f(0.25)}" width="${0.6 * S}" height="${0.45 * S}" class="rack"/>`);
  parts.push(`<text x="${f(W - 0.78)}" y="${f(0.9)}" class="small">rack</text>`);
  parts.push(`<rect x="${f(W - 0.8)}" y="${f(H - 0.7)}" width="${0.55 * S}" height="${0.45 * S}" class="printer"/>`);
  parts.push(`<text x="${f(W - 0.85)}" y="${f(H - 0.8)}" class="small">printer</text>`);
  parts.push(`<text x="${f(ix - 0.1)}" y="${f(H / 2 - 1.2)}" class="lab">Instructor station</text>`);
  // Sight lines from the instructor to the corridor.
  parts.push(`<line x1="${f(ix)}" y1="${f(H / 2)}" x2="${f(0.6)}" y2="${f(H / 2)}" class="sight"/>`);
  // Entrance.
  parts.push(`<line x1="${f(rowLen + 0.6)}" y1="${f(H)}" x2="${f(rowLen + 1.6)}" y2="${f(H)}" class="entry"/>`);
  parts.push(`<text x="${f(rowLen + 0.55)}" y="${f(H + 0.38)}" class="small">entrance</text>`);
  // Overall dimensions.
  parts.push(`<line x1="${f(0)}" y1="${f(H + 0.6)}" x2="${f(W)}" y2="${f(H + 0.6)}" class="dim"/>`);
  parts.push(`<text x="${f(W / 2)}" y="${f(H + 0.95)}" class="dimt" text-anchor="middle">${n1(W)} m</text>`);
  parts.push(`<line x1="${f(W + 0.4)}" y1="${f(0)}" x2="${f(W + 0.4)}" y2="${f(H)}" class="dim"/>`);
  parts.push(`<text x="${f(W + 0.55)}" y="${f(H / 2)}" class="dimt">${n1(H)} m</text>`);
  const wpx = Math.round((W + 1.4) * S + 2 * M);
  const hpx = Math.round((H + 1.2) * S + 2 * M);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wpx} ${hpx}" width="100%" role="img" aria-label="${title}">
<style>
.room{fill:#fff;stroke:#0a1d3a;stroke-width:3}.cub{fill:#eef3f9;stroke:#0a1d3a;stroke-width:1.5}
.door{stroke:#fff;stroke-width:4}.desk{fill:#c9d6e6;stroke:#55657a}.mon{fill:#0a1d3a}.mon2{fill:#0b7fd0}
.panel{fill:#55657a}.ship{fill:#20a070}.chart{fill:#fdf3d0;stroke:#a08020}.seat{fill:#fff;stroke:#55657a}
.rack{fill:#55657a}.printer{fill:#a3b9d6}.sight{stroke:#0b7fd0;stroke-dasharray:6 5;stroke-width:1.5}
.entry{stroke:#fff;stroke-width:6}.dim{stroke:#55657a;stroke-width:1}
text{font-family:'DejaVu Sans','Segoe UI',sans-serif}.lab{font-size:12px;font-weight:700;fill:#0a1d3a}
.small{font-size:10px;fill:#55657a}.aisle{font-size:11px;fill:#55657a}.dimt{font-size:12px;fill:#0a1d3a}
</style>
${parts.join("\n")}
</svg>`;
  return { svg, W, H, area: W * H };
}

const legend = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 70" width="100%">
<style>text{font-family:'DejaVu Sans','Segoe UI',sans-serif;font-size:11px;fill:#0a1d3a}</style>
<rect x="5" y="8" width="30" height="5" fill="#0a1d3a"/><text x="42" y="15">radar monitor 32"</text>
<rect x="160" y="8" width="18" height="5" fill="#0b7fd0"/><text x="185" y="15">ship control screen</text>
<rect x="320" y="6" width="20" height="9" fill="#55657a"/><text x="347" y="15">radar control panel</text>
<rect x="480" y="6" width="20" height="9" fill="#20a070"/><text x="507" y="15">ship control unit</text>
<rect x="5" y="34" width="24" height="18" fill="#fdf3d0" stroke="#a08020"/><text x="36" y="47">chart table (A1/A0)</text>
<circle cx="172" cy="43" r="7" fill="#fff" stroke="#55657a"/><text x="185" y="47">trainee seat (3 per station)</text>
<line x1="400" y1="43" x2="425" y2="43" stroke="#0b7fd0" stroke-dasharray="6 5" stroke-width="1.5"/><text x="432" y="47">instructor's line of sight</text>
</svg>`;

const full = room(4, "Full room, 8 own-ship stations");
const pilot = room(1, "Pilot room, 2 own-ship stations");

const md = `# Simulator room layout (proposed)

| | |
|---|---|
| Title | Simulator room layout for the ROC and ARPA courses |
| Institute | [Institute name] |
| Document no. | RSIM-RL-06 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT — a proposal for the institute and its architect; to be adapted to the actual room |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

## 1. Basis

- Each own-ship station is a cubicle of **at least 4 m²** with a **chart table**, sound-insulated from the others, for at
  most **3 trainees per display**, at most **24 trainees per class** (DG Shipping Training Circular 5 of 2004, as the
  project records it in \`docs/STANDARD-GAP-ANALYSIS.md\`). The institute confirms these against the current DGS
  requirements.
- Proposed cubicle: **${n1(CUB.w)} m × ${n1(CUB.d)} m = ${(CUB.w * CUB.d).toFixed(2)} m²** inside, partitions ${Math.round(WALL * 100)} mm, door on the
  corridor side so the instructor can see in.
- Equipment per cubicle as in the hardware requirement specification (\`docs/procurement/HARDWARE-REQUIREMENT-SPECIFICATION.pdf\`):
  32-inch radar monitor, ship control screen, radar control panel, ship control unit, speakers, headset, UPS.
- Instructor station at the end of the room, facing down the corridor, with two monitors, the printer and a lockable
  rack for the network switch and the classroom server.

## 2. Full room: 8 own-ship stations

${full.svg}

${legend}

Overall about **${n1(full.W)} m × ${n1(full.H)} m (${full.area.toFixed(0)} m²)**, plus space for the entrance and air-conditioning units. Stations OS 1 to OS 4 on one side of the
corridor, OS 5 to OS 8 on the other.

## 3. Pilot room: 2 own-ship stations

${pilot.svg}

Overall about **${n1(pilot.W)} m × ${n1(pilot.H)} m (${pilot.area.toFixed(0)} m²)**. The pilot room can later become one end of the full room.

## 4. Services

| Service | Proposal |
|---|---|
| Electrical | Per cubicle: 4 sockets on a circuit the UPS units can carry; instructor area: 8 sockets; rack: 2 sockets |
| Network | One Cat 6 point per cubicle, two at the instructor desk, one for the printer; all cables to the rack |
| Lighting | Dimmable lighting in every cubicle (for the simulator's night palette); normal lighting in the corridor and instructor area |
| Air-conditioning | For the whole room (the DGS order asks for it where the room would exceed 30 °C) |
| Sound | Partitions to full height, or sound-absorbing panels, so alarms and voice in one cubicle do not disturb the next |
| Fire safety | As the building regulations require; extinguisher suitable for electrical equipment near the rack |

## 5. Points for the institute to decide

- The actual room size and shape; the layout above assumes an empty rectangular room.
- Whether a separate briefing and debriefing room is used (recommended; the lectures are given there).
- Whether the classroom server sits in the rack in this room or in a server room.

All dimensions are proposals, not requirements, except where a source is named.
`;

mkdirSync("docs/course", { recursive: true });
writeFileSync("docs/course/06-ROOM-LAYOUT.md", md);
console.log(`Wrote docs/course/06-ROOM-LAYOUT.md (full room ${n1(full.W)} x ${n1(full.H)} m, pilot ${n1(pilot.W)} x ${n1(pilot.H)} m)`);
