# Simulator room layout (proposed)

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
  project records it in `docs/STANDARD-GAP-ANALYSIS.md`). The institute confirms these against the current DGS
  requirements.
- Proposed cubicle: **2.2 m × 2.0 m = 4.40 m²** inside, partitions 10 mm, door on the
  corridor side so the instructor can see in.
- Equipment per cubicle as in the hardware requirement specification (`docs/procurement/HARDWARE-REQUIREMENT-SPECIFICATION.pdf`):
  32-inch radar monitor, ship control screen, radar control panel, ship control unit, speakers, headset, UPS.
- Instructor station at the end of the room, facing down the corridor, with two monitors, the printer and a lockable
  rack for the network switch and the classroom server.

## 2. Full room: 8 own-ship stations

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 699 382" width="100%" role="img" aria-label="Full room, 8 own-ship stations">
<style>
.room{fill:#fff;stroke:#0a1d3a;stroke-width:3}.cub{fill:#eef3f9;stroke:#0a1d3a;stroke-width:1.5}
.door{stroke:#fff;stroke-width:4}.desk{fill:#c9d6e6;stroke:#55657a}.mon{fill:#0a1d3a}.mon2{fill:#0b7fd0}
.panel{fill:#55657a}.ship{fill:#20a070}.chart{fill:#fdf3d0;stroke:#a08020}.seat{fill:#fff;stroke:#55657a}
.rack{fill:#55657a}.printer{fill:#a3b9d6}.sight{stroke:#0b7fd0;stroke-dasharray:6 5;stroke-width:1.5}
.entry{stroke:#fff;stroke-width:6}.dim{stroke:#55657a;stroke-width:1}
text{font-family:'DejaVu Sans','Segoe UI',sans-serif}.lab{font-size:12px;font-weight:700;fill:#0a1d3a}
.small{font-size:10px;fill:#55657a}.aisle{font-size:11px;fill:#55657a}.dimt{font-size:12px;fill:#0a1d3a}
</style>
<rect x="30" y="30" width="575" height="266.8" class="room"/>
<rect x="35" y="35" width="101.2" height="92" class="cub"/>
<line x1="42" y1="127" x2="78" y2="127" class="door"/>
<rect x="39" y="35" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="48" y="37" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="85" y="37" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="53" y="48" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="78" y="48" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="92" y="71" width="39.1" height="50.6" class="chart"/>
<circle cx="48" cy="78" r="7.82" class="seat"/>
<circle cx="66" cy="78" r="7.82" class="seat"/>
<circle cx="83" cy="78" r="7.82" class="seat"/>
<text x="40" y="121" class="lab">OS 1</text>
<rect x="140" y="35" width="101.2" height="92" class="cub"/>
<line x1="147" y1="127" x2="184" y2="127" class="door"/>
<rect x="145" y="35" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="154" y="37" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="191" y="37" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="159" y="48" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="184" y="48" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="198" y="71" width="39.1" height="50.6" class="chart"/>
<circle cx="154" cy="78" r="7.82" class="seat"/>
<circle cx="172" cy="78" r="7.82" class="seat"/>
<circle cx="189" cy="78" r="7.82" class="seat"/>
<text x="146" y="121" class="lab">OS 2</text>
<rect x="246" y="35" width="101.2" height="92" class="cub"/>
<line x1="253" y1="127" x2="290" y2="127" class="door"/>
<rect x="251" y="35" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="260" y="37" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="297" y="37" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="265" y="48" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="290" y="48" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="304" y="71" width="39.1" height="50.6" class="chart"/>
<circle cx="260" cy="78" r="7.82" class="seat"/>
<circle cx="277" cy="78" r="7.82" class="seat"/>
<circle cx="295" cy="78" r="7.82" class="seat"/>
<text x="252" y="121" class="lab">OS 3</text>
<rect x="352" y="35" width="101.2" height="92" class="cub"/>
<line x1="359" y1="127" x2="396" y2="127" class="door"/>
<rect x="357" y="35" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="366" y="37" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="403" y="37" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="370" y="48" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="396" y="48" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="410" y="71" width="39.1" height="50.6" class="chart"/>
<circle cx="366" cy="78" r="7.82" class="seat"/>
<circle cx="383" cy="78" r="7.82" class="seat"/>
<circle cx="401" cy="78" r="7.82" class="seat"/>
<text x="358" y="121" class="lab">OS 4</text>
<rect x="35" y="200" width="101.2" height="92" class="cub"/>
<line x1="42" y1="200" x2="78" y2="200" class="door"/>
<rect x="39" y="260" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="48" y="285" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="85" y="285" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="53" y="269" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="78" y="269" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="92" y="205" width="39.1" height="50.6" class="chart"/>
<circle cx="48" cy="246" r="7.82" class="seat"/>
<circle cx="66" cy="246" r="7.82" class="seat"/>
<circle cx="83" cy="246" r="7.82" class="seat"/>
<text x="40" y="214" class="lab">OS 5</text>
<rect x="140" y="200" width="101.2" height="92" class="cub"/>
<line x1="147" y1="200" x2="184" y2="200" class="door"/>
<rect x="145" y="260" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="154" y="285" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="191" y="285" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="159" y="269" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="184" y="269" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="198" y="205" width="39.1" height="50.6" class="chart"/>
<circle cx="154" cy="246" r="7.82" class="seat"/>
<circle cx="172" cy="246" r="7.82" class="seat"/>
<circle cx="189" cy="246" r="7.82" class="seat"/>
<text x="146" y="214" class="lab">OS 6</text>
<rect x="246" y="200" width="101.2" height="92" class="cub"/>
<line x1="253" y1="200" x2="290" y2="200" class="door"/>
<rect x="251" y="260" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="260" y="285" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="297" y="285" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="265" y="269" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="290" y="269" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="304" y="205" width="39.1" height="50.6" class="chart"/>
<circle cx="260" cy="246" r="7.82" class="seat"/>
<circle cx="277" cy="246" r="7.82" class="seat"/>
<circle cx="295" cy="246" r="7.82" class="seat"/>
<text x="252" y="214" class="lab">OS 7</text>
<rect x="352" y="200" width="101.2" height="92" class="cub"/>
<line x1="359" y1="200" x2="396" y2="200" class="door"/>
<rect x="357" y="260" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="366" y="285" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="403" y="285" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="370" y="269" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="396" y="269" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="410" y="205" width="39.1" height="50.6" class="chart"/>
<circle cx="366" cy="246" r="7.82" class="seat"/>
<circle cx="383" cy="246" r="7.82" class="seat"/>
<circle cx="401" cy="246" r="7.82" class="seat"/>
<text x="358" y="214" class="lab">OS 8</text>
<text x="244" y="167" class="aisle" text-anchor="middle" dy="16">corridor 1.6 m</text>
<rect x="476" y="117" width="36.800000000000004" height="92" class="desk"/>
<rect x="479" y="129" width="4.6000000000000005" height="27.599999999999998" class="mon"/>
<rect x="479" y="170" width="4.6000000000000005" height="27.599999999999998" class="mon"/>
<circle cx="529" cy="163" r="9.200000000000001" class="seat"/>
<rect x="568" y="42" width="27.599999999999998" height="20.7" class="rack"/>
<text x="569" y="71" class="small">rack</text>
<rect x="568" y="265" width="25.3" height="20.7" class="printer"/>
<text x="566" y="260" class="small">printer</text>
<text x="472" y="108" class="lab">Instructor station</text>
<line x1="476" y1="163" x2="58" y2="163" class="sight"/>
<line x1="485" y1="297" x2="531" y2="297" class="entry"/>
<text x="483" y="314" class="small">entrance</text>
<line x1="30" y1="324" x2="605" y2="324" class="dim"/>
<text x="318" y="341" class="dimt" text-anchor="middle">12.5 m</text>
<line x1="623" y1="30" x2="623" y2="297" class="dim"/>
<text x="630" y="163" class="dimt">5.8 m</text>
</svg>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 70" width="100%">
<style>text{font-family:'DejaVu Sans','Segoe UI',sans-serif;font-size:11px;fill:#0a1d3a}</style>
<rect x="5" y="8" width="30" height="5" fill="#0a1d3a"/><text x="42" y="15">radar monitor 32"</text>
<rect x="160" y="8" width="18" height="5" fill="#0b7fd0"/><text x="185" y="15">ship control screen</text>
<rect x="320" y="6" width="20" height="9" fill="#55657a"/><text x="347" y="15">radar control panel</text>
<rect x="480" y="6" width="20" height="9" fill="#20a070"/><text x="507" y="15">ship control unit</text>
<rect x="5" y="34" width="24" height="18" fill="#fdf3d0" stroke="#a08020"/><text x="36" y="47">chart table (A1/A0)</text>
<circle cx="172" cy="43" r="7" fill="#fff" stroke="#55657a"/><text x="185" y="47">trainee seat (3 per station)</text>
<line x1="400" y1="43" x2="425" y2="43" stroke="#0b7fd0" stroke-dasharray="6 5" stroke-width="1.5"/><text x="432" y="47">instructor's line of sight</text>
</svg>

Overall about **12.5 m × 5.8 m (73 m²)**, plus space for the entrance and air-conditioning units. Stations OS 1 to OS 4 on one side of the
corridor, OS 5 to OS 8 on the other.

## 3. Pilot room: 2 own-ship stations

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 382 382" width="100%" role="img" aria-label="Pilot room, 2 own-ship stations">
<style>
.room{fill:#fff;stroke:#0a1d3a;stroke-width:3}.cub{fill:#eef3f9;stroke:#0a1d3a;stroke-width:1.5}
.door{stroke:#fff;stroke-width:4}.desk{fill:#c9d6e6;stroke:#55657a}.mon{fill:#0a1d3a}.mon2{fill:#0b7fd0}
.panel{fill:#55657a}.ship{fill:#20a070}.chart{fill:#fdf3d0;stroke:#a08020}.seat{fill:#fff;stroke:#55657a}
.rack{fill:#55657a}.printer{fill:#a3b9d6}.sight{stroke:#0b7fd0;stroke-dasharray:6 5;stroke-width:1.5}
.entry{stroke:#fff;stroke-width:6}.dim{stroke:#55657a;stroke-width:1}
text{font-family:'DejaVu Sans','Segoe UI',sans-serif}.lab{font-size:12px;font-weight:700;fill:#0a1d3a}
.small{font-size:10px;fill:#55657a}.aisle{font-size:11px;fill:#55657a}.dimt{font-size:12px;fill:#0a1d3a}
</style>
<rect x="30" y="30" width="257.6" height="266.8" class="room"/>
<rect x="35" y="35" width="101.2" height="92" class="cub"/>
<line x1="42" y1="127" x2="78" y2="127" class="door"/>
<rect x="39" y="35" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="48" y="37" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="85" y="37" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="53" y="48" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="78" y="48" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="92" y="71" width="39.1" height="50.6" class="chart"/>
<circle cx="48" cy="78" r="7.82" class="seat"/>
<circle cx="66" cy="78" r="7.82" class="seat"/>
<circle cx="83" cy="78" r="7.82" class="seat"/>
<text x="40" y="121" class="lab">OS 1</text>
<rect x="35" y="200" width="101.2" height="92" class="cub"/>
<line x1="42" y1="200" x2="78" y2="200" class="door"/>
<rect x="39" y="260" width="73.60000000000001" height="32.199999999999996" class="desk"/>
<rect x="48" y="285" width="34.5" height="4.6000000000000005" class="mon"/>
<rect x="85" y="285" width="18.400000000000002" height="4.6000000000000005" class="mon2"/>
<rect x="53" y="269" width="20.7" height="9.200000000000001" class="panel"/>
<rect x="78" y="269" width="20.7" height="9.200000000000001" class="ship"/>
<rect x="92" y="205" width="39.1" height="50.6" class="chart"/>
<circle cx="48" cy="246" r="7.82" class="seat"/>
<circle cx="66" cy="246" r="7.82" class="seat"/>
<circle cx="83" cy="246" r="7.82" class="seat"/>
<text x="40" y="214" class="lab">OS 2</text>
<text x="85" y="167" class="aisle" text-anchor="middle" dy="16">corridor 1.6 m</text>
<rect x="159" y="117" width="36.800000000000004" height="92" class="desk"/>
<rect x="161" y="129" width="4.6000000000000005" height="27.599999999999998" class="mon"/>
<rect x="161" y="170" width="4.6000000000000005" height="27.599999999999998" class="mon"/>
<circle cx="212" cy="163" r="9.200000000000001" class="seat"/>
<rect x="251" y="42" width="27.599999999999998" height="20.7" class="rack"/>
<text x="252" y="71" class="small">rack</text>
<rect x="251" y="265" width="25.3" height="20.7" class="printer"/>
<text x="249" y="260" class="small">printer</text>
<text x="154" y="108" class="lab">Instructor station</text>
<line x1="159" y1="163" x2="58" y2="163" class="sight"/>
<line x1="168" y1="297" x2="214" y2="297" class="entry"/>
<text x="166" y="314" class="small">entrance</text>
<line x1="30" y1="324" x2="288" y2="324" class="dim"/>
<text x="159" y="341" class="dimt" text-anchor="middle">5.6 m</text>
<line x1="306" y1="30" x2="306" y2="297" class="dim"/>
<text x="313" y="163" class="dimt">5.8 m</text>
</svg>

Overall about **5.6 m × 5.8 m (32 m²)**. The pilot room can later become one end of the full room.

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
