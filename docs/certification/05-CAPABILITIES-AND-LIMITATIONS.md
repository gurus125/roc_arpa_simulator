# 05 Capabilities, limitations and possible errors

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Notice | Training simulator, not type approved, not for navigation |

## Purpose

DNV-ST-0033 (April 2025) 1.8.3.2 asks that it be documented that the simulator can simulate the
operating capabilities of the real equipment concerned, and includes the capabilities,
limitations and possible errors of that equipment. This document gathers that evidence for a
Class S (NAV) statement of compliance. The scope is radar and ARPA only. ECDIS, an outside view,
voice radio and compass deviation are outside it.

This document only repeats what is in the repository. Every row names its source. Where two
sources disagree, the code was checked and the disagreement is listed in section 7. Nothing here
is a DNV finding, a type approval or a DG Shipping approval. No radar instructor has yet reviewed
the simulator (`docs/INSTRUCTOR-MANUAL.md` section 13).

Status words, as in `docs/COMPLIANCE-MATRIX.md`: **Yes** = simulated and tested. **Partly** =
simulated with the limits stated. **No** = not built. **Out of scope** = left out by decision.

## 1. The real equipment simulated and the standards it follows

The simulator stands for a shipborne radar with automatic target tracking (ARPA) and an AIS
display. It is generic: it imitates no maker's console (`docs/IEC-CHECK.md`, "The screen
redesigned"). For tracking capacity it stands for the largest class of MSC.192(79) Table 1, ships
of 10,000 gt and more (`docs/BOOK-CHECK-PUB1310.md`; `src/arpa/config.ts` `maxTracks: 40`).

| Standard | What it covers | How it was used | Source |
|---|---|---|---|
| IMO A.823(19) | ARPA performance | Checked paragraph by paragraph. The four accuracy scenarios are run as tests | `docs/COMPLIANCE-MATRIX.md` part 1; `tests/imo-arpa.test.ts` |
| IMO MSC.192(79) | Radar equipment, including target tracking and AIS display | Checked paragraph by paragraph | `docs/COMPLIANCE-MATRIX.md` part 2 |
| IEC 62388:2013 (with Corrigendum 1) | Radar performance, test methods and results | Requirements of clauses 6 to 11, 13, 16, 18.1, Tables 2, 11 to 22, 26, 27, 35 and Annex E read. TT scenarios 1 to 5 run as tests, standard ships and high-speed craft | `docs/IEC-CHECK.md`; `tests/iec.test.ts`; `tests/iec-tt.test.ts` |
| IEC 62288:2014 | Presentation of navigation information | Clauses 4.7, 4.9, 5.2, 5.4 to 5.9, 6.2 and Annexes A and B read and applied | `docs/IEC-CHECK.md` |
| IMO SN.1/Circ.243/Rev.2 | Symbols | Tracked, AIS and own-ship symbols drawn as the circular draws them. Colours follow the institute's scheme | `docs/IEC-CHECK.md`; `docs/USER-MANUAL.md` section 6 |
| IMO MSC.302(87) | Bridge alert management | Alarm, warning and caution priorities; acknowledged one at a time; 30 s silence; warning repeated after 5 minutes | `docs/STANDARD-GAP-ANALYSIS.md` row 4; `docs/USER-MANUAL.md` section 6 |

Textbooks used as further checks: *Radar and ARPA Manual* (1990 and 2014 editions), with 119
tests from the third edition (`docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`), and Pub. 1310
(`docs/BOOK-CHECK-PUB1310.md`, `tests/pub1310.test.ts`).

Radar set figures (beamwidths, pulse lengths, repetition rates) are taken from one maker's
published specification and used as typical values (`src/engine/band.ts`: X band 1.23°, S band
1.8°; `docs/STANDARD-GAP-ANALYSIS.md`).

## 2. Operating capabilities

### 2.1 Radar

| Capability | Status | Source |
|---|---|---|
| Power off, warm-up (90 s, a placeholder inside the 4 minutes of IEC 62388 6.11.1), standby, transmit | Yes | `src/engine/power.ts` `RADAR_WARM_UP_SEC`; `docs/IEC-CHECK.md` second round |
| X band and S band, band shown | Yes | `docs/COMPLIANCE-MATRIX.md` MSC.192 5.1.2 |
| Range scales 0.25 to 96 NM | Yes | `docs/USER-MANUAL.md` section 3 |
| Fixed range rings, two VRMs, two EBLs with TRUE / REL readout, offset EBL origin (fixed to ground or carried), cursor with range, bearing, latitude and longitude | Yes | `docs/USER-MANUAL.md` section 4; `docs/IEC-CHECK.md` |
| Four parallel index lines, each can be cut short, set parallel to the heading, switched singly or together | Yes | `docs/USER-MANUAL.md` section 4; `src/ui/app.ts` (`pi`) |
| Bearing scale marked every 5° | Yes | `docs/IEC-CHECK.md` |
| Heading line; all graphics off while a key is held | Yes | `docs/IEC-CHECK.md` |
| North-up, course-up, head-up (unstabilised); relative and true motion; sea and ground stabilisation, source shown | Yes | `docs/USER-MANUAL.md` section 3 |
| Off-centring up to 66% of the radius; true-motion reset to half the radius on the reciprocal of the course | Yes | `src/ui/main.ts` (0.66); `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 6.2.6 |
| Gain, sea clutter, rain clutter, tuning with meter, brilliance; automatic sea, rain and tuning | Yes (automatic settings are placeholders) | `docs/USER-MANUAL.md` section 5; `src/engine/signal.ts` |
| Pulse length auto, short, medium, long; PRF by pulse or by hand | Yes | `docs/USER-MANUAL.md` section 5 |
| Interference rejection, echo stretch, scan-to-scan averaging, state shown | Yes | `docs/USER-MANUAL.md` section 5 |
| Performance monitor | Yes | `docs/COMPLIANCE-MATRIX.md` MSC.192 5.7 |
| Echo trails, relative or true; past positions | Yes | `docs/USER-MANUAL.md` section 5 |
| Detection ranges calibrated to MSC.192(79) / IEC 62388 Table 2 | Yes (see section 5 for the S band small targets) | `docs/COMPLIANCE-MATRIX.md` 5.3.1; `tests/band.test.ts` |
| Racon (X, S or both), ramark, SART (X band only: 12 dots, arcs, circles) | Yes | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` ch. 3; scenario `sar` in `src/engine/scenarios.ts` |
| Navigation lines and marks; a route of up to 20 waypoints with cross-track distance; search patterns from a datum | Yes (a route is not saved by name) | `docs/USER-MANUAL.md` section 4; `docs/COMPLIANCE-MATRIX.md` 5.32 |
| Own ship minimised symbol, outline to scale on short ranges, stern line, antenna mark; picture referenced to the common reference point | Yes | `docs/IEC-CHECK.md`; `src/ui/app.ts` `antennaOffsetM` |
| User settings stored and recalled (two sets); DEFAULT SETTINGS of IEC 62388 Table 35 | Yes | `docs/IEC-CHECK.md` |
| Day and night palettes | Yes | `src/ui/palette.ts` |
| Sensor failure alarms with fall-backs; picture freeze warning | Yes | `docs/COMPLIANCE-MATRIX.md` 5.34 |

### 2.2 ARPA (target tracking)

| Capability | Status | Source |
|---|---|---|
| Manual acquisition; automatic acquisition in guard zones; exclusion areas; cancel one or all | Yes | `docs/COMPLIANCE-MATRIX.md` A.823 3.2.1 |
| Acquisition at 100 kn relative speed | Yes | `tests/b54-fast-target.test.ts` |
| Capacity 40 tracked targets; caution at 38, warning when exceeded | Yes | `src/arpa/config.ts`; `docs/IEC-CHECK.md` |
| Tracking out to 24 NM on every range scale | Yes | `src/arpa/config.ts` `maxRangeNm: 24`; `docs/USER-MANUAL.md` section 6 |
| Preliminary vector after 60 s, steady after 180 s | Yes | `src/arpa/config.ts` `vectorAfterSec`, `steadyAfterSec` |
| Adaptive tracking window for manoeuvring targets | Yes (design figures are the simulator's own) | `docs/IEC-CHECK.md` TT scenarios 2 to 5 |
| True and relative vectors, adjustable time, stabilisation shown; past positions 1 to 10 | Yes | `docs/COMPLIANCE-MATRIX.md` 3.3.5, 3.4.6 |
| Target data: range, bearing, CPA, TCPA, CTW/STW or COG/SOG, BCR, BCT; target list | Yes | `docs/USER-MANUAL.md` section 6 |
| CPA/TCPA alarm; guard zone, new target, lost target warnings; lost target warning can be switched off, with indication | Yes | `docs/IEC-CHECK.md`; `docs/USER-MANUAL.md` section 6 |
| Trial manoeuvre with delay, own ship's handling included, trial alarm, TIME TO MANOEUVRE and TIME FOR ACTION | Yes | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 4.4.3, 4.7.4 |
| PPC and PAD (PAD a simplified hexagon) | Yes | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 4.11, 4.12; `tests/pad.test.ts` |
| Ground stabilisation from GNSS, bottom-track log or a tracked fixed target ("R"), poor-reference warning | Yes | `docs/COMPLIANCE-MATRIX.md` 3.11.3; `src/arpa/config.ts` `logMode` |
| Speed input: log, bottom track, GNSS, manual | Yes | `src/arpa/config.ts` `logMode` |
| Anchor watch on a tracked fixed target; vectors of dangerous targets only | Yes | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 5.2.3, 5.2.7 |
| ARPA brilliance to zero; ARPA data off at once | Yes | `docs/COMPLIANCE-MATRIX.md` 3.4.7, 3.4.8 |
| Self-test against known test targets | Yes | `docs/COMPLIANCE-MATRIX.md` 3.10 |
| Alert history: last 200 alert events of the exercise (not a 24-hour history) | Partly | `docs/INSTRUCTOR-MANUAL.md` section 13 |

### 2.3 AIS display

| Capability | Status | Source |
|---|---|---|
| Sleeping, activated, selected, lost; association with radar tracks | Yes (association limits are placeholders; no alert when they diverge; a lost target with no lost alarm is taken off after 600 s, a placeholder, since 0.8.1) | `docs/COMPLIANCE-MATRIX.md` 5.26 to 5.30 |
| Capacity 40 activated, 240 in all; caution at 95% | Yes | `docs/IEC-CHECK.md` second round |
| Automatic activation by range or in acquisition zones; filter for sleeping targets (range, CPA, TCPA, speed, class B) shown | Yes | `docs/IEC-CHECK.md` third round |
| Reporting intervals and lost-target times of IEC 62388 Table 27, class A and class B (CS, SO) | Yes | `docs/IEC-CHECK.md`; `tests/book3-ch5.test.ts` |
| Data: MMSI, call sign, status, position, heading, ROT, static and voyage data on request, MISSING where not sent; own ship's AIS data | Yes | `docs/IEC-CHECK.md` |
| Turn indicator; outline to scale; past positions; CTW/STW when sea stabilised | Yes | `docs/IEC-CHECK.md` |
| Repeated reports from a shore station not processed while direct reports are received (62388 11.5.3.1 test g) | Yes | `docs/IEC-CHECK.md` fourth round |
| AIS range 30 NM class A (placeholder), 10 NM class B; land does not stop AIS | Yes | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` ch. 5 |
| Trial manoeuvre applied to activated AIS targets | Yes | `docs/IEC-CHECK.md` second round |

### 2.4 Own-ship sensors

| Sensor | Shown | Errors and failures | Source |
|---|---|---|---|
| Gyro compass | HDG with GYRO | Error in degrees; failure (head-up, relative bearings only) | `docs/INSTRUCTOR-MANUAL.md` section 5 |
| Speed log | STW with LOG | Error in knots; failure | same |
| EPFS (GNSS) | LAT, LON, COG, SOG | Failure (NO FIX) | same |
| Echo sounder (four real areas) | Depth, under keel | None injectable | `docs/USER-MANUAL.md` section 7 |
| Wind | Relative wind only (true wind not shown) | None | `docs/USER-MANUAL.md` section 2; `docs/BOOK-CHECK-PUB1310.md` |
| Rudder, rate of turn | RUD, ROT | None | `docs/USER-MANUAL.md` section 2 |

### 2.5 Own ship

| Capability | Status | Source |
|---|---|---|
| Six own-ship types on a manoeuvring model with rudder, engine telegraph, autopilot and hand steering, second steering pump | Yes | `src/core/shipmodel.ts`; `docs/USER-MANUAL.md` section 7 |
| Three types fitted to published turning figures (230 m KCS container ship, 350 m VLCC, 105 m training ship); three are estimates | Partly | `docs/STANDARD-GAP-ANALYSIS.md` Appendix A note; `tests/shipmodel.test.ts` |
| Roll, pitch, heave and wave yaw from the sea state; speed loss and sideways push in waves | Partly (sizes and coefficients are estimates) | `docs/STANDARD-GAP-ANALYSIS.md` 2.1.1, 2.1.2; `src/core/waves.ts` |
| Wind, current and tidal stream set the ship | Yes | `docs/STANDARD-GAP-ANALYSIS.md` 2.1.2 |
| Anchor (let go under 1 kn SOG, weigh), MOB mark | Yes | `docs/USER-MANUAL.md` section 7 |
| Whistle signals of rules 34 and 35, automatic fog signal (own ship only) | Yes | `docs/STANDARD-GAP-ANALYSIS.md` DNV 2.14 C1 p |
| Ship controls from a hardware unit: wheel, engine telegraph, course knob, AUTO / HAND, whistle held as long as pressed and read as a signal, pump 2, emergency stop (since 0.8.0) | Yes, tried with simulated inputs only; blast lengths are placeholders | `docs/USER-MANUAL.md` 7c; `docs/certification/19-WINDOWS-TEST-SHEET.md` Part H |
| Ship control window for a second screen | Yes | `docs/USER-MANUAL.md` section 7 |

### 2.6 Targets

| Capability | Status | Source |
|---|---|---|
| 28 catalogue vessel types plus buoy and beacon, each with size, typical beam, aspect-dependent echo and turning | Yes (figures are estimates) | `src/engine/targets.ts`; `docs/RADAR-PICTURE.md` "Echo sizes" |
| Aspect: beam-on to end-on ratio from the median of IEC 62388 Table D.1 | Yes | `docs/RADAR-PICTURE.md` |
| Programmed tracks of up to 20 waypoints for each of up to 100 targets | Yes | `docs/INSTRUCTOR-MANUAL.md` section 4; scenario `hundred-ships` |
| Ships hidden behind land, lost by the ARPA | Yes | `docs/RADAR-PICTURE.md` |
| Behaviour modes: keep course and speed, keep the rules, one gets it wrong, one keeps coming (careless or hunting) | Yes (all figures are placeholders; since 0.8.1 a ship keeping the rules does not turn onto land within 10 minutes of her new track, and slows to half speed when every turn would) | `src/engine/traffic-rules.ts`; `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Targets react to current, wind and waves (catalogue types; waves for ships of 50 m and more) | Partly: plain targets of older scenarios do not | `docs/STANDARD-GAP-ANALYSIS.md` 3.1.1 |

### 2.7 Environment

| Capability | Status | Source |
|---|---|---|
| Sea state 0 to 9 with spiky sea clutter, stronger to windward | Yes (texture figures are placeholders) | `src/engine/types.ts`; `docs/RADAR-PICTURE.md` |
| Rain squalls with intensity, attenuation of echoes beyond them, X band more than S band | Yes (loss figures are placeholders) | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Standard, sub- and super-refraction; ducting with second-trace echoes | Yes | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.8 |
| Interference from another radar | Yes | `src/engine/types.ts` `interference` |
| Wind, current, tidal stream, tide (diamonds and height), swell | Yes (real-area tide tables are invented) | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Visibility: told to the trainee, look-out reports vessels in sight | Partly (placeholder model) | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Four real areas with real coastline and land heights, radar shadow, Earth curvature | Yes (see section 5) | `docs/RADAR-PICTURE.md` |

### 2.8 Instructor facilities

| Capability | Status | Source |
|---|---|---|
| Separate instructor station; any number of displays; start, pause, run, reset, take back 2, 5 or 10 minutes | Yes (proved with separate browsers on one computer, not on separate PCs) | `docs/INSTRUCTOR-MANUAL.md` sections 1, 2; `docs/COMPLIANCE-MATRIX.md` part 3 |
| Change weather, visibility, tide, swell on one or all displays during an exercise | Yes | `docs/INSTRUCTOR-MANUAL.md` section 3; `src/ui/link.ts` `weather` command |
| Alter, add, remove targets; programmed tracks; random traffic with seed | Yes | `docs/INSTRUCTOR-MANUAL.md` section 4 |
| Inject 15 faults (section 4) | Yes | `src/ui/link.ts` `FAULT_IDS` |
| Linked exercises: each own ship seen by the others as a radar target with AIS | Yes (not tested across several computers) | `docs/COMPLIANCE-MATRIX.md` part 3 |
| Typed messages; instructor can speak as any vessel; no voice | Partly | `docs/COMPLIANCE-MATRIX.md` A-I/12 4.3 |
| Records, replay 0.25x to 60x with radar picture stills every 15 s, debrief, marking sheets, examinations | Yes (scoring placeholders) | `docs/STANDARD-GAP-ANALYSIS.md` 2.2.1.4; `docs/INSTRUCTOR-MANUAL.md` section 8 |
| "Show truth": the real target behind each track, swap count | Yes | `docs/INSTRUCTOR-MANUAL.md` section 5 |
| Security of the classroom link: the displays and the instructor station exchange messages through the classroom server | Partly. Since 0.9.0, once the station key is in use, only the instructor station can send commands and class settings, records and results go to the instructor station only, and no display can send as another or replace another's record. Not encrypted; trainees' PIN digests still go to every display; no trainee login through the server. Keep the classroom network private (hardware specification, section 6) | `docs/certification/07-LINK-PROTOCOL.md` 6.1.1 and 10; `CHANGELOG.md` 0.9.0 |
| Scenario editor and JSON scenario files | Yes | `docs/INSTRUCTOR-MANUAL.md` section 11 |

## 3. Limitations of real radar and ARPA reproduced on purpose

`PLAN.md` states the decision: everything the course handouts call a limitation is simulated, not
hidden.

| Limitation | How it appears | Source |
|---|---|---|
| Sea clutter | Strongest close in, further to windward, stronger with a longer pulse, spiky and new each scan. Weaker on S band | `docs/RADAR-PICTURE.md`; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.6 |
| Rain clutter and attenuation | Clutter falls with range; echoes beyond the rain are weakened, far more on X band | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.7 |
| Target masked by clutter | A target weaker than the clutter in its cell is never shown and gives the ARPA no plot, at any control setting | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.6.2 |
| Fading of small targets | Buoys and small craft fade for several scans together in sea state 2 or more | `docs/RADAR-PICTURE.md` |
| Shadow and blind sectors | Shadow sector astern; a weak target is lost in it, a strong one may still show | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 2.10.1.1 |
| Land shadow and radar horizon | High ground inland shows first; low coast shows late; ships behind land hidden | `docs/RADAR-PICTURE.md` |
| False echoes | Indirect, multiple, side-lobe, second-trace, interference, power line, mirror images in a quay or bridge, bridge repeated | `src/core/falseecho.ts`; scenarios `false-echoes`, `second-trace` |
| Range and bearing discrimination, minimum range | Echoes painted a beamwidth wide and half a pulse deep; minimum range 37 m (short pulse) | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 2.8.5, 3.2.4 |
| Gain too high or too low; tuning off | Noise fills the picture or weak echoes are lost | `docs/USER-MANUAL.md` section 5 |
| Rolling and yaw | Rolling tips the beam and fades echoes abeam; yaw smears a head-up picture | `docs/USER-MANUAL.md` section 7 |
| ARPA tracking delay | Preliminary data after about 1 minute, steady after about 3; lag after a target manoeuvres | `src/arpa/config.ts`; ARPA exercise 3 |
| Target swap | Possible when echoes are close; counted in "Show truth" | `docs/INSTRUCTOR-MANUAL.md` section 5; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 9.5.1 |
| Target loss | Lost after 6 missed scans in a row; a target seen on 5 of 10 scans is kept | `src/arpa/config.ts` `lostAfterMissedScans: 6` |
| ARPA merging of close echoes | Echoes closer than about 2° (X band) merge in the plot extractor; wider on S band in proportion to the beam | `src/arpa/plots.ts`; `src/arpa/config.ts` |
| Acquisition of false echoes | Multiple, side-lobe and indirect echoes of a strong close ship can be acquired; interference gives false plots unless rejection is on | `docs/USER-MANUAL.md` section 10 |
| Automatic acquisition of land | An echo 800 m or more across or deep is not acquired automatically; smaller rocks and clutter can be | `src/arpa/config.ts` `landEchoMinM` |
| Sensor measurement errors | IEC 62388 Annex E: bearing σ 0.118°, range σ 0.0058 NM, glint 30 m along a 200 m target, limit ±0.6°; antenna tilt and parallax from roll | `src/arpa/config.ts`; `docs/IEC-CHECK.md` |
| Wrong heading input | Heading, bearings, picture and true vectors wrong; relative data and CPA/TCPA right; no alarm | `docs/USER-MANUAL.md` section 6; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 9.5.3 |
| Wrong speed input | True vectors wrong; in sea-stabilised true motion fixed objects slide across the picture | `docs/USER-MANUAL.md` section 7a; `tests/truemotion.test.ts` |
| Ground stabilisation on a moving reference | Poor reference warning; vectors wrong if the reference moves | ARPA exercise 7 debrief, `src/train/arpa-exercises.ts` |
| AIS limits | Class B sends less and less often; data MISSING where not sent; AIS does not replace radar | `docs/IEC-CHECK.md`; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` ch. 5 |
| Interference rejection cost | 1 dB loss when on (placeholder) | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 2.6.5.1 |

## 4. Possible errors and failures that can be injected

Set by the instructor from the station (CLASSROOM, "Faults to send") or on the station's own radar
(MENU, FAULTS). The ids are `FAULT_IDS` in `src/ui/link.ts`; the effects are from
`docs/INSTRUCTOR-MANUAL.md` section 5. The trainees are not told.

| Fault id | Fault | Effect | Alarm |
|---|---|---|---|
| `gyroErr` | Gyro error (degrees) | Heading, bearings, picture and ARPA use the wrong heading | None |
| `logErr` | Log error (knots) | Speed and sea-stabilised vectors wrong | None |
| `hmErr` | Heading marker error (degrees) | Heading line painted off the ship's head | None |
| `vrmErr` | VRM error (per cent) | VRM reads wrong | None |
| `perf` | Radar performance (per cent of echo power) | Weak echoes lost; performance monitor shows it (50%: ranges about 84%; 10%: about 56%) | None |
| `logFail` | Speed log failed | SPEED LOG INPUT ABSENT | Warning |
| `gyroFail` | Gyro failed | Tracks lost; unstabilised head-up, relative motion, relative bearings only | Warning |
| `gnssFail` | EPFS (GNSS) failed | No position, no COG/SOG, own AIS sends no position | Warning |
| `sigVideo` | Radar video lost | No radar picture; tracks lost after six aerial turns; AIS kept | Warning, signal named |
| `sigSync` | Sync (trigger) lost | As video | Warning, signal named |
| `sigAzimuth` | Azimuth lost | As video | Warning, signal named |
| `sigHm` | Heading marker lost | As video, and no heading line | Warning, signal named |
| `picFreeze` | Picture frozen | Echoes stop updating; ARPA and AIS go on, so symbols leave the frozen echoes | Warning |
| `anchorDrag` | Own anchor dragging | Ship drags at 0.5 kn with the current; anchor watch alarm | Warning (anchor watch) |
| `aisRepeat` | AIS shore station repeating | Repeated reports counted and not used | None (by design) |

Errors come on gradually. The ship's real motion does not change. ARPA exercise 8 brings in a
4° gyro error at 1°/min after 5 minutes (`src/train/arpa-exercises.ts`).

## 5. Known deviations and simplifications of the simulator itself

### 5.1 Deviation from a performance standard

| Item | Statement | Source |
|---|---|---|
| A.823(19) 3.8.2, scenario 2, 1-minute relative speed | **Not met.** About 0.75 kn against the 0.6 kn limit (200 m target at 1 NM). The other 11 one-minute figures are met. The test holds this figure at 0.9 kn. The project's explanation: with the appendix 3 glint (30 m along the target) and one plot per scan, a one-minute fit cannot do better. All 3-minute figures are met. To be raised with the certifying body | `docs/COMPLIANCE-MATRIX.md` 3.8.2; `tests/imo-arpa.test.ts`; `PLAN.md` phase 9e |
| A.823(19) 3.8.4, 1-minute trend after a manoeuvre | Not tested separately. IEC 62388 TT scenario 3 (3 minutes) is met | `docs/COMPLIANCE-MATRIX.md` 3.8.4 |
| MSC.192(79) 5.3.1 S band small targets | Reproduced to within 0.6 to 0.8 NM of Table 2, not 0.1 NM | `docs/COMPLIANCE-MATRIX.md` 5.3.1 |
| IEC 62388 18.1.2 | A real radar must contain a target simulator. Noted only: this product is itself one | `docs/IEC-CHECK.md` |
| A.823(19) Appendix 1 | PAD is a simplified hexagon | `docs/STANDARD-GAP-ANALYSIS.md` |

The IEC 62388 TT scenario 1 95% figures, with all limits met, are tabulated in `docs/IEC-CHECK.md`
and are not repeated here.

### 5.2 Placeholders (no source figure; to be set or confirmed by an instructor)

| Placeholder | Value | Source |
|---|---|---|
| All marking tolerances, points and pass marks | Placeholder config | `PLAN.md`; `docs/SYLLABUS-MATRIX.md` gap 1 |
| Manual plotting rules (required CPA 1 NM, 80% minimum, manoeuvre at 12 min) | Figures of the Learnmarine trainer the academy supplied as a reference, not the academy's scheme | `src/train/plotting-exercises.ts` `PLOT_RULES` |
| Radar warm-up | 90 s | `src/engine/power.ts` |
| Land reflectivity | 10 | `src/engine/terrain.ts` `LAND_REFLECTIVITY`; `docs/RADAR-PICTURE.md` |
| Land echo size for automatic acquisition | 800 m | `src/arpa/config.ts` `landEchoMinM` |
| Lost after missed scans | 6 (one maker's figure) | `src/arpa/config.ts`; `docs/BOOK-CHECK-PUB1310.md` |
| Interference plots per scan | 120 | `src/arpa/config.ts` |
| Adaptive window (30 s, five times the noise, 0.02 NM) | The simulator's own design | `docs/IEC-CHECK.md` |
| Rain loss (X 1.5 dB, S 0.15 dB per NM of heavy rain); interference rejection 1 dB; side lobes 30 to 48 dB; racon 2 NM long; class A AIS range 30 NM | Within the textbook's ranges where it gives one | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` summary |
| Sea clutter to windward 30%; clutter texture and fading figures | Give the textbook's look, not measured | `docs/RADAR-PICTURE.md` |
| Beam of an untyped vessel (length / 7); AIS outline beam | Placeholder | `docs/RADAR-PICTURE.md` |
| Turn indicator threshold 2°/min | Placeholder | `docs/IEC-CHECK.md` |
| Behaviour of other ships, "keeps coming" figures | Placeholder | `src/engine/traffic-rules.ts` `KEEPS_COMING` |
| Visibility: vessel in sight when range ≤ visibility | Placeholder | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Association limits for AIS and radar | Placeholder | `docs/COMPLIANCE-MATRIX.md` 5.30 |
| Minimum range 37 m | Placeholder | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.2.4 |
| Setting-up exercise limits | `SETUP_LIMITS` | `docs/IEC-CHECK.md` |
| Navigation exercise limits (27 to 33) | `NAV_LIMITS` | `src/train/nav-exercises.ts` |
| Attention flag limits; tests of an assessor's decision | Proposals | `docs/INSTRUCTOR-MANUAL.md` section 13 |

### 5.3 Estimated coefficients

| Item | Source |
|---|---|
| Handling of three of the six own-ship types (product tanker, coaster, bulk carrier) | `docs/STANDARD-GAP-ANALYSIS.md` Appendix A note |
| Size of roll, pitch, heave and wave yaw; wave speed loss and drift coefficients (`src/core/waves.ts`); direction factors not checked against Kwon's paper | `docs/INSTRUCTOR-MANUAL.md` section 3 |
| Target ship figures and detection ranges of the 28 catalogue types | `docs/RADAR-PICTURE.md` |
| Echo shapes; strength of false echoes; automatic clutter settings | `docs/INSTRUCTOR-MANUAL.md` section 13 |
| Radar beamwidths and pulse lengths: one maker's published figures, taken as typical | `docs/USER-MANUAL.md` section 10 |

### 5.4 Not simulated

| Item | Source |
|---|---|
| ECDIS, chart display, outside view, voice radio, compass deviation table (out of scope by decision) | `docs/STANDARD-GAP-ANALYSIS.md` 1.1.13, 3.1.8; `docs/INSTRUCTOR-MANUAL.md` section 13 |
| Grounding: the ship never grounds | `docs/USER-MANUAL.md` section 10 |
| Charts: depths are ETOPO 2022 (about 450 m cells, no chart datum); sea marks as mapped in OpenStreetMap; none in the Gulf of Kutch | `docs/RADAR-PICTURE.md` |
| Land cover; land beyond an area's box; port structures; multipath lobing as such | `docs/RADAR-PICTURE.md` |
| Snow, hail, fog and dust as radar effects | `docs/BOOK-CHECK-PUB1310.md` |
| Antenna height as a variable (fixed 18 m); its effect on clutter extent | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 3.6.1.4 |
| Solid-state (pulse-compression) radar; ice targets | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 2.9; `docs/BOOK-CHECK-PUB1310.md` |
| Echo narrowing as gain is lowered | `docs/BOOK-CHECK-PUB1310.md` |
| Manual set and drift input; stabilised head-up; single-axis ground-lock log | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 6.9 |
| AIS: MMSI clash ("AIS swap"), other ships' GNSS errors | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` ch. 5 |
| Tidal height on the coastline the radar sees | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 8.2.4 |
| Wheel-over position tool | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` "Still to do" |
| Sound from target ships | `docs/STANDARD-GAP-ANALYSIS.md` DNV 2.14 C1 p |
| The four radar signal faults all look the same | `docs/INSTRUCTOR-MANUAL.md` section 13 |
| Ships keeping the rules act on the true situation and only towards own ship | `docs/INSTRUCTOR-MANUAL.md` section 13 |
| Random traffic is placed without regard to land | `docs/INSTRUCTOR-MANUAL.md` section 13 |
| A real hardware panel has not been plugged in | `docs/INSTRUCTOR-MANUAL.md` section 13 |

## 6. Validation state

- Automated tests hold the simulator to the IMO and IEC tracking scenarios and to textbook
  answers (`tests/`). They are evidence, not a test programme in DNV's sense
  (`docs/STANDARD-GAP-ANALYSIS.md`, documents DNV asks for).
- No radar instructor has reviewed the behaviour. The simulator has not been tried on separate PCs
  (`docs/INSTRUCTOR-MANUAL.md` section 13).

## 7. Inconsistencies found between documents and code (to correct before issue)

| Document | Says | Code or newer document says |
|---|---|---|
| `docs/COMPLIANCE-MATRIX.md` A.823 3.3.3; `docs/IEC-CHECK.md` (TT scenarios 2 to 5) | Target lost after 8 missed scans | `src/arpa/config.ts` `lostAfterMissedScans: 6`; `tests/book3-ch4.test.ts` expects 6 |
| `docs/COMPLIANCE-MATRIX.md` MSC.192 5.4-5.5 | ARPA merges echoes closer than 3.3° on S band; the picture does not merge close echoes | `src/arpa/plots.ts`: 2° × 1.8 / 1.23 ≈ 2.9° on S band. Echoes are painted a beamwidth wide (`docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 2.8.5) |
| `docs/COMPLIANCE-MATRIX.md` MSC.192 5.3.2 | No automatic anti-clutter | Automatic sea and rain in `src/engine/signal.ts`, `src/ui/main.ts` |
| `docs/COMPLIANCE-MATRIX.md` MSC.192 5.9 | "No: measurements are from the antenna position" | Common reference point and outline built (`docs/IEC-CHECK.md`; `src/ui/app.ts` `antennaOffsetM`) |
| `docs/COMPLIANCE-MATRIX.md` MSC.192 5.15, 5.16 | EBL readout true only; PI lines not truncated | EBL BRG TRUE/REL and PI truncation built (`docs/USER-MANUAL.md` section 4; `src/ui/app.ts`) |
| `docs/COMPLIANCE-MATRIX.md` MC 1.07 3-3, MC 1.08 Practical 4, section 6 item 2 | No routes on the radar; no search-pattern exercise | Routes and search patterns built 18 Nov 2026; exercise 27 (route) and 29 (search pattern) |
| `docs/STANDARD-GAP-ANALYSIS.md` 3.1.4 | "The ARPA tracks 20 targets" | 40 (`src/arpa/config.ts`) |
| `docs/STANDARD-GAP-ANALYSIS.md` 1.1.14 and "What to aim for" | No echo sounder; echo sounder not to be built | Echo sounder reading in the four real areas (`docs/USER-MANUAL.md` section 7) |
| `docs/INSTRUCTOR-MANUAL.md` section 13 | "The sea does not slow the ship or set her" | Section 3 of the same manual and `src/core/waves.ts`: waves slow ships and push them sideways |
| `docs/SYLLABUS-MATRIX.md` | Covers exercises 1 to 26 only; ROC exercises give no score; sound signals not simulated; aspect not asked | Exercises 27 to 33 exist; ROC exercises give points (`docs/INSTRUCTOR-MANUAL.md` 9c); sound panel exists; ROC plotting asks aspect (`docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` 7.2) |
| `docs/USER-MANUAL.md` section 8, ARPA EX | Lists exercises up to 31 | Exercises 32 and 33 also exist (`src/train/nav-exercises.ts`) |
