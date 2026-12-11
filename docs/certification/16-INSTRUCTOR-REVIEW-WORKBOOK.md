# Instructor review workbook

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Built from | `docs/PHASE1-INSTRUCTOR-CHECK.md`, `docs/PHASE2-INSTRUCTOR-CHECK.md`, `docs/PHASE3-INSTRUCTOR-CHECK.md`, `docs/PHASE4-INSTRUCTOR-CHECK.md`, `docs/PHASE5-8-INSTRUCTOR-CHECK.md`, `docs/SYLLABUS-MATRIX.md`, `docs/EXERCISE-COVERAGE.md` |

**Training simulator, not type approved, not for navigation.**

**What a signed workbook is.** A workbook completed and signed by a qualified radar instructor is
evidence for DNV-ST-0033 (April 2025) 2.1.1.1 to 2.1.1.3 (the equipment works like real equipment,
follows the IMO performance standard where it is no specific make, and its accuracy, reaction times
and limitations resemble real equipment) and 2.1.9 (the radar picture: weather, tidal stream,
current, shadow sectors, spurious and false echoes, propagation effects, coastlines, buoys, SART),
and for the DG Shipping inspection. **It is not a certificate.** It does not approve the simulator,
a course or a marking scheme. Approval is for DNV and DG Shipping to give. The project's own reading
of those clauses is in `docs/STANDARD-GAP-ANALYSIS.md`, DNV section.

---

## Instructions for the reviewer

**What you are asked to do.** Work through every item. For each, do what the column "Do on the
simulator" says, compare what you see with "Look for", and tick **Agrees** or **Does not agree**.
Write in **Comment** what is wrong, what real equipment or the course does instead, and the figure
you would use. An item you cannot judge: tick neither and write "not judged" and why.

**Which version.** Review version **0.6.0** only. The version is printed at the foot of every screen
and on every record and report (`docs/INSTITUTE-PROFILE.md`, "What it changes"). Write the full
version line, with its date and commit, in the reviewer details below. If the version changes during
the review, stop and tell the person who gave you this workbook: a result for one version is not a
result for another (DNV-ST-0033 1.5.3.3).

**Opening the simulator** (`docs/INSTRUCTOR-MANUAL.md`, section 1; `docs/USER-MANUAL.md`, section 1).

1. On a student display, open `radar-simulator.html` in Chrome or Edge. With the classroom server
   (`npm run serve`), open the address it prints instead. Choose "Free practice without names", or
   type your name. F11 gives full screen.
2. On a second PC (or a second browser tab), open the **instructor station**:
   `radar-simulator.html#instructor`, or the server's address followed by `/instructor`. The first
   PIN is 0000. The station's tabs are CLASSROOM, RECORDS, EXERCISES, BATCHES, SCENARIOS and OWN RADAR.
3. Faults, target injection, "Show truth" and the scoring settings are on the station only. The
   student displays have no instructor keys.
4. Read `docs/USER-MANUAL.md` sections 1 to 6 first. The keys named below are the ones in that manual.

**Words used below.**

- *Display*: a student display. *Station*: the instructor station.
- *MENU, SCENARIO, (name)*: on a display, press MENU (bottom right), then SCENARIO, then the scenario.
- *ARPA keys*: the keys in the VRM / ARPA panel, bottom right: Acquire, Select, Cancel, Auto, VECTOR,
  DANGER, PAST POS, GUARD, TRIAL, TGT LIST, AIS LIST, ARPA, CPA/ALARM, ALARM ACK.
- *Exercise n*: on a display, press ARPA EX (or the EXERCISE tab), choose exercise n, press RUN, answer
  with ANSWER, press Finish.
- *ROC exercise*: on a display, press ROC EX, choose the exercise, press "Start exercise". The ROC
  board has "Take observation", "Advance", "Check my plot", "Check set and drift", "Start next fix",
  "Record clearing range (uses the VRM)", "Finish now" and "Download record".
- *Faults*: station, CLASSROOM, "Faults to send", then "Send faults" on the display's card. On the
  station's own radar: OWN RADAR, MENU, FAULTS.

**Values marked as placeholders.** Every tolerance, limit and pass mark in the simulator is a
placeholder (`CLAUDE.md`; `PLAN.md`, "Decisions made"). Where you know the right figure, write it in
Comment. The institute's own marking scheme goes on the separate form `17-MARKING-SCHEME-FORM.md`.

**Items that have changed since the phase sheets were written.** Some phase sheets describe an older
state of the program. Where this was found, the item says "Changed since the sheet" and gives the
present behaviour with its source. Judge the present behaviour.

**Reporting a problem.** Note it in Comment and in the problem log at the end: the item number, the
time, the display, the exercise, and what you saw. If a record exists, keep it: station, RECORDS,
open the record, "Record (JSON)"; for an ROC exercise, "Download record" on the display. A screenshot
helps. Give the log and the files back with this workbook to the person who issued it. Do not try to
work round a fault: a fault you found is a result.

**Time needed.** Not measured. Sections A to D need the simulator; sections E and F need the
simulator and the exercise sheets (station, EXERCISES, "Exercise sheets").

---

## Reviewer details

| | |
|---|---|
| Name | |
| Certificate of competency (grade, number, issuing administration) | |
| Radar / ARPA instructor qualification (course, year, institute) | |
| Experience with radar simulators (makes, years, as instructor or assessor) | |
| Experience at sea with radar and ARPA (ranks, years, makes of set) | |
| Institute | |
| Version reviewed (full line from the foot of the screen) | |
| Computers and browser used | |
| Classroom server used? (yes / no) | |
| Dates of the review: from / to | |

---

## Section A. Maths core (phase 1)

Source: `docs/PHASE1-INSTRUCTOR-CHECK.md`. The worked example: own ship 000° at 12 kn; target true
course 270°, speed 10 kn, first seen bearing 045°, range 6.0 NM. The same target is Cargo ship A in
the scenario "Open sea traffic" (`src/engine/scenarios.ts`, `OPEN_SEA`). Work the plot on your own
plotting sheet first.

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| A1 | P1 table | Plot the example by hand. Then MENU, SCENARIO, Open sea traffic; at 6 min read Cargo ship A with EBL 1 and VRM 1 (lock with a double-click) | Observation at +6 min: bearing 046.8°, range 4.45 NM | [ ] | [ ] | |
| A2 | P1 table | As A1, at +12 min | Observation at +12 min: bearing 050.6°, range 2.90 NM | [ ] | [ ] | |
| A3 | P1 table | Your plot | Relative course 219.8°, relative speed 15.62 kn | [ ] | [ ] | |
| A4 | P1 table | Your plot | CPA 0.54 NM, target bearing 129.8° at CPA | [ ] | [ ] | |
| A5 | P1 table | Your plot | TCPA from first observation 22.95 min | [ ] | [ ] | |
| A6 | P1 table | Your plot. On the display: TRIAL, course 040, 12 kn, delay 0 | Trial: alter to 040 now, 12 kn: CPA 1.81 NM | [ ] | [ ] | |
| A7 | P1 table | As A6, delay 3 min | Trial: alter to 040 after 3 min: CPA 1.51 NM | [ ] | [ ] | |
| A8 | P1 table | As A6, course 090 | Trial: alter to 090 now: CPA 4.24 NM | [ ] | [ ] | |
| A9 | P1 table | As A6, own course, 6 kn, delay 2 min | Trial: slow to 6 kn after 2 min: CPA 1.28 NM | [ ] | [ ] | |
| A10 | P1 table | Work by hand | Course to steer for track 000°, STW 10 kn, current set 090° drift 2 kn: 348.5°, SOG 9.80 kn | [ ] | [ ] | |
| A11 | P1 Q1 | Compare A1 to A10 with your plotting board answers | They match within your plotting accuracy | [ ] | [ ] | |
| A12 | P1 Q2 | ROC plotting exercise: enter the situation; read the hint | Rule 14 head-on: 6° either side of the bow. Rule 13: more than 22.5° abaft the beam (`src/core/colreg.ts`). Are these the figures you teach? | [ ] | [ ] | |
| A13 | P1 Q3 | TRIAL with a delay and a large alteration; watch own ship's trial vector in TRUE vectors | The sheet says the trial turns at once. **Changed since the sheet:** the trial now allows for own ship's handling: she comes round and changes speed as she really would (`docs/USER-MANUAL.md`, section 6, "Trial alarm"; `src/core/trial.ts`, `TurnProfile`). Is that right? Note that A6 to A9 were worked with an instant turn | [ ] | [ ] | |
| A14 | P1 Q4; P3 placeholder "safe passing distance" (merged) | ROC plotting exercise: take three observations of a closing target with a steady bearing; "Check my plot" | "Risk of collision" when CPA is under 1.0 NM and the range is closing; "steady bearing" when the bearing changes by 1.0° or less (`src/core/plot.ts`; `src/roc/exercises.ts`, `safePassingNm`). Placeholders: what limits does the academy use? | [ ] | [ ] | |

---

## Section B. Radar picture (phase 2)

Source: `docs/PHASE2-INSTRUCTOR-CHECK.md`. Everything here is a teaching model. Use a display.

### B.1 Model values

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| B1 | P2 values; P2 Q1 | RANGE − / + in PICTURE & RADAR CONTROL | The sheet gives 0.5 to 24 NM. **Changed since the sheet:** 0.25 to 96 NM (`docs/USER-MANUAL.md`, section 3). Are these the scales of your equipment? | [ ] | [ ] | |
| B2 | P2 values; P2 Q1 | RINGS ON; step through the scales | Ring spacing one per scale. The sheet gives 0.1, 0.25, 0.5, 1, 2, 4 NM for the sheet's six scales; the interval is written beside the RINGS key | [ ] | [ ] | |
| B3 | P2 values; P2 Q1 | Watch the sweep | Antenna 24 rpm | [ ] | [ ] | |
| B4 | P2 values | None (model value) | Antenna height 18 m | [ ] | [ ] | |
| B5 | P2 values | MENU, WEATHER, abnormal propagation on and off; note first detection of a distant ship | Radar horizon 2.2 x (√ antenna height + √ target height), doubled in ducting | [ ] | [ ] | |
| B6 | P2 values; P2 Q3 | Tuned, gain 50; note the range at which a large ship first paints | About 17 NM | [ ] | [ ] | |
| B7 | P2 values; P2 Q3 | MENU, SCENARIO, Coastal waters; note first detection | Lighthouse about 13 NM, coast about 11 NM | [ ] | [ ] | |
| B8 | P2 values; P2 Q3 | MENU, SCENARIO, Open sea traffic: Yacht F, Fishing boat D | Small craft (reflectivity 0.05) about 4 NM | [ ] | [ ] | |
| B9 | P2 values; P2 Q3 | Open sea traffic: Buoy E | Buoy (reflectivity 0.015) about 2 NM | [ ] | [ ] | |
| B10 | P2 values | Close target on 3 NM and on 6 NM scales | Minimum range 0.03 NM on 3 NM and below, 0.07 NM above | [ ] | [ ] | |
| B11 | P2 values; P2 Q4 | Put a target astern (own ship turned) | Blind sector 176° to 184° relative, 5% of normal signal. Is a shadow sector astern a realistic example? | [ ] | [ ] | |
| B12 | P2 values; P2 Q5 | MENU, SCENARIO, False echoes: power line, bridge and quay | Multiple echoes: large close ships under 1.5 NM show repeats at 2x and 3x range. Reasonable? | [ ] | [ ] | |
| B13 | P2 values; P2 Q5 | As B12 | Side-lobe echoes: very strong ships within 3 NM show weak echoes 9° either side. Reasonable? | [ ] | [ ] | |
| B14 | P2 values | Ship control window: alter course, change speed | Own ship turns at 2° a second and accelerates at 0.1 kn a second (sheet values). Ship types now have their own handling (`docs/USER-MANUAL.md`, section 7, "Ship") | [ ] | [ ] | |

### B.2 What to try

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| B15 | P2 try 1 | GAIN bar to 0, then to 100 | 0 shows almost nothing; 100 fills the screen with noise | [ ] | [ ] | |
| B16 | P2 try 2 | TUNE bar; watch the METER | A badly tuned set loses weak echoes | [ ] | [ ] | |
| B17 | P2 try 3 | MENU, WEATHER, sea state 6; SEA bar at 0, then raise it | A patch of clutter round own ship, more to windward. Raising SEA removes it, and small close targets (buoy, yacht) go with it if overdone | [ ] | [ ] | |
| B18 | P2 try 4 | MENU, WEATHER, rain squall; then the RAIN bar | Rain speckle goes; genuine echoes weaken slightly | [ ] | [ ] | |
| B19 | P2 try 5; P2 Q2 | MODE: N UP, H UP, C UP | The bearing scale reads correctly in each. Head-up is unstabilised and swings with yaw: is it so in your equipment? | [ ] | [ ] | |
| B20 | P2 try 6 | MODE TM | Own ship moves across the screen and resets. **Changed since the sheet:** reset after two thirds of the radius, to half the radius out on the reciprocal of her course; TM RST does it by hand (`docs/USER-MANUAL.md`, section 3) | [ ] | [ ] | |
| B21 | P2 try 7 | MENU, SCENARIO, Coastal waters (current 045° at 1.5 kn); MODE TM, then SEA and GND | Fixed objects slide on a sea-stabilised true-motion display and stay still on a ground-stabilised one | [ ] | [ ] | |
| B22 | P2 try 8 | TRAILS REL; a crossing ship | Relative trail is a straight line toward or past own ship | [ ] | [ ] | |
| B23 | P2 try 9 | Coastal waters; also MENU, SCENARIO, Approaches to Mumbai (real coastline) | Headlands hide the coast and objects behind them; low land shows late | [ ] | [ ] | |
| B24 | P2 try 10 | Tick EBL 1 and VRM 1; move onto a target; double-click to lock | The sheet says EBL and VRM jump to a clicked target. **Changed since the sheet:** the line follows the cursor and a double-click locks it; the EBL / CURSOR panel shows BRG, REL and RNG (`docs/USER-MANUAL.md`, section 4) | [ ] | [ ] | |

### B.3 Limits stated in phase 2

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| B25 | P2 "not yet" | MENU, WEATHER, abnormal propagation; MENU, SCENARIO, Second-trace echo (abnormal propagation) | The sheet says ducting only extends the horizon. **Changed since the sheet:** ducting brings second-trace echoes (`docs/INSTRUCTOR-MANUAL.md`, section 3). Bending and other anomalies: accept the present model? | [ ] | [ ] | |
| B26 | P2 "not yet" | False echoes scenario | The sheet says indirect echoes are not modelled. **Changed since the sheet:** indirect echoes, quay mirror images, bridge echoes and power-line echoes are on the picture (`docs/USER-MANUAL.md`, section 7a) | [ ] | [ ] | |
| B27 | P2 "not yet" | PI / MAP key | The sheet says one EBL and one VRM only. **Changed since the sheet:** EBL 2, VRM 2, offset EBL, four parallel index lines (`docs/USER-MANUAL.md`, section 4) | [ ] | [ ] | |
| B28 | P2 "not yet" | Look at the whole picture on your own screen | Real-browser use: say whether anything looks wrong on your screen | [ ] | [ ] | |
| B29 | Gap analysis 2.1.9 | Weather, tidal stream, current, shadow sectors, false echoes, propagation, coastline, buoys, SART (B15 to B27, D items, exercise 11) | Taken together, is the radar picture realistic enough for the ROC and ARPA courses (DNV-ST-0033 2.1.9)? | [ ] | [ ] | |

---

## Section C. ROC exercises (phase 3)

Source: `docs/PHASE3-INSTRUCTOR-CHECK.md`. On a display press ROC EX. Every exercise starts with the
clock stopped: press RUN, or use Advance. ARPA and AIS are off in ROC exercises. Since 18 Nov 2026
each ROC exercise also gives points (`src/train/roc-score.ts`; `docs/INSTRUCTOR-MANUAL.md`, section 9c).

### C.1 The six exercises and how each is checked

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| C1 | P3 table; P2 "not yet" plotting board (merged) | ROC EX, Manual plotting (Module C): set EBL 1 and VRM 1 on a target, "Take observation", Advance, three times; enter the answers; "Check my plot" | Answers checked against the student's own observations and against the true values; the vector triangle drawn afterwards. Answers asked: relative and true course and speed, CPA, TCPA, aspect, risk, COLREG situation | [ ] | [ ] | |
| C2 | P3 table | ROC EX, Position fixing (Module E): observe two or more charted objects; "Use for the fix": range and bearing, range only, bearing only | Fix error against the true position, and the angle of cut. Running fix when readings are at different times | [ ] | [ ] | |
| C3 | P3 table | ROC EX, Set and drift (Module C): two fixes about 15 min apart on a steady course; "Check set and drift" | Set and drift checked against the fixes and the true current | [ ] | [ ] | |
| C4 | P3 table | ROC EX, Clearing range (Module E): set the VRM from the lighthouse round the shoal; "Record clearing range (uses the VRM)"; pass outside | Recorded range, kept outside, clearance, grounding | [ ] | [ ] | |
| C5 | P3 table | ROC EX, Blind pilotage (Module E): steer through the channel by radar fixes; own position not shown | Cross-track error, grounding, reaching the end | [ ] | [ ] | |
| C6 | P3 table | ROC EX, Heavy traffic (Module D): 8 ships, 5 on collision courses | Closest approach per ship; timing, size and direction of the first alteration | [ ] | [ ] | |

### C.2 Placeholder values

These ROC values are placeholders (`src/roc/evaluate.ts`, `ROC_PLACEHOLDERS`; `src/core/assess.ts`,
`PLACEHOLDER_TOLERANCES`). The tolerances and limits of C8, C11 and C12 (and the cross-track limit
and the action limits of the blind pilotage and heavy traffic exercises) start at them and can be
changed in the station's scoring settings (the fields beginning "ROC") or the institute profile;
the others are fixed in the program.

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| C7 | P3 values | ROC plotting: "Advance" box | Plot observation interval 6 min suggested (the handout names none) | [ ] | [ ] | |
| C8 | P3 values | ROC plotting: answer slightly off; "Check my plot" | Tolerances: course 3°, speed 0.5 kn, CPA 0.2 NM, TCPA 1.5 min. Aspect 5° (added later, `ROC_PLACEHOLDERS.aspectToleranceDeg`) | [ ] | [ ] | |
| C9 | P3 values; P3 see 1 (merged) | ROC plotting: "Take observation" with EBL and VRM on empty water | Echo matching within 3° of bearing or 0.15 NM (`src/roc/session.ts`, `matchTolerance`); on empty water: "no echo" | [ ] | [ ] | |
| C10 | P3 values; P3 see 5 (merged) | ROC plotting: misread one bearing a little | Points more than 0.1 NM off a straight line give a warning | [ ] | [ ] | |
| C11 | P3 values | ROC position fixing | Acceptable fix error 0.15 NM; minimum angle of cut 30° | [ ] | [ ] | |
| C12 | P3 values | ROC set and drift | Tolerance 10° / 0.3 kn | [ ] | [ ] | |
| C13 | P3 values; P3 Q2 | ROC clearing range | Clearing range required = distance from the object to the shoal + shoal radius + 0.3 NM margin. Is a ring that holds the whole hazard the right method, or does the academy teach clearing bearings and parallel indexing? | [ ] | [ ] | |
| C14 | P3 values | ROC blind pilotage | Cross-track limit 0.4 NM | [ ] | [ ] | |
| C15 | P3 values | ROC heavy traffic: alter 20°, then repeat with 40° | "Readily apparent" action: course change of 30° or more. Note: the ROC points count any change of speed as large enough (`src/train/roc-score.ts`, item "large") | [ ] | [ ] | |
| C16 | P3 values | ROC heavy traffic: act late, then repeat early | Early action: at least 4 NM or at least 12 min to CPA from the critical ship | [ ] | [ ] | |

### C.3 Things the simulator checks

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| C17 | P3 see 2 | ROC plotting: alter own course between observations | The plot is declared invalid | [ ] | [ ] | |
| C18 | P3 see 3 | ROC plotting: observe two different targets | Mixed observations are refused | [ ] | [ ] | |
| C19 | P3 see 4 | ROC plotting: two observations only, "Check my plot" | Warned that you cannot tell if the target is steady | [ ] | [ ] | |
| C20 | P3 see 6 | ROC heavy traffic: alter to port against a head-on ship | Advisory note about Rules 14 and 15 | [ ] | [ ] | |
| C21 | P3 see 7 | ROC heavy traffic: do nothing | Ships come within 1 NM and the report says so | [ ] | [ ] | |

### C.4 Questions and limits

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| C22 | P3 Q1 | ROC plotting, whole exercise | The board plots the student's EBL and VRM readings automatically; the student works the triangle and answers separately. Acceptable, given that on paper the student plots by hand? | [ ] | [ ] | |
| C23 | P3 Q3 | ROC heavy traffic, report and points | What should be marked: minimum CPA, timing, size of alteration, COLREG direction? Points now go to: every ship at a safe distance, action in ample time, action large enough; COLREG notes are advice only (`src/train/roc-score.ts`) | [ ] | [ ] | |
| C24 | P3 Q4 | ROC EX list | Do the exercises match Module E of your approved syllabus (blind pilotage, coastal navigation, clearing lines, fixing by ranges and bearings, collision avoidance in heavy traffic)? | [ ] | [ ] | |
| C25 | P3 "not in" | ROC plotting | One target at a time; no paper plot of an own-ship manoeuvre. Acceptable? | [ ] | [ ] | |
| C26 | P3 "not in" | ROC EX list; exercises 10 and 24 | Only a clearing range on the ROC tab. Parallel indexing is now in exercises 10 and 24 (`docs/SYLLABUS-MATRIX.md`, section 2, 3.3). Clearing bearings are not built. Acceptable? | [ ] | [ ] | |
| C27 | P3 "not in" | ROC set and drift | Leeway is not in the ROC exercises. Acceptable? | [ ] | [ ] | |
| C28 | P3 "not in" | ROC position fixing and set and drift | No separate coastal navigation exercise; fixing and set and drift cover part of it. Acceptable? | [ ] | [ ] | |
| C29 | P3 "not in" | Finish an ROC exercise; "Download record"; station RECORDS | The sheet says results are not stored. **Changed since the sheet:** ROC exercises are recorded with points (`docs/INSTRUCTOR-MANUAL.md`, section 9c); "Download record" still saves a JSON file | [ ] | [ ] | |
| C30 | P3 "not in" | Work each ROC exercise on your own screen | Real-browser use: anything wrong? | [ ] | [ ] | |

---

## Section D. ARPA (phase 4)

Source: `docs/PHASE4-INSTRUCTOR-CHECK.md`. The ARPA works in free practice and in the ARPA
exercises. It is off during an ROC exercise. The sheet's numbers are placeholders; none was taken
from a performance standard unless stated.

### D.1 How the ARPA is modelled

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| D1 | P4 model | Track a weak target; then change GAIN and SEA a lot | The ARPA never reads true positions. It takes plots once a revolution from a fixed receiver setting, not from the student's gain, tuning, clutter or range. Weak echoes still fade for the tracker. Noise, scintillation and gyro error are added | [ ] | [ ] | |
| D2 | P4 model | As D1 | The display clutter controls change the picture only. The ARPA's only clutter control is the exclusion areas | [ ] | [ ] | |
| D3 | P4 model | Acquire a ship that later alters | Least-squares straight line through a sliding window of plots: a new track needs time to settle, and a manoeuvre shows only after a delay | [ ] | [ ] | |
| D4 | P4 model; P4 Q2 | ARPA key: speed input; Select a fixed target; stabilisation Ground | Sea stabilised by default (gyro and log: through the water). Ground: the student designates a small fixed target; its apparent motion is removed from every true vector. POOR GROUND REFERENCE if it fades. Speed input can also be bottom track, GNSS or manual (`src/arpa/config.ts`, `logMode`). Does the academy's set work this way? | [ ] | [ ] | |
| D5 | P4 model | Own ship alters; a target alters | Own alteration shows at once on relative vectors; a target's only after the processing delay | [ ] | [ ] | |

### D.2 Placeholder values

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| D6 | P4 values | Track a steady target; watch the scatter | The sheet gives bearing noise σ 0.2°. **Changed since the sheet:** 0.118°, errors limited to ±0.6°, from IEC 62388 Annex E (`src/arpa/config.ts`; `docs/COMPLIANCE-MATRIX.md`, App. 3) | [ ] | [ ] | |
| D7 | P4 values | As D6 | The sheet gives range noise σ 0.012 NM (0.008 NM inside 3 NM). **Changed since the sheet:** 0.0058 NM at all ranges (same sources) | [ ] | [ ] | |
| D8 | P4 values | Two ships passing close | Two echoes merge into one plot when closer than 0.05 NM in range and 2° in bearing | [ ] | [ ] | |
| D9 | P4 values; P4 Q1 | Acquire; time the settling | Tracking window 180 s (sets the delay after a manoeuvre) | [ ] | [ ] | |
| D10 | P4 values; P4 Q1 | As D9 | No vector, "acquiring" symbol, for the first 60 s | [ ] | [ ] | |
| D11 | P4 values; P4 Q1 | As D9 | Vector shown preliminary (dashed, "?") until 180 s | [ ] | [ ] | |
| D12 | P4 values | Track a target near the detection limit | Association gate 0.2 NM + 3 x bearing noise at that range + 0.05 NM per missed scan | [ ] | [ ] | |
| D13 | P4 values | Track Buoy E until it is lost | The sheet gives LOST after 8 missed scans (20 s at 24 rpm). **Changed since the sheet:** 6 missed scans (`src/arpa/config.ts`, `lostAfterMissedScans`) | [ ] | [ ] | |
| D14 | P4 values | As D13 | "FADE" when fewer than 60% of the last 10 scans had an echo | [ ] | [ ] | |
| D15 | P4 values | Acquire, click near an echo | Manual acquisition searches 0.3 NM and waits 4 scans, then "No echo found" | [ ] | [ ] | |
| D16 | P4 values | Auto on, guard zone on | Automatic acquisition confirms an echo after 3 scans, at most 1 missed scan | [ ] | [ ] | |
| D17 | P4 values; P4 simpl. capacity; P5-8 values; P5-8 table phase 8 (merged) | MENU, SCENARIO, Traffic: 100 ships on programmed tracks; acquire many | Track capacity 40 (manual and automatic together), caution at 38 (IMO MSC.192(79) Table 1, 10,000 gt and more; 20 until 16 Nov 2026) | [ ] | [ ] | |
| D18 | P4 values; P4 try 9 (merged) | Coastal waters; GUARD: Guard 1 from 0 to 360, inner 1 NM, outer 6 NM; Auto on; wait 5 min. Then exercise 4 (two rocks) and an exclusion area over them | Echoes 800 m or more across or deep are left out as land (Pub. 1310, chapter 5). Sea clutter close to own ship is still acquired; none with the inner limit at 2 NM. Small rocks are acquired; an exclusion area keeps them out; a target already tracked that moves into it is kept | [ ] | [ ] | |
| D19 | P4 values | Track a ship beyond 24 NM | Maximum ARPA range 24 NM | [ ] | [ ] | |
| D20 | P4 values | CPA/ALARM | Default limits CPA 1.0 NM, TCPA 12 min; the student can change them. (SETTINGS, DEFAULT SETTINGS gives 2 NM and 12 min: `docs/USER-MANUAL.md`, section 8) | [ ] | [ ] | |
| D21 | P4 values | VECTOR: type a time | Vector time 1 to 60 min, default 6 | [ ] | [ ] | |
| D22 | P4 values | None (model) | Fixed ARPA receiver: gain 50, tuned, STC 0, FTC 0, range scale 6 NM | [ ] | [ ] | |
| D23 | P4 values | Sea state 5, any range scale | Sea clutter plots generated out to 5 NM, independent of the display range | [ ] | [ ] | |
| D24 | P4 values | Track a fast target | Vector hidden below 0.5 kn (true: target speed; relative: relative speed) | [ ] | [ ] | |
| D25 | P4 values | Track a large ship close | Scintillation 0.016 NM (about 30 m) along the length of a moving target | [ ] | [ ] | |
| D26 | P4 values; P4 try 15 (merged) | Open sea traffic; range down to 1.5 and 0.75 NM with an AIS ship close; put the ARPA in standby (ARPA key) | Tracked targets and AIS targets stay on every scale (0.25 to 96 NM). Close in, an activated AIS ship is drawn to scale. In ARPA standby the AIS targets stay; only the AIS key removes them | [ ] | [ ] | |

### D.3 What to try

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| D27 | P4 try 1; P2 "not yet" ARPA (merged) | Open sea traffic. Acquire, click Cargo ship A (about 045°) | Broken circle. About 1 min: preliminary vector with "?"; CPA and TCPA jump about. About 3 min: steady; CPA near 0.54 NM within the noise | [ ] | [ ] | |
| D28 | P4 try 2 | Acquire, click empty water | "No echo found ... Acquisition cancelled" | [ ] | [ ] | |
| D29 | P4 try 3 | Open sea traffic: Cargo ship A alters to 300° at 25:00 | Its vector keeps near the old course for some time, then swings over gradually | [ ] | [ ] | |
| D30 | P4 try 4 | VECTOR: REL, TRUE, change the time | In true vectors own ship gets a vector too | [ ] | [ ] | |
| D31 | P4 try 5; P4 value "poor ground reference" (merged) | Coastal waters (current 045° at 1.5 kn). Acquire the lighthouse; wait until steady. Then Select it and choose Ground. Then choose Ground with nothing selected | Sea: lighthouse true vector 225° at 1.5 kn. Ground: its vector disappears; ships' true vectors are over the ground. Nothing selected: WRONG ORDER. Reference lost: POOR GROUND REFERENCE, back to sea stabilisation after 60 s | [ ] | [ ] | |
| D32 | P4 try 6; P4 values gyro range and rate; P2 "not yet" gyro and log faults (merged) | Station faults: gyro error +3 (range −5 to +5 in 0.5 steps). Then tick "Gyro compass FAILED" | Error comes in at 1° a minute; vectors disturbed while it changes. About 3 min after it stops: north-up picture turned 3°, HDG reads 3° high, true courses 3° high, CPA unchanged; ground stabilisation does not remove it. Gyro FAILED: EQUIPMENT MALFUNCTION, all tracks lost, picture goes head-up unstabilised | [ ] | [ ] | |
| D33 | P4 try 7; P4 values log range and rate (merged) | Station faults: log error +2 kn (range −3 to +3 in 0.1 steps), sea stabilised; then ground stabilisation on a buoy | Comes in at 1 kn a minute. A stationary object shows a 2 kn vector along own heading; CPA unchanged. Ground stabilisation cancels it in the true vectors | [ ] | [ ] | |
| D34 | P4 try 8; P4 value default zones (merged) | GUARD: Guard 1 on. Auto off, then on | Defaults: guard 1 full ring 5.5 to 6.0 NM; guard 2 2.5 to 3.0 NM from 300° to 060° relative; exclusion 1 0 to 12 NM, 030° to 150° relative; exclusion 2 ring 0 to 1 NM. Auto off: "Echo entering guard zone". Auto on: "New target acquired" | [ ] | [ ] | |
| D35 | P4 try 10 | Open sea traffic: acquire Buoy E (2.2 NM) and Fishing boat D; change GAIN | They come and go: FADE, then LOST with the lost symbol; acknowledging removes it. Gain makes no difference. A target in the blind sector astern does the same | [ ] | [ ] | |
| D36 | P4 try 11 | Station, OWN RADAR, MENU, FAULTS, "Show truth"; watch two close echoes | When two echoes pass close and one fades, "TARGET SWAP" is logged and the truth shows the track on another ship. The student sees only the vector change | [ ] | [ ] | |
| D37 | P4 try 12 | Any target inside both CPA and TCPA limits | Bold red circle, flashing until acknowledged; clears when outside the limits. Alerts acknowledged one at a time (since 12 Nov 2026) | [ ] | [ ] | |
| D38 | P4 try 13; P4 value trial delay (merged) | TRIAL: on; enter a course and speed | Starts with present course and speed and a 6-min delay. TRIAL (large T) shown. Relative vectors run straight for the delay, then bend; true: own ship's future path. Predicted CPA and TCPA from `src/core/trial.ts`. Delay counts down; TIME TO MANOEUVRE a minute before, TIME FOR ACTION at zero. Trial alarm names targets the trial would not clear. Nothing in the simulation changes | [ ] | [ ] | |
| D39 | P4 try 14; P4 value manoeuvre alarm (merged) | A settled target turns sharply; Select on empty water; a guard-zone acquisition; a stationary target in true mode | "Target n has changed course or speed" (relative velocity change of 1.5 kn lasting 10 s). WRONG ORDER. Guard-zone acquisition flashes until acknowledged. No vector for a stationary target in true mode | [ ] | [ ] | |
| D40 | P4 try 16 | TARGET DATA, BCR / BCT | Range and time at which a target crosses ahead; "---" if it passes astern or never crosses | [ ] | [ ] | |
| D41 | P4 try 17; P4 value past positions (merged) | Acquire, wait 3 min; PAST POS: Relative, 5 dots, 1 min; then True | Recorded every 30 s, at most 10 dots; intervals 0.5, 1, 2, 3, 6 min. Relative: where it was relative to own ship. True: its track over the water (or ground when ground stabilised) | [ ] | [ ] | |
| D42 | P4 try 18; P4 value self-test (merged) | ARPA key, Self-test; then station gyro FAILED and test again | Test targets T1, T2 with vectors; ARPA TEST: PASSED with a list of checks; shown for 30 s. With gyro failed: it fails | [ ] | [ ] | |
| D43 | P4 try 19 | ARPA key: standby, then on | Every target and alarm cleared; ARPA STANDBY. On again: no targets | [ ] | [ ] | |
| D44 | P4 try 20 | ARPA key: speed input "Bottom track (over ground)"; then add log and gyro errors | Sea stabilised: a buoy has no true vector even in a current. A log error acts along the heading; a gyro error rotates the velocity | [ ] | [ ] | |
| D45 | P4 try 21; P4 value audible alarm (merged) | After a first click, raise an alarm; ALARM ACK; CPA/ALARM, "Silence sound 30 s" | Sheet: fast 880 Hz beep for CPA/TCPA, lost target and malfunction; slow 520 Hz for the rest. The tones are still 880 and 520 Hz (`src/ui/alarm-sound.ts`). The present pattern (`docs/USER-MANUAL.md`, section 6): ALARM three short signals every 8 s; WARNING two short signals, again every 5 min; CAUTION none. Like real equipment? | [ ] | [ ] | |
| D46 | P4 try 22 | Radar, MODE TM; RESET, TM RST | Own ship goes back to the start of its run; trails cleared | [ ] | [ ] | |

### D.4 Questions

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| D47 | P4 Q1 | D9 to D11, D29 | Settling times and processing delay close to the equipment the academy trains on? Should one make be imitated? | [ ] | [ ] | |
| D48 | P4 Q3 | GUARD | Zones fixed to the ship (relative bearings), as now; or true bearings; or polygons? | [ ] | [ ] | |
| D49 | P4 Q4 | Auto-acquire a target | Should the student see which targets were auto-acquired ("A" after the ID)? | [ ] | [ ] | |
| D50 | P4 Q5 | Exercises 3, 4, 8 | Which target-swap and lost-target situations do the ARPA exercises need? | [ ] | [ ] | |
| D51 | P4 Q6 | D18 | Sea clutter near own ship is acquired unless zones are set. Make the ARPA stricter, or keep it as an exercise? Is 800 m right for land? | [ ] | [ ] | |
| D52 | P4 Q7 (rest); P4 simpl. unstabilised display (merged) | MODE H UP with the ARPA on | Ranges answered (ARPA on every scale). Remaining question: should the ARPA be unavailable when the display is not gyro-stabilised? | [ ] | [ ] | |

### D.5 Simplifications stated in phase 4

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| D53 | P4 simpl. | None | One antenna revolution is treated as one instant. **Changed since the sheet:** the trial turn now follows own ship's handling (see A13) | [ ] | [ ] | |
| D54 | P4 simpl. | D29 | Fixed-window least-squares tracker; real ARPAs use adaptive filters, so their delay varies | [ ] | [ ] | |
| D55 | P4 simpl. | False echoes scenario | The sheet says multiple and side-lobe echoes do not reach the tracker. **Changed since the sheet:** since 18 Nov 2026 multiple, side-lobe and indirect echoes of a strong close ship reach it and can be acquired; interference gives false plots unless interference rejection is on; quay mirror images and power-line echoes cannot be acquired (`docs/USER-MANUAL.md`, section 10) | [ ] | [ ] | |
| D56 | P4 simpl. | TM with a gyro error | The true-motion display moves own ship on the true heading and speed; only bearings, heading, log readout and ARPA use the injected errors | [ ] | [ ] | |
| D57 | P4 simpl. | Load a new scenario after setting faults | Faults reset when a scenario or exercise is loaded. **Changed since the sheet:** faults are set only from the station; the displays have no FAULTS key (`docs/INSTRUCTOR-MANUAL.md`, section 1) | [ ] | [ ] | |
| D58 | P4 simpl. | DANGER key | The sheet says there is no PAD. **Changed since the sheet:** DANGER offers PPC and PAD (`docs/USER-MANUAL.md`, section 6). No exercise marks them | [ ] | [ ] | |
| D59 | P4 simpl. | RADAR key | ARPA has its own standby. The sheet says the radar has none. **Changed since the sheet:** the RADAR key gives OFF, warm-up, STANDBY and transmit (`docs/USER-MANUAL.md`, section 2) | [ ] | [ ] | |
| D60 | P4 simpl. | D42 | The self-test checks the ARPA's calculations against hand-worked test targets and the gyro and log inputs. It is not a hardware diagnostic | [ ] | [ ] | |
| D61 | P4 simpl. | D41 | Past positions come from the tracker's smoothed positions every 30 s, not from every plot | [ ] | [ ] | |
| D62 | P4 simpl. | Radar MODE GND / SEA against ARPA stabilisation | The display's stabilisation does not feed the ARPA; the ARPA has its own control | [ ] | [ ] | |
| D63 | P4 simpl. | D32, D33 | A wandering gyro or wrong log is not detected by the ARPA; only a total gyro failure raises EQUIPMENT MALFUNCTION | [ ] | [ ] | |
| D64 | P4 simpl. | Symbols on the picture; foot of the screen | Symbols follow IMO SN.1/Circ.243/Rev.2 (since 12 Nov 2026) and IEC 62288 Annex A (`docs/IEC-CHECK.md`) | [ ] | [ ] | |
| D65 | P4 simpl. | Use the ARPA on your own screen | Real-browser use: anything wrong? | [ ] | [ ] | |
| D66 | Gap analysis 2.1.1.1 to 2.1.1.3 | Sections B and D as a whole | Taken together, do the radar and ARPA work like real equipment, with accuracy, reaction times and limitations that resemble real equipment? | [ ] | [ ] | |

---

## Section E. Exercises, instructor functions and marking (phases 5 to 8, exercise coverage)

Sources: `docs/PHASE5-8-INSTRUCTOR-CHECK.md`, `docs/EXERCISE-COVERAGE.md`. Print the exercise sheets
first: station, EXERCISES, "Exercise sheets". The figures are placeholders; the institute's own go
on `17-MARKING-SCHEME-FORM.md`.

### E.1 What phases 5 to 8 added

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| E1 | P5-8 table 5; P5-8 Q1 | ARPA EX: exercises 1 to 9; read briefing, tasks, debrief questions | Nine ARPA exercises with briefing, tasks, automatic checking and debrief. Written from the usual course sequence, not from the academy's sheets. Do they match the academy's nine ARPA exercise sheets and the DGS course guideline? | [ ] | [ ] | |
| E2 | P5-8 table 5; P5-8 try 10; P3 "not in" editor (merged) | Station, SCENARIOS: start from a scenario, change targets, "Load in simulator", "Save to library", "Download JSON", open it again; open a broken file | Scenario files with a published format and validation; plain-language errors for a broken file | [ ] | [ ] | |
| E3 | P5-8 table 6; P5-8 try 1 | Start-up box on a display | One or two names (or free practice); the names go on every record | [ ] | [ ] | |
| E4 | P5-8 table 6; P5-8 try 6; P5-8 value PIN | Station PIN 0000; BATCHES: add a batch and names, tick assigned exercises, save; restart a display | Batch can be chosen; assigned exercises starred. First PIN 0000, to be changed (BATCHES, "Instructor access"). A classroom lock, not security | [ ] | [ ] | |
| E5 | P5-8 table 6; P5-8 value | BATCHES, "Students per display", "Hours per pair" | 2 students per display; hours per pair not set. Nothing enforced unless entered (`docs/INSTRUCTOR-MANUAL.md`, section 2) | [ ] | [ ] | |
| E6 | P5-8 table 6; P5-8 try 7 | Station, CLASSROOM, "Targets on a display, while the exercise runs": alter a target, add one, remove one | Each written to the record as an instructor event; the trainees are not told | [ ] | [ ] | |
| E7 | P5-8 table 6; P5-8 try 9 | Open a second display (tab or PC with `npm run serve`); station, CLASSROOM | It appears with a small picture; pause, run, message and faults work; "Watch" shows its picture | [ ] | [ ] | |
| E8 | P5-8 table 7; P5-8 try 8 | Station, RECORDS: open a record | True-motion replay with a slider (0.25x to 60x), event log, result, CSV, report to print or save as PDF | [ ] | [ ] | |
| E9 | P5-8 table 8 (merged with "not built: ECDIS") | None | ECDIS removed: separate course; code in `archive/ecdis-trainer/`, not part of the simulator. Acceptable? | [ ] | [ ] | |
| E10 | P5-8 table 8; P5-8 try 11 | RADAR key to standby | The picture stops and the ARPA drops all targets | [ ] | [ ] | |
| E11 | P5-8 table 8 | None | Speed test with 25 targets (tests). Fit for your class sizes? | [ ] | [ ] | |

### E.2 Exercises to try

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| E12 | P5-8 try 2 | Exercise 1: acquire the three ships, wait until steady, answer, Finish | Each item marked against the real situation; debrief questions. Answers read correctly off a steady track are accepted | [ ] | [ ] | |
| E13 | P5-8 try 3 | Exercise 6: try a 40° turn, then 50° | 40° clears Ship Q but passes Ship R inside 2 NM; 50° or more clears all | [ ] | [ ] | |
| E14 | P5-8 try 4 | Exercise 8; the station shows the script log | Gyro error +4° comes in from 5 min; heading differs from the course steered; the fishing boat is lost | [ ] | [ ] | |
| E15 | P5-8 try 5 | Exercise 9: starboard 50°; again port 50°; again 15°; again no action | Starboard 50° passes. Port 50° marked as a Rule 19(d) fault. 15° marked too small. No action fails | [ ] | [ ] | |
| E16 | P5-8 added | Station, CLASSROOM, "Start a LINKED exercise on all displays with the scenario loaded here"; or tick "Join the shared exercise" on a display | Every display loads at once; each own ship is a target on the others | [ ] | [ ] | |
| E17 | P5-8 added | Exercises 10 (parallel index and radar map) and 11 (SART) | Present and workable | [ ] | [ ] | |
| E18 | P5-8 added | PI / MAP: EBL 2, VRM 2, offset EBL, four index lines, navigation lines and saved maps, heading line off, off-centre; BAND X / S | All present | [ ] | [ ] | |
| E19 | P5-8 added | AIS LIST; AIS key | AIS targets shown and listed (see `docs/COMPLIANCE-MATRIX.md`) | [ ] | [ ] | |

### E.3 Placeholders to confirm (marking)

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| E20 | P5-8 values | Station, EXERCISES, "Scoring settings (placeholders)" | Answer tolerances in the ARPA and radar exercises: CPA 0.5 NM, TCPA 2 min, course 7°, speed 1.5 kn, range 0.5 NM; radar bearing / course to steer 3° (`src/train/session.ts`, `PLACEHOLDER_SCORING`). Note: the ROC tolerances of C8 are separate fields, beginning "ROC" | [ ] | [ ] | |
| E21 | P5-8 values | As E20; exercises 7, 8, 26, 33 | Gyro error 1°; drift / log 0.7 kn; set 15° | [ ] | [ ] | |
| E22 | P5-8 values | As E20 | Points: question 10, action 10, safety outcome 20 | [ ] | [ ] | |
| E23 | P5-8 values; P5-8 Q2 (merged) | As E20, "Pass mark % (blank = none)" | No pass mark set: scores without pass or fail. What is the marking scheme and pass mark? | [ ] | [ ] | |
| E24 | P5-8 values | Exercises 6, 9, 25, 26, 32 | "Large enough" action: turn of 30° or speed cut to 50% (textbook guidance for Rule 8) | [ ] | [ ] | |
| E25 | P5-8 values | Exercise sheets | Safe passing distance 2 NM in exercises 5, 6 and 9; 1 NM or 0.5 NM in most others. Exercises 11 and 29 use 0.2 NM (`src/train/radar-exercises.ts`, `src/train/nav-exercises.ts`) | [ ] | [ ] | |
| E26 | P5-8 values | Station, RECORDS | Records kept on one computer: newest 60 with replay (and up to 300 older in short: `docs/INSTRUCTOR-MANUAL.md`, section 8) | [ ] | [ ] | |
| E27 | P5-8 values | Exercise list | Exercise titles, traffic, questions and debrief questions written from the usual ARPA course sequence, not the academy's sheets | [ ] | [ ] | |
| E28 | Manual 9b | Exercises 27 to 33, each once | Route 0.25 NM; TSS at most 30 s in the zone or against the flow; MOB key within 30 s, back within 0.1 NM at 5 kn or less; safe speed 8 kn within 8 min; timed test 8 min; ship that keeps coming 1 NM, a further 20° or speed to 60% within 6 min; tide track 0.4 NM, height 0.3 m (`src/train/nav-exercises.ts`, `NAV_LIMITS`). Are the tasks and questions right? | [ ] | [ ] | |
| E29 | Manual 9a | Exercises 22 to 26, each once | Set-up limits; land 1 NM (23); track 0.25 NM and anchor within 0.3 NM (24); 1 NM passing (25, 26). Are the tasks and questions right? | [ ] | [ ] | |
| E30 | Manual 9 | Station, EXERCISES, "Marking sheets"; "Exercise sheets"; finish an exercise and read "How you will be assessed" | The marking sheet, the exercise sheet and the screen give the same items and limits | [ ] | [ ] | |
| E31 | Manual 6a | Station, CLASSROOM, "Observe" on a display's card | Twelve observation checklist items with standards (a proposal, not from a syllabus: `src/train/marking.ts`, `DEFAULT_OBSERVATION_ITEMS`; `src/train/assess.ts`). Are they the right things to judge? | [ ] | [ ] | |
| E32 | Manual 10 | Station, EXERCISES, "Self-test of the exercises", "Run self-test" | Careful robot 100%, wrong robot rejected, idle robot not credited. It does not check that the answer key is good seamanship | [ ] | [ ] | |

### E.4 Limits stated in phases 5 to 8

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| E33 | P5-8 not built; P5-8 Q3 | Station, RECORDS, "Keeping the records" | The sheet says no server database or accounts. **Changed since the sheet:** the classroom server can keep records, with instructor accounts, audit log and backups (`docs/INSTRUCTOR-MANUAL.md`, section 8). Without the server, records stay in each browser. Is one computer per display enough? | [ ] | [ ] | |
| E34 | P5-8 not built | None | No real security: PIN, station key and passwords travel unencrypted. Classroom network only | [ ] | [ ] | |
| E35 | P5-8 not built | ROC exercises; station RECORDS | The sheet says ROC marks are not in the score table. **Changed since the sheet:** ROC exercises give points and count in an examination (`src/train/roc-score.ts`). ROC assignments shown but not enforced | [ ] | [ ] | |
| E36 | P5-8 not built | None | From the textbook review, not done: second-trace echoes, Racon and SART responses, check of detection ranges against the book's table. **Changed since the sheet:** PAD (D58), second-trace echoes (B25), racon and SART (exercise 11) now exist. Detection ranges: see B6 to B9 | [ ] | [ ] | |
| E37 | P5-8 not built | Run a class on separate PCs | Tested in an automated browser and with separate browsers on one computer, not on separate PCs (`docs/INSTRUCTOR-MANUAL.md`, section 7) | [ ] | [ ] | |

### E.5 The institute's exercise list (exercise coverage)

`docs/EXERCISE-COVERAGE.md`: 171 exercises in ten modules; 152 could be done, 18 in part, 1 not.
The items below were built on 18 Nov 2026. "Supported" means the situation can be set up and worked,
not that each item is marked.

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| E38 | Cov. 10 | RADAR tab: PRF beside the pulse length | Auto, 600, 1000, 1500, 3000 a second. A lower PRF weakens echoes and moves second-trace echoes; a rate the pulse cannot keep is not offered | [ ] | [ ] | |
| E39 | Cov. 43 | ROC position fixing: "Use for the fix", range only | A fix from two or more range circles, with the angle of cut | [ ] | [ ] | |
| E40 | Cov. 44 | As E39, bearing only | A fix from lines of bearing; readings at different times run on (running fix) | [ ] | [ ] | |
| E41 | Cov. 52 | PI / MAP, "Route: add waypoints"; exercise 27 | Next waypoint, bearing, distance and XTD in the EBL / CURSOR panel; marked in exercise 27 | [ ] | [ ] | |
| E42 | Cov. 54; Cov. "still limited" no chart (merged) | PI / MAP: charted coastline; outline sheet; area map (four real areas) | Still no chart. Coastline, outline sheet, approximate depths (ETOPO 2022), OpenStreetMap marks. Not charted data. Enough for the course? | [ ] | [ ] | |
| E43 | Cov. 71 | Exercise 30 | Three questions on rules 6 and 19; speed down after the visibility closes; 8 kn is a placeholder | [ ] | [ ] | |
| E44 | Cov. 113 | False echoes scenario; Acquire a multiple echo | Multiple, side-lobe and indirect echoes can be acquired; quay mirror images and power-line echoes cannot | [ ] | [ ] | |
| E45 | Cov. 118 | MENU, WEATHER, interference; RADAR tab, interference rejection off and on | Interference gives the tracker false plots unless interference rejection is on | [ ] | [ ] | |
| E46 | Cov. 139, 152 | Exercise 28 | Straight separation scheme drawn with flow arrows; time with the flow, crossing, against, in the zone measured; 45° and 135° limits are placeholders | [ ] | [ ] | |
| E47 | Cov. 144, 146 | Exercise 29; MOB key; PI / MAP, search pattern from the MOB mark | MOB marks the position; expanding square or sector search laid as a route. A person in the water gives no echo | [ ] | [ ] | |
| E48 | Cov. 157 | Station, CLASSROOM, random traffic: number, close-quarters number, ring, seed | Same seed gives the same ships. Placed without regard to land | [ ] | [ ] | |
| E49 | Cov. 158 to 161 | Station, CLASSROOM, "Targets on a display, while the exercise runs" | Alter, add, remove a vessel on a trainee's display during the exercise; programmed tracks typed as bearing / range | [ ] | [ ] | |
| E50 | Cov. 163 | Station, CLASSROOM, "Set this weather"; "Send the weather to" one display | Sea state, rain and intensity, propagation, interference, wind and current to all or one display | [ ] | [ ] | |
| E51 | Cov. 164, 165 | Station, EXERCISES, Scoring settings, "Time limit for the exercise"; exercise 31 | Time limit on any marked exercise (not ROC); time left shown; exercise 31 has its own 8 min | [ ] | [ ] | |
| E52 | Cov. 170, 171 | Station, EXERCISES, Examinations: start the ROC and the ARPA examination | A list of exercises worked one after another, one result sheet. Proposed parts: ROC 22, ROC plotting, 13, 15, ROC position fixing, 10; ARPA 22, 23, 24, 1, 5, one or more for each demonstration item of DGS Circular 5/2004 (`src/train/marking.ts`, `DEFAULT_EXAMS`). A proposal only | [ ] | [ ] | |
| E53 | Cov. "still limited" | Station, CLASSROOM, "Back 2 min" / "Back 5 min" on a card; MENU, WEATHER, "Visibility" | Programmed tracks and taking a display back in time now exist (not in ROC exercises). No view out of the window: visibility is told in words and a look-out reports vessels | [ ] | [ ] | |
| E54 | Cov. "still limited" | Exercise 28; scenario editor | Separation schemes are straight and set in a scenario file; the editor does not draw one; no real scheme in the simulator | [ ] | [ ] | |
| E55 | Cov. "read this first" | Overall | Many items (fog, night, fishing traffic, target swap and others) are set up by the instructor and judged by the instructor, not marked. Acceptable for the institute's exercise list? | [ ] | [ ] | |

---

## Section F. Syllabus mapping

Source: `docs/SYLLABUS-MATRIX.md` (draft of 13 Nov 2026, not reviewed by an instructor). For each
row, open the named exercise sheets (station, EXERCISES, "Exercise sheets"), run the exercise if
needed, and judge whether the exercises cover the item and whether the way it is marked is right.
Q: a question checked within a tolerance. A: an action seen done. O: an outcome judged at the end.
Assessor: not checked by the simulator. "ROC" means an exercise on the ROC tab.

Note: the matrix lists exercises 1 to 26 and says the ROC exercises give no score. Exercises 27 to
33 have since been added and the ROC exercises now give points; their syllabus references are in
`src/train/marking.ts`, `SYLLABUS_REFS` (rows F80 to F86).

### F.1 STCW Table A-II/1, column 2

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F1 | SM 1 | Exercises 22, 25, 11; free practice (ducting, rain, sea state, X and S band) | Radar performance and accuracy. 22 A, O; 25 Q; 11 Q. Gap: detection ranges of ship types are estimates | [ ] | [ ] | |
| F2 | SM 1 | Exercises 22, 1 | Setting up and maintaining displays. 22 A, O, Q; 1 A | [ ] | [ ] | |
| F3 | SM 1 | Exercise 11; False echoes scenario | Misleading information: false echoes, sea return, racons, SARTs. 11 Q, O. Gap: false echoes and sea return not marked | [ ] | [ ] | |
| F4 | SM 1 | Exercises 1, 2, 5, 11, 12 to 21, 23, 25, 26; ROC plotting | Range and bearing; course and speed of other ships; CPA and TCPA. Q | [ ] | [ ] | |
| F5 | SM 1 | Exercises 3, 6, 9, 12 to 21, 25 | Critical echoes; other ships' changes; effect of own changes. Q; A (6); O | [ ] | [ ] | |
| F6 | SM 1 | Exercises 6, 9, 12 to 21, 25, 26; ROC heavy traffic | Applying the collision regulations. O | [ ] | [ ] | |
| F7 | SM 1 | Exercises 12 to 21, 2; ROC plotting | Plotting; relative and true motion. Q, O. Gap: no true-motion plot | [ ] | [ ] | |
| F8 | SM 1 | Exercises 10, 24 | Parallel indexing. A, O, Q | [ ] | [ ] | |
| F9 | SM 1 | Exercises 8, 23 | ARPA types, display, standards, over-reliance. Q. Mostly theory | [ ] | [ ] | |
| F10 | SM 1 | Exercises 1, 3, 8 | ARPA accuracy, tracking limits, processing delays. A, Q | [ ] | [ ] | |
| F11 | SM 1 | Exercises 4, 5, 8, 24 | Operational warnings and system tests. A, Q | [ ] | [ ] | |
| F12 | SM 1 | Exercises 1, 4 | Acquisition methods and limits. A, Q | [ ] | [ ] | |
| F13 | SM 1 | Exercises 2, 7, 26 | True and relative vectors; graphics; danger areas. A, Q. Gap: PPC and PAD not marked | [ ] | [ ] | |
| F14 | SM 1 | Exercises 4, 6, 9, 25 | Deriving information; critical echoes; exclusion areas; trial manoeuvres. A, Q, O | [ ] | [ ] | |

### F.2 STCW Table A-II/1, column 4

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F15 | SM 1 | Q items in every exercise | Information correctly interpreted. Gap: tolerances are placeholders | [ ] | [ ] | |
| F16 | SM 1 | Exercises with O items | Avoiding action follows the regulations: passing distance; Rule 8 size; Rule 19(d); no port turn in plotting | [ ] | [ ] | |
| F17 | SM 1 | Exercises 12 to 21 | Timely decisions: plotting only (not before 12 min). Gap: elsewhere timing is for the assessor | [ ] | [ ] | |
| F18 | SM 1 | Exercises 10, 23, 24 | Changes keep the ship safe: track kept, off the land, anchored, passing distance. Gap: resuming course not checked | [ ] | [ ] | |
| F19 | SM 1 | VHF/SIGNAL | Communication: not checked; assessor | [ ] | [ ] | |
| F20 | SM 1 | VHF/SIGNAL, whistle signals | Manoeuvring signals: the matrix says not checked and sound signals not simulated. **Changed since the matrix:** whistle and fog signals exist, and exercise 32 marks five short blasts (`src/train/nav-exercises.ts`) | [ ] | [ ] | |

### F.3 Model Course 1.07, course outline

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F21 | SM 2, 1.1 | Lecture; demonstrate controls | Principles; practical 1-1. Assessor. Installation not simulated | [ ] | [ ] | |
| F22 | SM 2, 1.2, 1.3 | Lecture | Magnetic safe distances; radiation hazards. Assessor | [ ] | [ ] | |
| F23 | SM 2, 1.4 | Exercises 22, 11; free practice | Equipment factors. A (22), Q (11). Pulse length and beamwidth not marked | [ ] | [ ] | |
| F24 | SM 2, 1.5 | Exercise 25; free practice | External factors. Q (25) | [ ] | [ ] | |
| F25 | SM 2, 1.6 | Any scenario; False echoes | Shadow sectors, false echoes. Not marked (gap) | [ ] | [ ] | |
| F26 | SM 2, 1.7 | Lecture | Performance standards. Assessor | [ ] | [ ] | |
| F27 | SM 2, 2.1, 2-1 | Exercise 22 | Best picture. A, O, Q | [ ] | [ ] | |
| F28 | SM 2, 2.2 | Exercises 11, 23; ROC position fixing | Range and bearing measurement. Q | [ ] | [ ] | |
| F29 | SM 2, 3.1, 3-1 | Exercise 23; ROC position fixing; ROC set and drift | Radar position fixing. Q; O | [ ] | [ ] | |
| F30 | SM 2, 3.2 | Exercise 11 | Racons and SARTs. Q, O | [ ] | [ ] | |
| F31 | SM 2, 3.3, 3-2 | Exercises 10, 24; ROC blind pilotage | Parallel index. A, O, Q | [ ] | [ ] | |
| F32 | SM 2, 3.4, 3-3 | Exercise 10; ROC clearing range | Radar maps, navigation lines, routes. A (10). **Changed since the matrix:** routes built and marked in exercise 27 | [ ] | [ ] | |
| F33 | SM 2, 3.5 | None | Electronic chart overlay: not built (no ECDIS) | [ ] | [ ] | |
| F34 | SM 2, 4.1 to 4.3, 4-1 | Exercises 12 to 21; ROC plotting | Relative motion triangle; course, speed, aspect; CPA, TCPA. Q. The matrix says aspect not asked; **changed since:** aspect is asked in the ROC plotting exercise (`src/train/roc-score.ts`), not in 12 to 21 | [ ] | [ ] | |
| F35 | SM 2, 4.4, 4-2, 4-3 | Exercises 12 to 21, 6 | Own changes of course and speed. O, A, Q | [ ] | [ ] | |
| F36 | SM 2, 4.5, 4-4 | Exercises 12 to 21 | Plotting report. Q. No separate report form | [ ] | [ ] | |
| F37 | SM 2, 5.1 to 5.7 | Exercises 1 to 5, 8 | ARPA/TT and AIS characteristics. A, Q. AIS: no marked exercise | [ ] | [ ] | |
| F38 | SM 2, 6.1 | Exercises 1, 2 | Setting up the ARPA. A | [ ] | [ ] | |
| F39 | SM 2, 6.2 | Free practice | Setting up AIS. Not marked (gap) | [ ] | [ ] | |
| F40 | SM 2, 6.3 | Exercises 1, 2, 5, 7, 25, 26 | Target information. Q | [ ] | [ ] | |
| F41 | SM 2, 6.4 | Exercises 2, 3, 7, 26 | Errors of interpretation. Q | [ ] | [ ] | |
| F42 | SM 2, 6.5 | Exercises 8, 23 | Causes of errors in data. Q | [ ] | [ ] | |
| F43 | SM 2, 6.6 | Exercise 8 | System tests. A. Checking against a manual plot not marked | [ ] | [ ] | |
| F44 | SM 2, 6.7 | Exercises 8, 23 | Over-reliance. Q | [ ] | [ ] | |
| F45 | SM 2, 5 and 6-1 | Exercises 1 to 9, 24, 26 | Practical: ARPA/TT and AIS. A, Q, O. AIS not marked | [ ] | [ ] | |
| F46 | SM 2, 7.1 | Exercises 9, 25 | Proper use of radar information. Q, O | [ ] | [ ] | |
| F47 | SM 2, 7.2 | Exercise 30 | Safe speed. The matrix says none; **changed since:** marked in exercise 30 (SM section 6, item 5) | [ ] | [ ] | |
| F48 | SM 2, 7.3 | Exercises 1, 12 to 21 | Systematic observation. A, O | [ ] | [ ] | |
| F49 | SM 2, 7.4 | Exercises 6, 9, 12 to 21, 25, 26; ROC heavy traffic | Avoiding action under the regulations. O | [ ] | [ ] | |
| F50 | SM 2, 7.5 | Lecture | When to use radar. Assessor | [ ] | [ ] | |
| F51 | SM 2, 7-1 | Exercises 6, 9, 25, 26 | Ship handling for collision avoidance. O | [ ] | [ ] | |

### F.4 DG Shipping Training Circular 5 of 2004

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F52 | SM 3 topics | Exercises 1 to 4, 8 | Describing ARPA (vectors, graphics, PPC, PAD, standards, acquisition, tracking, delays). A, Q. PPC and PAD not marked | [ ] | [ ] | |
| F53 | SM 3 topics | Exercises 1, 4, 7, 26 | Stabilisation modes; acquisition and exclusion areas. A | [ ] | [ ] | |
| F54 | SM 3 topics | Exercises 2, 6 | True and relative modes with trial manoeuvre. A, Q | [ ] | [ ] | |
| F55 | SM 3 topics | Exercises 2, 7, 26 | Errors of interpretation. Q | [ ] | [ ] | |
| F56 | SM 3 topics | Exercise 8 | Errors in displayed data. Q. Ship's motion: free practice only | [ ] | [ ] | |
| F57 | SM 3 topics | Exercises 8, 23 | System tests and malfunction. A, Q | [ ] | [ ] | |
| F58 | SM 3 topics | Exercise 8 | Over-reliance. Q | [ ] | [ ] | |
| F59 | SM 3 topics | Exercises 1, 5, 25, 26 | CPA, TCPA, course and speed. Q | [ ] | [ ] | |
| F60 | SM 3 topics | Exercises 6, 9, 25, 26 | Avoiding close quarters, then resuming. O. Resuming not checked | [ ] | [ ] | |
| F61 | SM 3 topics | None | The circular's hours differ between its annexures (33 against about 41). Which applies? | [ ] | [ ] | |
| F62 | SM 3 assessment | None | Objective (theory) test: outside the simulator | [ ] | [ ] | |
| F63 | SM 3 assessment | Exercises 12 to 21; ROC plotting | Manual plotting test. Q, O | [ ] | [ ] | |
| F64 | SM 3 assessment | Exercise 22 | Demonstration: display set-up. A, O, Q | [ ] | [ ] | |
| F65 | SM 3 assessment | Exercise 23; ROC position fixing | Demonstration: own ship's position. Q, O | [ ] | [ ] | |
| F66 | SM 3 assessment | Exercises 10, 24 | Demonstration: parallel indexing. A, O, Q | [ ] | [ ] | |
| F67 | SM 3 assessment | Exercises 1, 2, 5, 26 | Demonstration: target information from the ARPA. Q | [ ] | [ ] | |
| F68 | SM 3 assessment | None | Oral: ARPA and regulations. Assessor | [ ] | [ ] | |
| F69 | SM 3 assessment | Section F.1 | ROSC based on STCW A-II/1, practicals and oral | [ ] | [ ] | |
| F70 | SM 3 assessment | None | Simulator type approved or accepted by DG Shipping; own-ship cubicles; at most three trainees per display. Not a software matter; approval not held | [ ] | [ ] | |

### F.5 Model Course 1.07 Part E: ten-task plotting and simulation checklist

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F71 | SM 4 task 1 | Exercises 12 to 21; ROC plotting | Relative plot: CPA, TCPA, course, speed, aspect. Q. Aspect: ROC plotting only (see F34) | [ ] | [ ] | |
| F72 | SM 4 task 2 | Exercise 3 | Plot after the target alters. Q. No manual plotting exercise has a target that alters | [ ] | [ ] | |
| F73 | SM 4 task 3 | Exercises 12 to 21 | Plot after own ship alters. O. New CPA and TCPA not asked | [ ] | [ ] | |
| F74 | SM 4 task 4 | Exercises 12 to 21; 6 | Action needed for a given CPA. O; Q (6) | [ ] | [ ] | |
| F75 | SM 4 task 5 | None | True plotting. Gap | [ ] | [ ] | |
| F76 | SM 4 tasks 6 and 9 | Exercises 22, 25 | Switching on; adjusting to conditions. A, O, Q. Change of conditions (rain in 25) not marked as an action | [ ] | [ ] | |
| F77 | SM 4 tasks 7 and 8 | Exercises 2, 7, 26; 1, 4, 5 | Stabilisation, orientation, vectors, trails; managing targets. A, Q. AIS not marked | [ ] | [ ] | |
| F78 | SM 4 task 10 | Exercises 6, 9, 12 to 21, 25, 26 | Manoeuvring by accepted practice. O. Timing: see F17 | [ ] | [ ] | |
| F79 | SM 4, 34-item list | Exercises as grouped in the matrix | Items 1-6, 34 not simulated; 7 in 22; 8-17 present, not marked one by one (no manual set and drift input); 18-22, 24, 25 in 1 to 6; 23 AIS no marked exercise; 26-28 in 10 and 24; 29-31 navigation lines and marks only (routes since exercise 27); 32 shadow sectors not marked; 33 in 22. Agree with this grouping? | [ ] | [ ] | |

### F.6 Exercise index (per exercise)

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F80 | SM 5 | Exercise sheets 1 to 9 | Each sheet's STCW, MC 1.07 and DGS references (as in SM section 5 and `SYLLABUS_REFS`) | [ ] | [ ] | |
| F81 | SM 5 | Exercise sheets 10, 11, 22 to 26 | As F80 | [ ] | [ ] | |
| F82 | SM 5 | Exercise sheets 12 to 21 | Plotting; CPA and TCPA; regulations; MC 1.07 4.1-4.5, 7.4; DGS manual plotting test | [ ] | [ ] | |
| F83 | SM 5 | ROC sheets | Plotting 4.1-4.3; fixing 3.1; set and drift 3.1; clearing 3.4; pilotage 3.3; traffic 7.4 | [ ] | [ ] | |
| F84 | `SYLLABUS_REFS` | Exercise sheets 27, 33 | Not in the matrix. 27: MC 1.07 3.3, 3.4. 33: 3.3, 3.4; DGS set and drift | [ ] | [ ] | |
| F85 | `SYLLABUS_REFS` | Exercise sheets 28, 29, 30 | Not in the matrix. 28: 7.1, 7.4. 29: 3.2. 30: 1.5, 7.2 | [ ] | [ ] | |
| F86 | `SYLLABUS_REFS` | Exercise sheets 31, 32 | Not in the matrix. 31: 5.5, 6.1, 6.3. 32: 6.7, 7.1, 7.4 | [ ] | [ ] | |

### F.7 Gaps (matrix section 6, as proposed)

| No. | Source | Do on the simulator | Look for | Agrees | Does not agree | Comment |
|---|---|---|---|---|---|---|
| F87 | SM 6.1 | None | All tolerances, points and pass marks are placeholders; the institute sets them (form 17) | [ ] | [ ] | |
| F88 | SM 6.2 | AIS LIST | AIS not marked anywhere; an exercise needs writing | [ ] | [ ] | |
| F89 | SM 6.3 | None | Timing judged only in plotting; resuming course not checked | [ ] | [ ] | |
| F90 | SM 6.4 | None | False echoes, sea return and shadow sectors simulated but not marked | [ ] | [ ] | |
| F91 | SM 6.6 | None | Manual plotting: no altering target, no true plot; aspect only in ROC plotting | [ ] | [ ] | |
| F92 | SM 6.7 | DANGER | PPC and PAD built, not marked | [ ] | [ ] | |
| F93 | SM 6.8 | None | No manual set and drift input; no chart overlay | [ ] | [ ] | |
| F94 | SM 6.9 | None | Outside the simulator: theory, oral, installation, log book, communications. (Sound signals now exist: F20) | [ ] | [ ] | |
| F95 | SM 6 | None | Is the order of importance of the gaps right? (Item 5, safe speed, is closed: F47) | [ ] | [ ] | |

---

## Problem log

| No. | Item | Date and time | Display / station | Exercise or scenario | What happened | Record or screenshot kept |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |
| 6 | | | | | | |

---

## Sign-off

**Summary of the review**

| | Number |
|---|---|
| Items reviewed (of 289: A 14, B 29, C 30, D 66, E 55, F 95) | |
| Agrees | |
| Does not agree | |
| Not judged | |

**Overall opinion.** Tick one.

- [ ] The simulator's behaviour and the syllabus mapping are fit for training in the ROC and ARPA
  courses, without conditions.
- [ ] Fit for training, with the conditions below.
- [ ] Not yet fit for training. The items that must change first are listed below.

**Conditions, or items that must change first** (item numbers and what is needed):

|   |
|---|
| |
| |
| |
| |

**Further remarks:**

|   |
|---|
| |
| |

**Declaration.** I have worked through this workbook on version ______________ of the ROC / ARPA radar
simulator. The ticks and comments are my own professional opinion as a radar instructor. I understand
that this workbook is evidence for DNV-ST-0033 2.1.1.1 to 2.1.1.3 and 2.1.9 and for the DG Shipping
inspection, and that it is not a certificate or an approval.

| | |
|---|---|
| Name | |
| Certificate of competency | |
| Signature | |
| Date | |
| Place | |

**Received by the institute**

| | |
|---|---|
| Name and position | |
| Signature | |
| Date | |
