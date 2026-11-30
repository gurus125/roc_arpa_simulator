# 06 Variety of conditions

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Notice | Training simulator, not type approved, not for navigation |

## Purpose

DNV-ST-0033 (April 2025) 1.8.3.3 asks that it be documented that the simulator can produce a
variety of conditions, which may include emergency, hazardous or unusual situations relevant to
the simulation objectives. This document lists, in one place, every condition the simulator can
produce, with the file it comes from. The scope is radar and ARPA only.

**STCW cross-references.** Where `docs/SYLLABUS-MATRIX.md` maps a function or exercise to the
competence "use of radar and ARPA to maintain safety of navigation" (STCW Code Table A-II/1, the
A-II/1.3 competence), the mapping is repeated here in the column "A-II/1 (SYLLABUS-MATRIX)".
**That matrix is a draft of 13 Nov 2026 and no instructor has reviewed it.** It maps exercises 1
to 26 and the six ROC exercises only. Exercises 27 to 33 are not in it; for them the column says
"not mapped". No mapping has been added in this document.

Every limit and pass mark in the exercises is a placeholder (`PLAN.md`; `docs/SYLLABUS-MATRIX.md`
gap 1).

## 1. Built-in scenarios (free practice)

From `SCENARIOS` in `src/engine/scenarios.ts`. Free practice is not marked.

| Id | Name | Conditions | A-II/1 (SYLLABUS-MATRIX) |
|---|---|---|---|
| `open-sea` | Open sea traffic | Sea state 3. Crossing ship (alters at 25 min), near head-on tanker, overtaking ferry, class B fishing boat, buoy, yacht | Free practice, not mapped by row |
| `coastal` | Coastal waters | Sea state 2, current 045° 1.5 kn. Drawn coast with headlands casting radar shadow, island, lighthouse, buoys | Free practice, not mapped by row |
| `sar` | Search and rescue (SART and racon) | Sea state 3. Survival craft with SART, racon buoy (Morse K), ramark, ship on scene | Racons and SARTs (exercise 11 is the marked form) |
| `second-trace` | Second-trace echo (abnormal propagation) | Ducting, interference, sea state 1. A large ship at 29.5 NM appears as a second-trace echo on short pulse | Radar performance: factors affecting performance (free practice, ducting) |
| `heavy-traffic` | Heavy traffic (22 ships) | Sea state 3, tidal stream 090° up to 2 kn. 22 ships, some altering | Free practice, not mapped by row |
| `ship-types` | Ship types (28 vessels) | Sea state 3, current 070° 1.5 kn, wind 250° 20 kn. One of each catalogue vessel type, some altering | Free practice, not mapped by row |
| `hundred-ships` | Traffic: 100 ships on programmed tracks | Sea state 2. 100 ships, each on a six-waypoint track, within 24 NM | Free practice, not mapped by row |
| `false-echoes` | False echoes: power line, bridge and quay | River passage (invented place). Power line echo on a steady bearing, mirror image in a quay, indirect echo in the shadow sector, bridge repeated | Detecting misleading information: false echoes ("False echoes" scenario). Not marked |
| `mumbai-approach` | Approaches to Mumbai (real coastline) | Real area. Sea state 3, wind 250° 14 kn, current 010° 0.8 kn. Seven ships, one at anchor | Free practice, not mapped by row |
| `goa-approach` | Approaches to Mormugao, Goa | Real area, high ground behind the coast. Sea state 3, wind 270° 14 kn, current 160° 0.5 kn. Ships at anchor, outbound and inbound | Free practice, not mapped by row |
| `kochi-approach` | Approaches to Kochi | Real area, low coast. Sea state 3, wind 280° 12 kn, current 340° 0.6 kn. LNG carrier, ship at anchor, fishing boats, frigate with no AIS | Free practice, not mapped by row |
| `kutch-approach` | Gulf of Kutch: Mundra and Kandla | Real area, low land. Sea state 2, wind 230° 12 kn, tidal stream 075° up to 2.5 kn. VLCC, tug with tow, ship at anchor | Free practice, not mapped by row |

Scenarios saved by the instructor in the scenario editor, or loaded as JSON files, are added to
this list (`docs/INSTRUCTOR-MANUAL.md` section 11).

## 2. Marked exercises

Exercises 1 to 33 are in `src/train/arpa-exercises.ts`, `src/train/radar-exercises.ts`,
`src/train/plotting-exercises.ts`, `src/train/port-exercises.ts` and `src/train/nav-exercises.ts`.
"What it trains" is the exercise's own `aim`, shortened.

| No. | Id | Title | What it trains | A-II/1 (SYLLABUS-MATRIX) |
|---|---|---|---|---|
| 1 | `arpa-1` | Setting up and manual acquisition | Set up the display, acquire by hand, wait for data to settle | ARPA acquisition; performance and delays |
| 2 | `arpa-2` | True and relative vectors, vector time | Both vector modes and the vector time | ARPA vectors |
| 3 | `arpa-3` | Past positions and a target's manoeuvre | History display; how late the ARPA shows a manoeuvre | Changes of course and speed; delays |
| 4 | `arpa-4` | Automatic acquisition, guard zones and exclusion areas | Guard zones in coastal waters; keep rocks, land and clutter out | Acquisition methods; exclusion areas |
| 5 | `arpa-5` | CPA/TCPA limits, alarms and bow crossing | Safe limits, dangerous-target alarm, BCR | Operational warnings |
| 6 | `arpa-6` | Trial manoeuvre | Find an alteration that clears every target and carry it out | Trial manoeuvres; collision regulations |
| 7 | `arpa-7` | Sea and ground stabilisation in a current | Motion through the water and over the ground; set and drift | Vectors; interpretation |
| 8 | `arpa-8` | Sensor errors and ARPA limitations | Wrong gyro input (brought in during the exercise), a lost target, self-test | System tests; over-reliance |
| 9 | `arpa-9` | Collision avoidance in restricted visibility | Full appraisal by ARPA; action under Rule 19. Starts at 0.5 NM visibility | Collision regulations |
| 10 | `radar-10` | Parallel index navigation and radar map | Planned track past a headland by parallel index, in a cross current | Parallel indexing |
| 11 | `radar-11` | Search and rescue: homing on a SART | SART and racon responses; close a survival craft safely | Racons and SARTs |
| 12 to 21 | `plot-01` to `plot-10` | Manual plotting 01 to 10 (one to four targets; 04, 06 and 09 in restricted visibility) | Plot by hand for 12 minutes with ARPA and AIS off, then manoeuvre so every target passes at the required distance | Plotting; CPA and TCPA; collision regulations |
| 22 | `radar-22` | Switching on and setting up the radar | Switch on from cold with the controls mis-set; best picture; performance check | Setting up displays |
| 23 | `radar-23` | Mumbai: radar fix with the GNSS failed | Fix by radar range and bearing with GNSS failed from the start; keep 1 NM off the land | Range and bearing; position |
| 24 | `radar-24` | Goa: parallel index approach, anchoring and anchor watch | Index line approach, anchoring, anchor watch; the anchor drags 10 minutes after anchoring | Parallel indexing; operational warnings |
| 25 | `radar-25` | Kochi: collision avoidance in restricted visibility off a low coast | Rule 19 with small craft in a rain squall and a low coast. Starts at 1 NM visibility | Performance factors; collision regulations |
| 26 | `radar-26` | Gulf of Kutch: tidal stream, ground stabilisation and a meeting ship | Tidal stream from a fixed echo as ground reference; a meeting ship | Vectors; interpretation; collision regulations |
| 27 | `radar-27` | Monitoring a planned route on the radar | Three-leg route, cross-track distance, course to steer in a 1.5 kn cross current | Not mapped |
| 28 | `radar-28` | Traffic separation scheme with dense traffic | Rule 10 with a crossing ferry, slower ship ahead, opposing traffic, fishing boat in the zone | Not mapped |
| 29 | `radar-29` | Man overboard | MOB mark, return to the position, search pattern on the radar. The person gives no echo | Not mapped |
| 30 | `radar-30` | Safe speed in restricted visibility | 16 kn towards rain with fishing boats; visibility closes to 0.8 NM after 3 minutes | Not mapped (the matrix's gap list records that MC 1.07 7.2, safe speed, is now marked here) |
| 31 | `arpa-31` | Timed test: acquire, assess and report | Six ships, 8 minutes of exercise time | Not mapped |
| 32 | `arpa-32` | A ship that keeps coming | Give way, keep watching; she edges back up to three times; five short blasts and act again | Not mapped |
| 33 | `radar-33` | Tidal streams: course to steer from the tidal diamonds | Tidal diamonds, rule of twelfths, course to steer; check the stream on the radar | Not mapped |

Sources for the conditions inside each exercise: `docs/INSTRUCTOR-MANUAL.md` sections 3, 9a and 9b,
and the exercise files above.

### 2.1 ROC exercises

From `src/roc/exercises.ts`. ARPA and AIS are off (`docs/INSTRUCTOR-MANUAL.md` section 2).

| Id | Name | Module | What it trains | A-II/1 (SYLLABUS-MATRIX) |
|---|---|---|---|---|
| `plot` | Manual plotting: relative motion, CPA and TCPA | C | Plot a crossing ship; course, speed, CPA, TCPA, aspect, risk, COLREG situation | Plotting; position; parallel indexing; collision regulations (the matrix gives one row for all six ROC exercises) |
| `fix` | Position fixing by radar ranges and bearings | E | Fix from charted fixed objects | as above |
| `setdrift` | Set and drift from radar fixes | C | Two fixes against dead reckoning | as above |
| `clearing` | Clearing range from a charted object | E | VRM clearing range past a shoal | as above |
| `pilotage` | Blind pilotage through a channel | E | Radar-only passage of a channel in fog | as above |
| `traffic` | Collision avoidance in heavy traffic | D | Eight ships, several on collision courses | as above |

## 3. Real areas

Four areas have real coastline (OpenStreetMap, about 250 m) and real land heights (Copernicus DEM,
90 m), approximate depths (ETOPO 2022) and the sea marks mapped in OpenStreetMap (none in the Gulf
of Kutch). Ships, wind, current and the tide tables are invented. None of it is a chart.
Sources: `docs/RADAR-PICTURE.md`; `src/engine/scenarios.ts`; `src/engine/area-tides.ts`.

| Area | Box | Highest ground | Used in |
|---|---|---|---|
| Approaches to Mumbai | 18.45-19.35 N, 72.3-73.1 E | 484 m | Scenario `mumbai-approach`; exercises 23 and 33 |
| Approaches to Mormugao, Goa | 15.0-15.8 N, 73.35-74.15 E | 843 m | Scenario `goa-approach`; exercise 24 |
| Approaches to Kochi | 9.55-10.35 N, 75.75-76.55 E | 664 m | Scenario `kochi-approach`; exercise 25 |
| Gulf of Kutch: Mundra and Kandla | 22.35-23.2 N, 69.2-70.45 E | 429 m | Scenario `kutch-approach`; exercise 26 |

## 4. Environmental conditions

Set by the scenario, on a display (WEATHER), or by the instructor for one or all displays during an
exercise (`weather` command in `src/ui/link.ts`; `docs/INSTRUCTOR-MANUAL.md` section 3).

| Condition | Range or settings | Effect | A-II/1 (SYLLABUS-MATRIX) | Source |
|---|---|---|---|---|
| Sea state | 0 to 9 | Spiky sea clutter, further to windward; fading of small targets from state 2; ship motion | Radar performance: factors affecting performance (free practice, sea state) | `src/engine/types.ts`; `docs/RADAR-PICTURE.md` |
| Rain | Squall on or off, intensity as a share of 16 mm/h | Rain clutter, attenuation beyond the rain, more on X band | Same row (free practice, rain); exercise 25 | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Visibility | Good, or 5, 2, 1, 0.5, 0.25, 0.1 NM from the station; any value on a display or in a scenario | Bridge message, VIS shown, look-out reports vessels in sight, Rule 19(d) applied in marking. The radar picture does not change | Collision regulations (exercises 9, 25) | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Ducting | On or off | Longer detection, second-trace echoes | Radar performance (free practice, ducting) | `src/engine/types.ts` |
| Refraction | Standard, sub (about 80%), super (about 140%) | Detection ranges; land rising over the horizon | Same row | `docs/USER-MANUAL.md` section 8 |
| Interference | On or off | Interference marks; false plots to the ARPA unless rejection is on | Not mapped by row | `src/engine/types.ts`; `src/arpa/config.ts` |
| Wind | Direction and speed | Sets ships; sea direction; relative wind readout; rain drifts | Not mapped by row | `src/engine/types.ts` |
| Current | Set and drift | Sets ships; sea and ground stabilisation differ | Vectors; interpretation (exercise 7) | `src/engine/types.ts` |
| Tidal stream (simple) | Flood direction, maximum rate, hours after slack; 12.42 h cycle | Rectilinear stream | Exercise 26 | `src/engine/types.ts`; `docs/COMPLIANCE-MATRIX.md` A-I/12 4.2 |
| Tide (diamonds and height) | Off, on, height only; hours from HW; neaps to springs | Streams by hour and place; height by rule of twelfths on the echo sounder | Not mapped (exercise 33) | `docs/INSTRUCTOR-MANUAL.md` section 3; `src/core/tide.ts` |
| Swell | Direction and height | Rolls and slows ships; no clutter | Not mapped | `src/engine/types.ts` |
| Day or night | DAY / NIGHT display palettes | Display colours only. No other day or night effect (lights, time of day) was found in the code | Not mapped | `src/ui/palette.ts`; `docs/USER-MANUAL.md` section 2 |

## 5. Traffic and target behaviour

| Facility | Detail | Source |
|---|---|---|
| Random traffic | Number of ships, how many on close-quarters courses (within 0.5 NM in 15 to 35 min), start ring, seed; replace or add. Placed without regard to land | `docs/INSTRUCTOR-MANUAL.md` sections 4 and 13; `traffic` command in `src/ui/link.ts` |
| Add, alter, remove a target during an exercise | 28 vessel types, buoy, beacon; at a bearing and range | `docs/INSTRUCTOR-MANUAL.md` section 4 |
| Programmed tracks | Up to 20 waypoints each, up to 100 targets; typed for a trainee's display, clicked on the station's own radar | `docs/INSTRUCTOR-MANUAL.md` section 4 |
| Scripted alterations | Targets alter at set times in scenarios and exercises | `src/engine/scenarios.ts` (`events`) |
| Behaviour modes (`ShipBehaviour`) | `hold` (keep course and speed), `rules` (keep the collision regulations), `wrong` (one turns 30° to port), `careless` (one keeps coming, every 150 s up to 15°, three times), `hunting` (every 60 s up to 20°, six times) | `src/engine/traffic-rules.ts`; `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Fading target | `paint: 0.5` in a scenario file: painted on every other scan | `docs/INSTRUCTOR-MANUAL.md` section 11 |
| AIS per target | On or off, class A, B-CS, B-SO, static and voyage data or MISSING | `docs/INSTRUCTOR-MANUAL.md` section 11 |
| Linked own ships | Each trainee's own ship is a radar target with AIS on the other displays | `docs/COMPLIANCE-MATRIX.md` part 3 |

A-II/1 (SYLLABUS-MATRIX): "Radar use: critical echoes; other ships' changes of course and speed"
is mapped to exercises 3, 6, 9, 12 to 21 and 25; "applying the collision regulations" to 6, 9,
12 to 21, 25, 26 and the ROC heavy-traffic exercise.

## 6. Instructor-injectable faults

From `FAULT_IDS` in `src/ui/link.ts`, sent with the `faults` command; effects from
`docs/INSTRUCTOR-MANUAL.md` section 5. The older `fault` command sets gyro and log error only.

| Group | Fault ids | Conditions produced |
|---|---|---|
| Sensor errors | `gyroErr`, `logErr` | Wrong heading or speed input, no alarm |
| Display errors | `hmErr`, `vrmErr` | Heading line off the ship's head; VRM reading wrong |
| Radar performance | `perf` | Reduced echo power; weak echoes lost; seen on the performance monitor |
| Sensor failures | `logFail`, `gyroFail`, `gnssFail` | Input absent warnings; gyro: unstabilised head-up and tracks lost; GNSS: no position |
| Radar signal losses | `sigVideo`, `sigSync`, `sigAzimuth`, `sigHm` | No radar picture, tracks lost, AIS kept, signal named |
| Picture freeze | `picFreeze` | Frozen echoes under PICTURE FREEZE; symbols move on |
| Anchor | `anchorDrag` | Own ship drags at anchor |
| AIS | `aisRepeat` | Shore station repeats reports, not to be used |

Several faults can be set together. They can be sent to one display or all
(`docs/INSTRUCTOR-MANUAL.md` section 5).

A-II/1 (SYLLABUS-MATRIX): "ARPA: operational warnings and system tests" (exercises 4, 5, 8, 24);
"ARPA: performance and accuracy, tracking capabilities and limits" (1, 3, 8). The matrix also maps
MC 1.07 6.5, causes of errors in displayed data, to exercises 8 and 23.

## 7. False and misleading echoes

| Echo | Where it can be produced | Source |
|---|---|---|
| Power line (single echo on a steady bearing) | Scenario `false-echoes`; any scenario file (`structures`, kind `power-line`) | `src/engine/scenarios.ts`; `docs/INSTRUCTOR-MANUAL.md` section 11 |
| Mirror image in a quay wall or flat face | Same (`reflector`) | same |
| Bridge painted beyond itself | Same (`bridge`) | same |
| Indirect echo in the shadow sector | Any strong close ship | `docs/USER-MANUAL.md` section 7a |
| Multiple and side-lobe echoes | Any strong close target; can be acquired by the ARPA | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.9; `docs/USER-MANUAL.md` section 10 |
| Second-trace echo | Ducting; scenario `second-trace` | `src/engine/scenarios.ts` |
| Interference | Interference on | `src/engine/types.ts` |
| Sea clutter spikes | Any sea state | `docs/RADAR-PICTURE.md` |
| Racon, ramark, SART responses | Scenario `sar`; exercise 11; real-area racons | `docs/RADAR-PICTURE.md` |

A-II/1 (SYLLABUS-MATRIX): "detecting misleading information: false echoes, sea return, racons
and SARTs" (exercise 11; free practice "False echoes" scenario). The matrix notes that false echoes
and sea return are not marked.

## 8. Emergency, hazardous and unusual situations

| Situation | How it is produced | Source |
|---|---|---|
| Man overboard | Exercise 29: report 2 minutes after the start; MOB key on any display | `src/train/nav-exercises.ts`; `docs/USER-MANUAL.md` section 7 |
| Survival craft with SART | Exercise 11; scenario `sar` | `src/train/radar-exercises.ts` |
| A ship that keeps coming | Exercise 32; `careless` or `hunting` mode on any display | `src/train/nav-exercises.ts`; `src/engine/traffic-rules.ts` |
| A ship that gets the rules wrong | `wrong` mode: the first ship to act turns 30° to port | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Close-quarters situations | Plotting exercises 12 to 21 (CPA 0 to 0.6 NM untouched); random traffic with close-quarters ships; add a target close in | `src/train/plotting-exercises.ts`; `docs/INSTRUCTOR-MANUAL.md` section 4 |
| Restricted visibility | Exercises 9, 25, 30; plotting 04, 06, 09; visibility from the station | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Heavy traffic | Scenarios `heavy-traffic` (22), `hundred-ships` (100); exercise 28; ROC `traffic` | `src/engine/scenarios.ts` |
| GNSS failure in pilotage waters | Exercise 23 starts with GNSS failed | `docs/INSTRUCTOR-MANUAL.md` section 9a |
| Gyro error during an exercise | Exercise 8 brings in +4° at 1°/min after 5 minutes | `src/train/arpa-exercises.ts` |
| Any sensor or radar failure during any exercise | Faults of section 6, sent while the exercise runs | `docs/INSTRUCTOR-MANUAL.md` section 5 |
| Anchor dragging | Exercise 24 (10 minutes after anchoring); `anchorDrag` fault | `docs/INSTRUCTOR-MANUAL.md` section 9a |
| Target lost behind land or in clutter | Real areas; heavy sea; rain | `docs/RADAR-PICTURE.md` |
| Weak target in rain or a low coast seen late | Exercise 25 | `src/train/port-exercises.ts` |
| Time pressure | Exercise 31 (8 minutes); a time limit on any exercise | `docs/INSTRUCTOR-MANUAL.md` section 9c |
| Tracker near capacity | 100-ship scenario; caution at 38 tracked targets | `docs/USER-MANUAL.md` section 6 |

## 9. Limits of this variety

- Visibility does not change the picture; there is no outside view (`docs/INSTRUCTOR-MANUAL.md`
  section 13).
- The ship never grounds (`docs/USER-MANUAL.md` section 10).
- Ships keeping the rules act on the true situation and only towards own ship
  (`docs/INSTRUCTOR-MANUAL.md` section 13).
- Only rain is modelled among precipitation; no ice targets (`docs/BOOK-CHECK-PUB1310.md`).
- The real areas' tide tables, ships and currents are invented (`docs/RADAR-PICTURE.md`).
- Linked displays have not been tried on separate PCs (`docs/INSTRUCTOR-MANUAL.md` section 13).
- No exercise marks the AIS functions (`docs/SYLLABUS-MATRIX.md` gap 2).
