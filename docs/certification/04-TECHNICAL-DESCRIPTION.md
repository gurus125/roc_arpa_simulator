# Technical description of the software and its models

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.8.2.5: description of the application software, set-up and configuration tools, and the mathematical and hydrodynamic models |
| Scope | Radar and ARPA (with the AIS targets the ARPA shows). Class S (NAV) |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held. This document describes what the software does. It is
not evidence that any requirement is met.

This is a description, not a program listing. Each section names the source files, so that a
reviewer can check what is said. Figures are given only where the code or a project document states
them. Where the code calls a figure a **placeholder** or an **estimate**, this document says so. The
hardware and the module list are in `02-EQUIPMENT-LIST.md`; the station link is in
`07-LINK-PROTOCOL.md`; the alarm list is in `03-ALARMS-AND-MESSAGES.md`.

The description is of the source as it stood on 30 Nov 2026. Work added after the 0.6.0 build is
marked where it touches this document.

## 1. Purpose and principles

The simulator trains officers in radar observation and plotting (ROC) and in the use of ARPA. It
gives each trainee a generic radar and ARPA console with an own ship, target ships, coast, weather and
faults, and an instructor station that sets, watches and marks exercises.

Principles stated in `PLAN.md` and `CLAUDE.md`:

- One language, TypeScript. The same code runs in the browser and in the tests.
- All navigation maths lives in `src/core`. The ARPA, the radar engine, the exercises and the screen
  call it; they do not work out CPA, vectors or bearings again.
- Units in the core: nautical miles, knots, hours; degrees true, clockwise from north; a local flat
  east/north frame with own ship's position in it.
- New maths is tested against values worked out independently (by hand, in Python, from a textbook's
  worked example or by brute-force search), not against the function under test. The suite had 983
  tests passing on 30 Nov 2026 (`npm test`).
- Scoring tolerances and pass marks are placeholders until the institute gives its own.
- The limitations of real radar and ARPA (clutter, false echoes, shadow sectors, track build-up,
  fading, loss, swap, processing delay, sensor errors) are simulated, not hidden.

## 2. Architecture

### 2.1 Programs

| Program | Runs on | Made from |
|---|---|---|
| The page, `dist/radar-simulator.html` | Every trainee display and the instructor station, in Edge or Chrome | `src/` bundled by `scripts/build.mjs` (esbuild, target ES2020) into one HTML file with `src/ui/index.template.html` |
| The classroom server, `server/server.mjs` | The server PC, under Node.js 18+ | Plain JavaScript modules, no dependencies outside Node.js |

Every station runs its own complete simulation in its own browser. The server does not simulate
anything. It serves the page, relays messages, and keeps records and accounts on disk.

### 2.2 Source folders

| Folder | Role |
|---|---|
| `src/core` | Navigation maths. Vectors (`vec.ts`), relative motion (`motion.ts`), CPA/TCPA (`cpa.ts`), trial manoeuvre (`trial.ts`), COLREG hints and Rule 19 checks (`colreg.ts`), current and leeway (`current.ts`), positions and fixes (`nav.ts`), straight-line track fitting (`track.ts`), manual plot analysis (`plot.ts`), answer checking (`assess.ts`), bow crossing range (`bcr.ts`), PPC and PAD (`pad.ts`), guard and exclusion zones (`zones.ts`), routes (`route.ts`), search patterns (`search.ts`), traffic separation schemes (`tss.ts`), sound signals (`signals.ts`), own-ship manoeuvring (`shipmodel.ts`), waves (`waves.ts`), seaway motions (`seaway.ts`), tides (`tide.ts`), false-echo geometry (`falseecho.ts`) |
| `src/engine` | The world and the radar. World state and time step (`world.ts`, `types.ts`), radar power states (`power.ts`), band, pulse and IMO detection table (`band.ts`), signal model (`signal.ts`), scan and painting (`scan.ts`, `echo.ts`), land and terrain (`terrain.ts`, `real-coasts.ts`, `real-terrain.ts`), depths (`depth.ts`, `real-depths.ts`), sea marks and transponders (`seamarks.ts`, `real-seamarks.ts`), clutter texture (`texture.ts`), visibility (`visibility.ts`), display geometry (`display.ts`), trails (`trails.ts`), target catalogue (`targets.ts`), random traffic (`traffic.ts`), other ships' behaviour (`traffic-rules.ts`), area tides (`area-tides.ts`), built-in scenarios (`scenarios.ts`) |
| `src/arpa` | The ARPA. Parameters (`config.ts`), plot extractor (`plots.ts`), tracker, alarms, trial and ground stabilisation (`tracker.ts`), alert priorities (`alerts.ts`), alert history (`alert-history.ts`) |
| `src/ais` | AIS targets (`index.ts`) |
| `src/roc` | The six ROC exercises (`exercises.ts`), their sessions (`session.ts`) and evaluation (`evaluate.ts`) |
| `src/train` | Exercises and marking: ARPA, radar, plotting, navigation and real-area exercises, exercise sessions and scoring settings (`session.ts`), records (`record.ts`), local store (`store.ts`), assessment and evidence (`assess.ts`, `roc-score.ts`), marking sheets (`marking.ts`), attention flags (`attention.ts`), look-out (`lookout.ts`), trainee accounts (`accounts.ts`), history (`history.ts`), institute profile and version stamp (`institute.ts`), scenario files (`scenario-io.ts`), linked own ships (`joint.ts`), debrief explanations (`explain.ts`), robot student and self-test (`robot*.ts`) |
| `src/ui` | The screen. Main loop (`main.ts`, `app.ts`), radar picture (`view.ts`), ARPA symbols (`arpa-view.ts`), panels (`console-ui.ts`, `arpa-ui.ts`, `alerts-view.ts`), ship control window (`ship-window.ts`), instructor station (`station-ui.ts`, `instructor-ui.ts`), exercise screens (`train-ui.ts`, `roc-ui.ts`, `work.ts`), control panel (`panel.ts`, `panel-map.ts`), ship control unit (`ship-panel.ts`, `ship-panel-map.ts`; since 0.8.0), game controllers (`gamepads.ts`), sounds (`alarm-sound.ts`, `whistle.ts`), link between stations (`link.ts`), server store client (`server-store.ts`), replay pictures (`picture-store.ts`), palettes (`palette.ts`) |
| `server/` | Classroom server (`server.mjs`), audit hash chain and record digests (`integrity.mjs`), licence check (`licence.mjs`) |

## 3. Data flow in one frame

The page runs one loop, driven by the browser's `requestAnimationFrame` (`frame` and `step` in
`src/ui/main.ts`; `advance` in `src/ui/app.ts`). On each frame:

1. **Time.** The wall-clock time since the last frame is taken, limited to 0.1 s. While the
   simulation runs it is multiplied by the time scale (1x, 2x, 5x or 10x; a linked exercise runs at
   1x). The simulated time is cut into steps of at most 0.5 s.
2. **World step**, for each sub-step (`stepWorld`, `src/engine/world.ts`): radar power state; own
   ship's rudder, engine and motion (section 5) or the simple exercise ship; seaway motions
   (section 6); own ship moved by her velocity through the water plus the current; gyro and log
   errors moved towards the values the instructor set at a limited rate (1° and 1 kn a minute by
   default); targets moved (section 8).
3. **Other ships' behaviour** (`stepTraffic`, `src/engine/traffic-rules.ts`), when the instructor has
   chosen it.
4. **Speed input and display frame**: the speed fed to sea stabilisation (log, manual speed, or
   nothing when the log has failed), and the true-motion origin.
5. **ARPA step** (`ArpaSystem.step`, `src/arpa/tracker.ts`): once per antenna revolution of
   simulated time (60 / rpm seconds; the default is 24 rpm, 2.5 s), the plot extractor makes the
   plots of that revolution and the tracker updates its tracks, then the alerts (section 11).
6. **AIS step** (`AisSystem.step`, `src/ais/index.ts`): vessels with AIS transmit when their
   reporting interval has run (section 12).
7. **Bookkeeping**: a full copy of the world every 60 s of simulated time (the last 40 kept) for
   "take back"; the exercise session's step (marking, section 13); the recorder's sample (section
   14); trails.
8. **Radar scan** (`scanWedge`, `src/engine/scan.ts`): the antenna turns through the angle swept since
   the last frame (rpm x 6 degrees a second of wall-clock time) and the echoes, clutter, noise and
   false echoes in that wedge are worked out (section 9). Each painted echo lives 3.2 s of wall-clock
   time; at most 14 000 are kept. Nothing is painted with the radar off, warming up, on standby, with
   a frozen picture or with a radar signal failed.
9. **Display**: the picture is drawn on a canvas (`drawPpi`, `src/ui/view.ts`) with range rings,
   EBL, VRM, trails, ARPA and AIS symbols (`src/ui/arpa-view.ts`). The data panels are refreshed
   about every 0.15 s.
10. **Recording**: a small copy of the picture is kept every 15 s of exercise time for the replay; a
    480-pixel copy is sent every 2 s while the instructor station is watching this display.

Once a second, outside the frame, each trainee display sends its status to the instructor station
(`heartbeat` in `src/ui/main.ts`; `07-LINK-PROTOCOL.md`).

The ARPA does **not** read the painted picture. It has its own plot extractor, which uses the same
signal model with a fixed receiver setting, so the operator's gain, clutter and range controls never
change what is tracked (section 11.1).

## 4. Navigation maths and CPA/TCPA

Files: `src/core/vec.ts`, `motion.ts`, `cpa.ts`, `trial.ts`, `colreg.ts`, `current.ts`, `nav.ts`,
`track.ts`, `bcr.ts`, `pad.ts`. All tested against independent values (tests in `tests/`, including
worked examples from Bole and Dineley's "Radar and ARPA Manual" and Pub. 1310; see
`docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` and `docs/BOOK-CHECK-PUB1310.md`).

**Vectors.** A velocity of course C and speed S is (S sin C, S cos C) in east/north. Bearings and
courses are normalised to 0-360°. Angle differences are taken in (-180°, 180°].

**Relative motion** (`motion.ts`): V_target,true = V_own + V_target,relative.

**CPA and TCPA** (`computeCpa`, `cpa.ts`), from the target's relative position r (NM) and relative
velocity v (kn):

    TCPA = -(r . v) / |v|^2          CPA = | r + v TCPA |

TCPA is in hours (also given in minutes). A negative TCPA means the closest approach is past
(`opening`). With no relative motion, CPA is the present range and TCPA is null. `cpaWorking` gives
the same figures by the plotting-sheet method (range x sine and cosine of the angle between the
relative track and the line of sight), for teaching.

**Trial manoeuvre** (`trialManoeuvre`, `trial.ts`). Own ship keeps her course and speed until the
trial delay has run, then takes the trial course and speed. The target keeps its true course and
speed. The closest range is found on each straight piece of the relative track (`minRangeOnSegment`)
and the smallest is reported. When a turn profile is given, own ship comes round as her own handling
allows: her heading and speed change in steps of 5 s, worked out from the ship model under its
autopilot (`ownTurnProfile`, `src/engine/world.ts`), and the relative track is followed piece by
piece. The ARPA and AIS always give the profile. Nothing in the live simulation changes.

**COLREG hints** (`classifyEncounter`, `colreg.ts`): overtaking when either vessel is more than 22.5°
abaft the other's beam (Rule 13); head-on when each is within 6° of the other's bow (Rule 14;
`HEAD_ON_TOLERANCE_DEG`, a teaching choice); otherwise crossing, give-way with the target to
starboard (Rule 15) and stand-on with it to port (Rule 17). It is a teaching hint for vessels in
sight of one another only. `rule19Check` marks an alteration to port for a vessel forward of the beam
(other than one being overtaken), or towards a vessel abeam or abaft the beam (Rule 19(d)).

**Current** (`current.ts`): ground velocity = water velocity + current. Set and drift from the two
velocities. Course to steer: the heading whose cross-track component cancels the current's, with
sin(allowance) = -(current across the track) / speed through the water; none when the current across
is stronger than the ship. A simple rectilinear stream is S_max sin(2 pi t / 12.42 h).

**Positions** (`nav.ts`): latitude and longitude from the local frame by plane sailing with the
mid-latitude (1 NM north = 1' of latitude; 1 NM east = 1' of longitude / cos(mid-latitude)). Fixes from
ranges and bearings of known objects; a fix from several position lines by Gauss-Newton least
squares, starting from the dead-reckoning position; set and drift from two fixes.

**Track fitting** (`fitLinearMotion`, `track.ts`): least-squares straight line through timed
positions, vel = sum((t - t_mean)(p - p_mean)) / sum((t - t_mean)^2). Used by the manual-plot
analysis and by the ARPA tracker.

**PPC and PAD** (`pad.ts`): potential points of collision, and a simplified predicted area of danger
drawn as a hexagon. Makers' shapes differ (`README.md`).

## 5. Own-ship manoeuvring model

File: `src/core/shipmodel.ts`; used by `stepWorld` in `src/engine/world.ts`. Tests:
`tests/shipmodel.test.ts`.

**Model.** Three degrees of freedom: surge, sway and yaw. Units at the interface: knots, degrees,
seconds, metres.

- Rudder moves to its order at a limited rate. Hard over to hard over (35° to 35°) takes 28 s with
  one steering-gear power unit and 18 s with two: figures given by the academy
  (`HARD_OVER_SECONDS`). The rudder limit is 35°.
- Engine moves from stop to full in `engineTimeS`.
- Yaw: first-order Nomoto model, T r' + r = K d, with K = K' U / L and T = T' L / U. The steady
  turning radius is L / (K' d) at any speed. Astern the rudder acts at 0.3 and reversed.
- Surge: thrust against a resistance that grows with the square of speed, so a stopped engine gives a
  long run-on. Turning adds resistance, factor 1 + turnLoss (r L / U)^2 (speed loss in a turn). The
  wave speed loss (section 6) is added as resistance so that the steady speed is (1 - loss) of the
  calm-water speed.
- Sway: the ship slides outwards in a turn, v = -driftFactor r L, plus leeway from the beam
  component of the relative wind, plus the waves' sideways push.
- Wind: leeway in proportion to the beam wind; a small speed effect of a head wind.
- Autopilot: a PD controller on the heading error and rate of turn, rudder limited to 20°.
- Engine telegraph steps are fractions of full sea speed, from -0.45 (full astern) to 1 (sea full).
  These fractions are **placeholders** (`TELEGRAPH`).

**Ship types and the source of their coefficients** (`SHIP_TYPES`, `PUBLISHED`):

| Type | Turning coefficients | Other figures |
|---|---|---|
| Container ship, 230 m (KCS hull) | **Fitted** to free-running model tests of the KCS benchmark hull (Yasukawa and others 2021, as tabulated by Kim, Tezdogan and Incecik, Ocean Engineering 2021): advance 3.04, transfer 1.36, tactical diameter 3.16 ship lengths at 14.5 kn. Model tests, not sea trials | Stopping distance set inside the range IMO MSC/Circ.644 gives as typical for a cargo ship. Block coefficient published (0.651). Wind and sea response: estimates |
| VLCC, loaded, 350 m | **Fitted** to the sample VLCC of the ABS Guide for Vessel Maneuverability (2017), Appendix 1: turning circle, initial turning and track reach. A worked example, not sea trials | Wind and sea response: estimates |
| Training ship, 105 m | **Fitted** to the full-scale sea trial of MV Yukun, 2012 (Mei, Sun and Shi, Sensors 20 (2020) 3963): advance 3.21, tactical diameter 2.98 ship lengths; rudder rate 2.8°/s | Full speed, stopping, speed loss, wind and sea response: estimates |
| Product tanker, 180 m | **Estimate**, chosen to pass the IMO manoeuvrability criteria (MSC.137(76)) | Stopping distance inside the MSC/Circ.644 range for a products tanker |
| Coaster, 90 m | **Estimate**, as above | Stopping distance inside the MSC/Circ.644 range for a 100 m cargo ship |
| Bulk carrier, loaded, 225 m | **Estimate**, as above | All figures estimates |

Beam, draught and block coefficient (except the KCS) are **placeholders**. No type has a
manoeuvring booklet, wheelhouse poster or pilot card (`docs/STANDARD-GAP-ANALYSIS.md`). Models from a
real ship's manoeuvring booklet are waiting for the booklet (`PLAN.md`, phase 9e). The ship never
grounds (`docs/RADAR-PICTURE.md`).

**Simple exercise ship.** In exercises written with fixed rates (for example the plotting exercises)
own ship has no manoeuvring model. She turns at 2°/s and changes speed at 0.1 kn/s, and she does
not roll or pitch (`createWorld`, `stepSeaway`, `src/engine/world.ts`).

## 6. Seaway and waves

**Waves on the ship's way** (`src/core/waves.ts`):

- The sea is turned into a Beaufort number through the WMO "probable wave height" table
  (`BEAUFORT_WAVE_M`). A wind sea and a swell are combined by adding the squares of their heights.
- Speed loss in per cent = Cmu x CF, with CF = 0.7 BN + BN^6.5 / (22 V^(2/3)) (Townsin and Kwon 1982 as
  extended by Kwon 2008; V the displacement volume in m^3). Kwon's speed correction is left out and the
  one form is used for every ship: **placeholders**. The direction factor Cmu is 1 in a head sea and
  reduced on the bow, beam and quarter as the method is commonly quoted; **not checked against Kwon's
  paper, placeholder**.
- The loss is capped at 60% (**placeholder**). A sea margin of 5% of speed is used up first
  (**placeholder**, one margin for every ship). Vessels under 50 m are not slowed.
- A beam sea pushes a ship sideways at 0.03 kn per m^2 of wave height for a 120 m ship, scaled by
  120 / length within limits, at most 1 kn: **placeholders**.
- Target ships of the catalogue get the same speed loss (displacement 0.006 L^3, a **placeholder**)
  and the same sideways push.

**Own ship's motions** (`src/core/seaway.ts`, `stepSeaway` in `src/engine/world.ts`):

- Wave height from the sea state: the middle of each WMO code 3700 band. Wave period about 5 sqrt(H)
  (Pierson-Moskowitz). Deep-water wave speed c = g T / (2 pi). Period of encounter
  T_e = T / |1 + U cos(mu) / c|, mu the angle between the bow and the direction the sea comes from.
- Roll, pitch, yaw and heave amplitudes are fixed amounts per metre of wave height for a 120 m ship
  (roll 3°/m, pitch 1°/m, yaw 0.6°/m, heave 0.4 m/m), scaled by 120 / length within limits, and
  shaped by the sea's direction (roll with |sin mu|, pitch with |cos mu|, yaw with |sin 2 mu|), with
  caps. Own roll period 8 s + 1 s per 25 m. **All response figures are placeholders**; the wave
  physics above is standard.
- The yaw is put on the heading itself, so the gyro, the picture and the autopilot all feel it.
- The radar beam is tipped by roll abeam and pitch ahead and astern. Echoes weaken through a Gaussian
  vertical beam pattern (`verticalPatternFactor`). The ARPA's bearing error from the tilting antenna
  is in section 10.

## 7. Tides and tidal streams

Files: `src/core/tide.ts`, `src/engine/area-tides.ts`, `currentVelocity` and `tideHeightNow` in
`src/engine/world.ts`. Tests: `tests/b49-*.test.ts`.

- **Tidal diamonds.** Each diamond gives, for each hour from HW-6 to HW+6 at the reference port, the
  direction the stream runs towards and its rate at springs and at neaps. Between springs and neaps
  the rate is in proportion; between hours and between diamonds the stream is interpolated by its
  east and north parts. Between diamonds the weights are the inverse square of the distance (the
  code notes that a navigator would take the nearest diamond).
- **Height of tide** by the rule of twelfths (1, 2, 3, 3, 2, 1 twelfths of the range), on a cycle of
  12.42 h, between mean high and low water springs and neaps. It is added to the approximate depths
  for the echo sounder.
- **Water movement** at a point = steady current + simple tidal stream + diamond streams.
- **Source of figures.** The streams and heights of the four real areas are **INVENTED for training**,
  not taken from any chart or tide table (`AREA_TIDE_NOTE`). The academy can replace them in a
  scenario (`env.tide`).

## 8. Target ships

Files: `src/engine/targets.ts`, `world.ts`, `traffic.ts`, `traffic-rules.ts`, `src/core/route.ts`.

- **Catalogue** (`TARGET_TYPES`): 28 vessel types plus buoy and beacon (`README.md`). Each has length,
  height of its reflecting structure, first detection range on X band in clear conditions, service
  speed, turn rate, rate of speed change and leeway. **All figures are placeholders**: typical values
  for the type. Typical beams (`TYPICAL_BEAM_M`) are typical for the class.
- **Motion.** A catalogue target steers a course through the water, turns and changes speed at its
  type's rates, is set by the current and tidal stream at its position, slowed by waves and blown by
  the wind (`stepWorld`). A target of no type moves straight at its course and speed. A target at
  anchor does not move.
- **Scripts and tracks.** A scenario can give timed course and speed changes. The instructor can
  programme a track of up to 20 waypoints for any target (`README.md`); 100 targets have run
  together (scenario "Traffic: 100 ships on programmed tracks").
- **Random traffic** (`traffic.ts`): a seeded generator (mulberry32) places a number of catalogue
  vessels round own ship; a chosen number are aimed to pass close. The same seed gives the same
  ships on every display.
- **Behaviour towards own ship** (`traffic-rules.ts`), the instructor's choice: "hold" (default; the
  exercises are written and marked for it); "rules" (give-way ships alter to starboard, stand-on
  ships keep on and act only under Rule 17(a)(ii); in restricted visibility Rule 19(d)); "wrong" (the
  first to act turns to port); "careless" and "hunting" (one ship keeps coming back after own ship has
  acted). The ships act on the true situation, as if their look-out were perfect, and only towards
  own ship. **Every figure is a placeholder.**
- **Linked own ships** (`src/train/joint.ts`): in a linked exercise each display's own ship appears on
  the others as a target with AIS, run on at its reported course and speed between reports, and
  dropped after 10 s without a report.

## 9. Radar picture formation

Files: `src/engine/scan.ts`, `echo.ts`, `signal.ts`, `band.ts`, `terrain.ts`, `texture.ts`,
`visibility.ts`, `power.ts`, `src/core/falseecho.ts`. Full description of land, depths, sea marks and
texture: `docs/RADAR-PICTURE.md`. The code calls the signal model "a teaching model, not a physical
radar simulation" (`signal.ts`).

**Power states** (`power.ts`): off, warm-up (90 s), standby, transmit (`README.md`).

**Band and pulse** (`band.ts`):

- X band 9410 MHz, horizontal beamwidth 1.23°; S band 3050 MHz, 1.8°. Pulse 0.07 us at 3000 Hz,
  0.3 us at 1500 Hz, 1.2 us at 600 Hz, chosen by range scale unless set by hand. These are from one
  maker's published brochure, named in `band.ts`, taken as typical; they are not IMO figures. The
  file header calls the band and pulse data **placeholders** for the academy to replace with its own
  set's.
- Minimum ranges by pulse: **placeholders**, never less than half the pulse length.
- PRF can be chosen by hand within the duty cycle of the long pulse.

**Echo strength** (`signal.ts`). The simulator's echo "strength" is the square root of received
power, so it falls with the square of range (power with the fourth power):

    strength = rcs x (10 / R)^2

`rcs` is the strength at 10 NM. Every power ratio (cross-section, pulse energy, performance,
vertical beam pattern) is applied as its square root. The effective signal multiplies this by the
receiver sensitivity (gain x tuning), the sea control (STC) attenuation exp(-4 (stc/100) exp(-R/2.5)),
the rain control factor, the rain on the path, the S-band factor, the shadow-sector factor, the
seaway factor, the pulse energy, the radar's performance and the interference-rejection loss (1 dB,
**placeholder**). It is zero inside the minimum range and beyond the radar horizon.

**Radar horizon**: 2.21 (sqrt(h) + sqrt(H)) NM, heights in metres (Bole and Dineley 3.8.1), times 0.8
in sub-refraction and 1.4 in super-refraction (typical figures from the book). Ducting doubles it: a
**placeholder** factor.

**Detection** (`detectionProbability`): the chance of painting an echo on one scan is the logistic
1 / (1 + exp(-(e - 0.35) / 0.08)), e the effective signal. Weak echoes come and go.

**Calibration.** Echo strengths are calibrated to IMO MSC.192(79) Table 2 (minimum detection ranges,
antenna 15 m, 8 scans in 10), entered as printed (`IMO_TABLE2`). `rcsForDetectionRange` gives the
strength first seen on 8 scans in 10 at a range, with gain at its middle and the receiver tuned. The
S-band factors come from the ratios of Table 2.

**Echo shape** (`echo.ts`): width = beamwidth + the angle the target spans; depth = half the pulse
length (150 m per us) + the target's depth along the line of sight. From this come range and bearing
discrimination, the sideways stretch with range, and aspect. Beam-on returns more than end-on: the
factor runs 0.39 to 1.35, from the median ratio 12 (11 dB) of the measured ships of IEC 62388 Table
D.1. The shape of the curve between is a simplification; a target of no type has a beam of a seventh
of its length (**placeholder**).

**Land** (`terrain.ts`; `docs/RADAR-PICTURE.md`). In the four real areas (Mumbai, Mormugao, Kochi,
Gulf of Kutch) the land is worked out ray by ray every 0.25°: Earth's curve with an effective radius of
4/3 (changed for sub-refraction, super-refraction and ducting), radar shadow behind higher land, and
a return in proportion to the face each piece shows (constant-gamma model), calibrated to IEC 62388
Tables 2 and D.7. `LAND_REFLECTIVITY` = 10 is a **placeholder** to be set by an instructor who knows
these coasts. Ships behind land are hidden from the picture and the ARPA. Drawn coastlines of the
invented scenarios paint from points along the shore at the coast's height. Data sources and credits:
`02-EQUIPMENT-LIST.md` section 5.

**Visibility** (`visibility.ts`). The simulator has no outside view. A vessel is "in sight" when her
range is not more than the visibility set: a **placeholder** model. A look-out reports vessels as they
come into sight (`src/train/lookout.ts`).

## 10. Clutter, false echoes and radar sensor errors

**Sea clutter** (`signal.ts`): level = (sea state / 9) x 4 x exp(-R / (1.2 (1 + 0.3 w))), w the cosine of
the angle to the direction the sea comes from, so it reaches 30% further to windward
(`CLUTTER_WINDWARD`, **placeholder**: the book gives the shape, not a figure). It grows with pulse
length and is less on S band (power inversely with wavelength). It then passes through the receiver
and the STC. The chance of a speckle is (level - 0.8 x 0.35) / 0.35, limited to 0-1. No sea clutter on
land or in land's shadow.

**Rain clutter**: strength 3 sqrt(intensity) x (2 NM / R), about a tenth of the power on S band, with
pulse, receiver, STC, rain on the path and FTC (`RAIN_CLUTTER_REF_NM`, a **placeholder** scale). Loss
through rain on the path: X band 1.5 dB and S band 0.15 dB per NM at full intensity (16 mm/h),
**placeholders** within the book's law. A target weaker than the clutter in its own cell is not shown
(`maskedByClutter`).

**Texture** (`texture.ts`): spiky sea clutter in patches that change each scan, ragged rain with a
heavier core, and small echoes that fade for two or three scans together in a sea of state 2 or
more. The calibrated averages are kept. **All texture figures are placeholders.**

**Automatic clutter controls**: the mapping from sea state and rain to the control setting is a
**placeholder**, not a maker's (`autoSeaStc`, `autoRainFtc`).

**False and other echoes** (`scan.ts`, `src/core/falseecho.ts`):

- Second-trace echoes beyond the unambiguous range, in abnormal propagation; they move when the PRF
  changes.
- Multiple echoes of a strong, close, large target at 2x and 3x the range.
- Side-lobe echoes at the target's range either side, through side lobes 30 dB down next to the beam
  to 48 dB at 50°, 50 dB beyond: **placeholders** within the book's 30-50 dB.
- Indirect echoes by way of own ship's funnel or mast, in the shadow sector (strength and limits
  **placeholders**).
- Mirror images in a reflecting face (geometry: equal angles of incidence and reflection), bridges
  painted as a line and repeated close in, and the single echo of an overhead power cable on a steady
  bearing (strengths **placeholders**).
- Racons (Morse code, on 20 s of every 40 s, 2 NM long, a **placeholder** within 1.5-3 NM), SART
  (12 dots, arcs and circles close in through the side lobes), ramarks. Racon and SART answer X band
  only.
- Interference from another radar, removed by interference rejection; receiver noise with too much
  gain.

**Radar sensor errors** (`src/arpa/config.ts`, `src/arpa/plots.ts`). Each ARPA plot gets measurement
errors from IEC 62388:2013 Annex E:

- Bearing noise: beam shape (s 0.05°), antenna backlash (±0.05°), quantization (±0.1°), bearing
  encoder (s 0.03°) and gyro compass (s 0.08°), taken together as one normal distribution with
  s = 0.118°.
- Range noise: quantization ±0.01 NM and pulse shape (s 0.66 m), together s = 0.0058 NM.
- Glint: the echo's centre wanders along a moving target, s = 0.016 NM for a 200 m target (A.823(19)
  appendix 3: 30 m), in proportion to length.
- Antenna tilt in roll and pitch: bearing error about (p^2 - r^2) / 4 x sin 2b (Annex E.2.2: 0.44° at
  10° roll).
- Parallax of the aerial as the ship rolls (Bole, Wall and Norris 9.4).
- The noise, tilt and parallax together are limited to ±0.6° (Annex E.5). A gyro error set by the
  instructor comes on top.

**Instructor faults** (`FAULT_IDS` in `src/ui/link.ts`): gyro error, log error, heading marker error,
VRM error, reduced performance, log failure, gyro failure, GNSS failure, loss of the radar's video,
sync, azimuth or heading-marker signal, frozen picture, anchor drag, AIS repeated by a shore station.

## 11. The ARPA tracker

Files: `src/arpa/tracker.ts`, `plots.ts`, `config.ts`. Tests include the IEC 62388 TT scenarios 1 to 5
(`tests/iec.test.ts`, `tests/iec-tt.test.ts`) and the A.823(19) accuracy scenarios. The config file
says that every value in `ARPA_PLACEHOLDERS` is a **placeholder**, none of them a pass mark or a figure
from a performance standard, except where its own comment cites a source (the Annex E noise figures
above).

### 11.1 Plot extraction (`extractPlots`)

Once per antenna revolution the extractor lists what the radar would show with a **fixed** receiver
setting (6 NM scale, gain 50, tuned, no STC, no FTC): target echoes, land cells (0.2 NM), sea clutter
samples out to 5 NM (600 per revolution), false echoes (multiple, side-lobe, indirect) and, with
interference rejection off, 120 interference marks per revolution (a **placeholder**). The whole
revolution is treated as one instant. Echoes closer than 0.05 NM in range and 2° in bearing merge into
one plot. Plots beyond 24 NM are not processed. Each plot then gets the errors of section 10. Land
echoes 800 m or more across in range or bearing are marked as land-sized (Pub. 1310, chapter 5;
**placeholder**). With a radar signal failed there are no plots.

Each plot carries, for the instructor only, the identity of the real targets that made it.

### 11.2 Tracking

- **Frame.** The tracker keeps own ship's position dead-reckoned on gyro and log (its "sea frame").
  Sensor errors therefore reach the vectors, as on a real ARPA.
- **Association.** Each track takes the nearest free plot inside its gate round the predicted
  position. Gate = 0.2 NM + range x sin(3 x bearing noise) + 0.05 NM for each missed scan. A merged
  plot can feed as many tracks as targets made it.
- **Estimate.** A least-squares straight line (`fitLinearMotion`) through the plots of the last 180 s
  (`windowSec`) gives position and velocity in the sea frame. Relative velocity = fitted velocity -
  own velocity in the sea frame. CPA and TCPA from `computeCpa`.
- **Adaptive window** (this simulator's design, not a figure from a standard). The plots of the last
  30 s are compared with the line fitted to the older ones. If their mean distance from it is more
  than 5 times its expected noise (and at least 0.02 NM), the target has manoeuvred and the older
  plots are dropped. The expected noise is the least-squares prediction error,
  s sqrt(1/n_new + 1/n_old + (t_new - t_old)^2 / Sxx).
- **Acquisition.** Manual: search 0.3 NM round the marker for 4 scans; no echo cancels it.
  Automatic: free plots inside a guard zone and outside every exclusion area become candidates
  (gate 0.15 NM, at most 150, forgotten after 1 miss) and are acquired after 3 hits. Land-sized
  echoes are not acquired automatically.
- **States.** Acquiring until 60 s and two plots; then PRELIMINARY with a vector and CPA/TCPA; steady
  from 180 s.
- **Fading and lost.** A track with fewer than 60% hits over the last 10 scans shows as fading. After
  6 scans in a row without a plot it is LOST (warning).
- **Swap.** Because association is by nearest plot, a track can jump to another echo. The simulator
  records it for the instructor ("TARGET SWAP") by comparing the identities carried by the plots. The
  trainee is not told.
- **Capacity.** 40 tracked targets (MSC.192(79) Table 1, largest class). A caution at a nominal 95%.
- **Target manoeuvre alarm.** The settled relative velocity changes by more than 1.5 kn (and at least
  5 times its expected noise) for 10 s.
- **Stabilisation.** Sea, or ground. Ground uses log over the ground, GNSS, or a tracked fixed
  reference target whose apparent motion is removed (A.823(19) 3.11.3). A poor reference not restored
  within 60 s cancels ground stabilisation.
- **Dangerous target.** A track not acquiring, with 0 <= TCPA <= the TCPA limit and CPA < the CPA limit,
  raises the CPA/TCPA alarm. Defaults: CPA 1.0 NM, TCPA 12 min, relative vectors 6 min
  (`defaultArpaSettings`).
- **Other functions**: trial manoeuvre with delay, the one-minute reminder and TIME FOR ACTION; trial
  alarm; anchor watch (0.1 NM default, this simulator's choice); past positions every 30 s; PPC/PAD;
  safe-limit vector suppression; self-test; standby clears everything.

## 12. AIS

File: `src/ais/index.ts`. Tests: `tests/ais-iec.test.ts`.

- Vessels with AIS transmit their position, course and speed over the ground and heading at the
  Class A intervals of IEC 62388 Table 27 (3 min at anchor, 10 s to 14 kn, 6 s to 23 kn, 2 s above;
  shorter when turning), and Class B at its own rates. A target is lost after the Table 27 times.
- The reported position is run on at the reported course and speed to the present.
- Reception range: 30 NM Class A (a **placeholder** within the book's 20-40 NM), 10 NM Class B. Land
  does not stop AIS.
- Capacity: 40 activated, 240 in all. Sleeping-target filter by range, CPA, TCPA, speed and class.
  Association with a radar track within set limits (**placeholders**). Reports repeated by a shore
  station, used only while the vessel is not heard directly.
- Static and voyage data on request; Class B sends no voyage data (shown MISSING). IMO numbers are
  made up.

## 13. Alerts

Files: `src/arpa/alerts.ts`, `src/arpa/alert-history.ts`, `src/ui/alarm-sound.ts`,
`src/ui/alerts-view.ts`. Full list: `03-ALARMS-AND-MESSAGES.md`.

- Priorities after IMO MSC.302(87): alarm, warning, caution. Which radar alert has which priority
  follows IEC 62388:2013 (CPA/TCPA: alarm; new target in a zone, lost target, capacity exceeded,
  sensor failure: warnings; capacity nearly reached: caution). Alerts added by this simulator are
  warnings.
- Shown and sounded as IEC 62288:2014 Table 2: alarm red, flashing, three short signals repeated;
  warning orange, flashing, two short signals; caution yellow, silent. Acknowledged one at a time.
  Sound can be silenced for 30 s. An unacknowledged warning is repeated after 5 minutes.
- The alert history lists each alert raised, acknowledged and cleared, newest first, for the
  exercise; the last 200 lines are kept (`ALERT_HISTORY_MAX`, a **placeholder**).

## 14. Exercises, marking, records and replay

**Exercises.** 33 marked exercises, numbered 1 to 33: eleven in the ARPA list (1 to 9, 31, 32),
twelve radar and navigation exercises (10, 11, 22 to 30, 33; 23 to 26 in the real areas) and ten
manual plotting exercises (12 to 21), counted from `ARPA_EXERCISES`, `RADAR_EXERCISES` and
`PLOTTING_EXERCISES` (`src/train/arpa-exercises.ts`, `radar-exercises.ts`, `port-exercises.ts`,
`nav-exercises.ts`, `plotting-exercises.ts`). Six ROC exercises with the ARPA off (`src/roc/`).
Examinations are made of several exercises.

**Marking** (`src/train/session.ts`, `src/roc/evaluate.ts`, `src/train/roc-score.ts`). Each exercise
has items: questions (an answer checked against the truth within a tolerance), actions (for example
an alteration large enough), safety items (every vessel passed at a set distance) and outcomes. The
tolerances, points, "substantial alteration" (30° or speed to 50%) and pass mark are
**placeholders** (`PLACEHOLDER_SCORING`, `ROC_PLACEHOLDERS`). The pass mark is null by default: scores
are shown without pass or fail. The institute sets its own in the profile or the station. The
criteria in force are kept in each record. A self-test (`src/train/robot.ts`, `npm run selftest`)
checks that the exercises run and are marked as intended; it does not check that the answer key is
good seamanship.

**Records** (`src/train/record.ts`). While an exercise runs the record keeps: a frame every 10 s of
exercise time (own ship's position, heading, speed and orders; every target's position, course and
speed; the number of tracks; unacknowledged alarms), the ARPA's event log, instructor notes, attention
flags as bookmarks, who was at the controls, the answers and result, the version label, and the
criteria. A small radar picture every 15 s, at most 720, is kept in the browser's IndexedDB
(`src/ui/picture-store.ts`).

**Replay** at 0.25x to 60x (`REPLAY_SPEEDS`), with the trainee's picture. Debrief questions, a guided
debrief, CSV export and printable reports with the institute's letterhead and the version.
**Take back**: from a world copy kept every 60 s (the last 40), not in ROC exercises.

## 15. Classroom server

File: `server/server.mjs`, with `integrity.mjs` and `licence.mjs`. Tests: `tests/server.test.mjs`.

- **Serving.** It serves the page at `/` and `/instructor`, putting the institute profile
  (`data/institute.json`) into it, and relays station messages (`07-LINK-PROTOCOL.md`).
- **Store.** The station's records and class settings as JSON files in the data folder (`history.json`,
  `records/`, `state.json`). Files are written beside the target and renamed over it, so a power cut
  cannot leave half a file.
- **Accounts.** A station key, made at first start (16 characters), or instructors' own accounts:
  passwords kept as salted scrypt hashes (N 16384, r 8, p 1). Roles administrator and instructor. After
  5 wrong passwords a name is locked from that address for 15 minutes; a login lasts 12 hours and is
  held in memory (a restart logs everyone out). These are **placeholders** for the institute to set
  (`ACCOUNT_RULES`). Trainee PINs are separate: SHA-256 digests kept by the instructor station
  (`src/train/accounts.ts`), classroom protection only.
- **Audit log** (`data/audit.log`, `integrity.mjs`). One JSON line per action: time, who, action,
  detail, address. Each line carries the SHA-256 of the line before ("prev") and its own ("h"), over
  its other fields. Every record saved is logged with the SHA-256 of its list entry and of its replay
  file. `npm run verify` and the station's "Check the records" check the chain and every record and
  show the head of the chain. The file says plainly that someone who can write to the data folder can
  rewrite the whole chain; the head must be written down outside the computer at intervals.
- **Backups.** One a day (checked hourly), the last 14 kept; manual, before-restore and before-import
  backups, the last 10 kept. A restore checks the store first, logs the result, and seals every record
  again. Export of everything to one file; import adds only what the server does not have.
- **Licence** (`licence.mjs`; `docs/LICENSING.md`). A licence file signed with Ed25519 by the seller
  names the institute, the number of displays and the last day. The server checks it offline and tells
  the pages its state; the page header shows a missing, invalid or expired licence, another
  institute's profile, or too many displays (a display counts while it has reported within 3 min).
  **Nothing is switched off.** Licensing is off in a build without `server/licence-public.pem`; the
  0.6.0 build has none (`CHANGELOG.md`).

## 16. Set-up and configuration tools

| Tool | What it sets | Where |
|---|---|---|
| Institute profile | Name, address, logo, report footer, the institute's marking scheme | `data/institute.json` on the server, or built in with `INSTITUTE=... npm run build`. `docs/INSTITUTE-PROFILE.md`; example `docs/institute.example.json` |
| Scoring settings | Tolerances, points, pass mark, setting-up limits, time limits | Instructor station, EXERCISES. Marking sheets with empty boxes for the institute's figures (`src/train/marking.ts`) |
| Scenario editor and files | Own ship, targets, scripts, tracks, coasts, weather, current, tide, visibility, faults | Instructor station, SCENARIOS. JSON format `radar-sim-scenario/1` with a JSON Schema (`SCENARIO_SCHEMA` in `src/train/scenario-io.ts`) |
| Batches and accounts | Batches, trainees, assignments, PINs, display limits, changeover time | Instructor station, BATCHES |
| Instructors' accounts and backups | Accounts, station key on/off, backups, restore, export, import, audit log | Instructor station, RECORDS (server store) |
| Display settings | Day/night palette, own ship's data, control panel keys, the ship control unit's learnt controls (since 0.8.0), two stored user settings | SETTINGS on each display |
| npm scripts | `build`, `serve`, `test`, `typecheck`, `selftest`, `test:link`, `test:screen`, `verify`, `package` | `package.json` |
| Install scripts | Server as a Windows start-up task, firewall rule, data folder rights; kiosk shortcuts for displays | `install/windows/`; `docs/INSTALL.md`. **Not yet tried on Windows** |
| Licence tool (seller) | Key pair, issue and check licences | `scripts/licence.mjs`; `docs/LICENSING.md` |
| Data scripts | Real-area coastlines, heights, depths, sea marks | `scripts/make-coast.mjs`, `make-terrain.mjs`, `make-depths.mjs`, `make-seamarks.mjs` |

## 17. Placeholders and estimates in one place

The code and documents mark these as placeholders or estimates. They must be confirmed or replaced
before any figure is relied on:

- All ARPA parameters except the Annex E noise figures and the capacity (`src/arpa/config.ts`).
- Scoring tolerances, points, pass mark, ROC limits, navigation-exercise limits, attention limits,
  setting-up limits (`src/train/session.ts`, `src/roc/evaluate.ts`, `NAV_LIMITS`,
  `ATTENTION_LIMITS`, `SETUP_LIMITS`).
- Own-ship coefficients of the tanker, coaster and bulk carrier; telegraph fractions; beams, draughts
  and block coefficients; wind and sea response of every type.
- Wave speed loss form, direction factors, cap, sea margin and sideways push; seaway response.
- All target catalogue figures; other ships' behaviour figures.
- Band, pulse and minimum-range data; automatic clutter settings; clutter windward factor; rain
  loss; side lobes; indirect and mirror echo strengths; racon length; ducting factor; land
  reflectivity; texture; interference marks.
- The real areas' tidal streams and heights (invented).
- The visibility model; AIS reception range and association limits.
- Server account rules.

## 18. Changes after the 0.6.0 build

The source on 30 Nov 2026 also has: voice messages on the simulated VHF (`src/ui/voice.ts`), an
instructor command to move own ship, and practice from a moment of a recorded exercise. They are not
in the 0.6.0 release page. `07-LINK-PROTOCOL.md` lists their messages.
