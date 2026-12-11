# Lesson plans: ROC and ARPA lectures

| Field | Entry |
|---|---|
| Title | Lesson plans for the lectures of the ROC course (R1 to R6) and the ARPA course (L1 to L7) |
| Institute | [Institute name] |
| Document no. | RSIM-LP-05 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT — for review and approval by the institute |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

**Read this first.** These are draft lesson plans for a training course. They are not approved by
DG Shipping or by anyone else. The simulator is a training tool. It is not certified, not type
approved and not fit for navigation. Every tolerance, limit and pass mark in the simulator's
exercises is a placeholder until the institute sets its own (`docs/SYLLABUS-MATRIX.md`, section 6).
The syllabus references below come from the project's draft syllabus matrix, which no instructor
has reviewed yet. The faculty must check each plan, each reference and each figure before use.

## Contents

- [How to use these plans](#how-to-use-these-plans)
- [Lecture list](#lecture-list)
- [Setting up the demonstrations](#setting-up-the-demonstrations)
- ROC course: [R1](#r1-radar-principles-and-controls-setting-up-for-best-picture) ·
  [R2](#r2-radar-picture-interpretation-false-echoes-clutter-shadow-sectors-detection) ·
  [R3](#r3-relative-motion-and-the-plotting-triangle) ·
  [R4](#r4-cpatcpa-true-course-and-speed-from-the-plot-set-and-drift) ·
  [R5](#r5-position-fixing-parallel-indexing-clearing-ranges-blind-pilotage) ·
  [R6](#r6-radar-and-the-collision-regulations-in-restricted-visibility)
- ARPA course: [L1](#l1-arpa-principles-and-performance-standards) ·
  [L2](#l2-acquisition-and-tracking-capabilities-and-limitations) ·
  [L3](#l3-display-of-arpa-information-vectors-past-positions-ppcpad-stabilisation) ·
  [L4](#l4-trial-manoeuvre-and-operational-alarms) ·
  [L5](#l5-errors-of-interpretation-and-of-displayed-data-over-reliance-on-arpa) ·
  [L6](#l6-ais-on-the-radar-display-system-tests-and-malfunctions) ·
  [L7](#l7-arpa-and-the-collision-regulations-close-quarters-situations-avoiding-action-resuming-course-and-speed)
- [Annex A: figures quoted, and where they come from](#annex-a-figures-quoted-and-where-they-come-from)
- [Annex B: points for the institute to decide](#annex-b-points-for-the-institute-to-decide)

## How to use these plans

- **Durations.** Each ARPA lecture is 60 minutes. The ARPA course has 7 lecture hours, as the
  project records DG Shipping Training Circular 5 of 2004 (33 hours: 7 lecture, 23 simulator,
  3 review and assessment; `docs/STANDARD-GAP-ANALYSIS.md`). The ROC lecture hours are not in the
  project's documents. Each ROC lecture is proposed at 60 minutes, and each stage's minutes follow its suggested
  share of the time. The institute confirms or changes these.
- **Conventions.** As in the simulator: ranges in nautical miles (NM), speeds in knots (kn), times
  in minutes, bearings and courses in degrees true unless marked relative.
- **Standards.** The IMO resolutions, IEC standards and COLREG rules are cited by number and
  paragraph. Their text is not copied here. Rules are described in our own words. Instructors
  should have the texts at hand.
- **Textbooks.** Topics follow the book checks in `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` and
  `docs/BOOK-CHECK-PUB1310.md`. No textbook text is copied. The institute adds its own reading list.
- **Assessment.** Each plan names the kinds of question that test it. The questions themselves are
  in `docs/course/04-QUESTION-BANK.md`.
- **Lecture, then simulator.** These are lectures. The demonstrations are short and done by the
  instructor. The trainees do the exercises themselves in the simulator sessions that follow.

### Abbreviations

| Abbreviation | Meaning |
|---|---|
| A-II/1 | STCW Code, Table A-II/1, competence "use of radar and ARPA to maintain safety of navigation" |
| MC 1.07 | IMO Model Course 1.07, Radar navigation at operational level (2017), course outline topic number |
| DGS 5/2004 | DG Shipping Training Circular No. 5 of 2004 (ARPA course annexures and ROSC) |
| A.823 | IMO resolution A.823(19), performance standards for ARPA |
| MSC.192 | IMO resolution MSC.192(79), revised performance standards for radar equipment |
| IEC 62388 | Shipborne radar: performance requirements, methods of testing (2013) |
| IEC 62288 | Presentation of navigation-related information on shipborne displays (2014) |
| COLREG | International Regulations for Preventing Collisions at Sea, 1972, as amended |
| TT | Target tracking (the MSC.192 name for the ARPA function) |
| CPA / TCPA | Closest point of approach / time to CPA |
| BCR / BCT | Bow crossing range / bow crossing time |
| PPC / PAD | Point of possible collision / predicted area of danger |

## Lecture list

| No. | Title | Duration |
|---|---|---|
| R1 | Radar principles and controls (setting up for best picture) | 60 (proposed) |
| R2 | Radar picture interpretation: false echoes, clutter, shadow sectors, detection | 60 (proposed) |
| R3 | Relative motion and the plotting triangle | 60 (proposed) |
| R4 | CPA/TCPA, true course and speed from the plot, set and drift | 60 (proposed) |
| R5 | Position fixing, parallel indexing, clearing ranges, blind pilotage | 60 (proposed) |
| R6 | Radar and the collision regulations in restricted visibility | 60 (proposed) |
| L1 | ARPA principles and performance standards | 60 |
| L2 | Acquisition and tracking, capabilities and limitations | 60 |
| L3 | Display of ARPA information: vectors, past positions, PPC/PAD, stabilisation | 60 |
| L4 | Trial manoeuvre and operational alarms | 60 |
| L5 | Errors of interpretation and of displayed data; over-reliance on ARPA | 60 |
| L6 | AIS on the radar display; system tests and malfunctions | 60 |
| L7 | ARPA and the collision regulations: close-quarters situations, avoiding action, resuming course and speed | 60 |

The ARPA lecture numbers and titles are to be reconciled with the lecture table in
`docs/course/02-ARPA-COURSE-MANUAL.md`.

## Setting up the demonstrations

Two ways to show the simulator in a lecture. Both run on the instructor's PC and can be shown on
the classroom projector.

1. **The instructor station's own radar.** Open `radar-simulator.html#instructor`, tab OWN RADAR.
   It is a full radar display, like a trainee's (`docs/INSTRUCTOR-MANUAL.md`, section 1). Load a
   free-practice scenario with the SCENARIO key, or an exercise with ARPA EX or ROC EX. Faults are
   under MENU, FAULTS; weather under WEATHER. MENU, FAULTS, "Show truth" lists the real target
   behind each track, which is useful when showing tracking errors. MENU, INSTR, "Take exercise
   back 2 min" lets you repeat a moment.
2. **The robot student.** Open `radar-simulator.html#demo` in a second browser window
   (`docs/INSTRUCTOR-MANUAL.md`, section 10a). Choose an exercise from the ARPA EX list (1 to 33),
   a level (5 = Excellent works every item correctly; 1 to 4 make mistakes on purpose), a seed and
   a clock speed, then START. A yellow pointer marked ROBOT works the controls. The WHY panel shows
   the reason for each step, the rule behind it and the working with the numbers on the screen.
   **TEACH mode:** tick "TEACH: stop at each reason". The robot and the clock then stop at each
   reason and each mistake until NEXT is pressed (or Space, Enter or N). Use it to talk the class
   through each step. The same level and seed give the same mistakes, so a lesson can be rehearsed.
   The robot works only the ARPA EX list (exercises 1 to 33, which include the manual plotting
   exercises 12 to 21). It does not work the six exercises of the ROC tab. Its records are kept
   apart from the trainees' and never count in a trainee's file.

**Debrief features useful in a lecture** (`docs/INSTRUCTOR-MANUAL.md`, sections 8 and 8a). A robot
run, or an earlier class's record, can be opened at RECORDS: the replay of the tracks and the radar
picture, "Why" under each marked item, and the guided debrief in five steps. "The class on this
exercise" compares all attempts. Use a robot record (not a trainee's) when showing mistakes to a
class.

**What the robot is not.** It is not a model of how trainees learn or err. It answers with the
value the exercise checks against. Its mistakes are chosen for demonstration, not measured
(`docs/INSTRUCTOR-MANUAL.md`, section 10a). Say so to the class.

**Exercise numbers used in these plans** (from the simulator, v0.7.0):

| No. | Exercise |
|---|---|
| 1 | Setting up and manual acquisition |
| 2 | True and relative vectors, vector time |
| 3 | Past positions and a target's manoeuvre |
| 4 | Automatic acquisition, guard zones and exclusion areas |
| 5 | CPA/TCPA limits, alarms and bow crossing |
| 6 | Trial manoeuvre |
| 7 | Sea and ground stabilisation in a current |
| 8 | Sensor errors and ARPA limitations |
| 9 | Collision avoidance in restricted visibility |
| 10 | Parallel index navigation and radar map |
| 11 | Search and rescue: homing on a SART |
| 12 to 21 | Manual plotting 01 to 10 |
| 22 | Switching on and setting up the radar |
| 23 | Mumbai: radar fix with the GNSS failed |
| 24 | Goa: parallel index approach, anchoring and anchor watch |
| 25 | Kochi: collision avoidance in restricted visibility off a low coast |
| 26 | Gulf of Kutch: tidal stream, ground stabilisation and a meeting ship |
| 27 | Monitoring a planned route on the radar |
| 28 | Traffic separation scheme with dense traffic |
| 29 | Man overboard: the MOB mark, the turn back and a search pattern |
| 30 | Safe speed in restricted visibility |
| 31 | Timed test: acquire, assess and report |
| 32 | A ship that keeps coming |
| 33 | Tidal streams: course to steer from the tidal diamonds |
| ROC tab | Manual plotting: relative motion, CPA and TCPA · Position fixing by radar ranges and bearings · Set and drift from radar fixes · Clearing range from a charted object · Blind pilotage through a channel · Collision avoidance in heavy traffic |

**Free-practice scenarios used** (SCENARIO key): "Open sea traffic", "Coastal waters", "Search and
rescue (SART and racon)", "Second-trace echo (abnormal propagation)", "Heavy traffic (22 ships)",
"Ship types (n vessels)", "Traffic: 100 ships on programmed tracks", "False echoes: power line,
bridge and quay", "Approaches to Mumbai (real coastline)", "Approaches to Mormugao, Goa (real coast
and land)", "Approaches to Kochi (real coast and land)", "Gulf of Kutch: Mundra and Kandla (real
coast and land)". The real coastlines are OpenStreetMap data, about 250 m accuracy. They are not
charts.

---

# ROC course

## R1 Radar principles and controls (setting up for best picture)

| Item | Entry |
|---|---|
| Duration | 60 minutes (proposed) |
| STCW reference | A-II/1: radar performance, factors affecting performance and accuracy; setting up and maintaining displays |
| Course outline reference | MC 1.07 topics 1.1, 1.2, 1.3, 1.4, 1.7, 2.1, 2.2 and practical 2-1. DGS 5/2004 assessment: simulator demonstration of display set-up |
| Prerequisites | Basic chartwork; bearings and ranges; the trainee's own sea service experience of a bridge |

### Learning objectives

The trainee will be able to:

1. State how a radar measures range (echo time) and bearing (aerial direction), and work a range
   from an echo time.
2. Explain the effect of pulse length, beamwidth, PRF and aerial height on what the radar shows.
3. Compare X band and S band for detection in rain and sea, picture detail and SART response.
4. Work the radar horizon from aerial and target heights.
5. Name the safety points for radiation hazard and magnetic safe distance, and the purpose of the
   radar performance standard.
6. Switch on a radar and set it up for the best picture in the correct order, and check its
   performance with the performance monitor.
7. Measure range and bearing with VRM, EBL and cursor, and say which is the more accurate.

### Teaching aids

- Projector, whiteboard, radar control panel diagram of the institute's sets (if any).
- Instructor station, OWN RADAR: exercise 22 (Switching on and setting up the radar) for the
  live set-up; then scenario "Coastal waters" to show range scales, pulse length and band.
- Robot student, exercise 22, level 5 with TEACH on: it explains each step of the set-up. Then
  level 2 or 3 to show what a badly set picture costs.
- Exercise 22 sheet (EXERCISES, Exercise sheets) as a handout.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 3 (about 5%) | Why radar is the main collision-avoidance and coastal navigation aid. Objectives of the lesson. A badly set radar shows less than it can, and nothing warns you. |
| Development 1: principles | 12 (about 20%) | Pulse sent, echo received. Range = 150 × echo time (metres, time in microseconds). Bearing from the aerial's direction when the echo returns. The trace and the picture built scan by scan. |
| Development 2: equipment factors | 12 (about 20%) | Pulse length: short gives better range discrimination (about half the pulse length) and less clutter; long puts more energy on a target for long range. PRF and the longest range measured without ambiguity. Horizontal beamwidth widens echoes and limits bearing discrimination. Aerial height and the radar horizon: about 2.21 × (√h + √H) NM, heights in metres. X band: sharper picture, more affected by rain, the band a SART answers. S band: better in rain and sea. |
| Development 3: safety and standards | 6 (about 10%) | Radiation hazard near a transmitting aerial. Compass safe distance of radar units. MSC.192 sets minimum performance (for example range scales 0.25 to 24 NM, minimum range and range discrimination of 40 m, bearing discrimination of 2.5°). |
| Development 4: controls and set-up | 9 (about 15%) | Order of setting up: brilliance; sea and rain clutter to zero and signal processing off; gain to a light speckle of noise; tuning for the best picture (not by the meter alone); judge on a medium range scale; performance monitor; sea clutter last, as needed. Orientation (north-up, course-up, head-up), motion (relative, true), stabilisation (sea, ground). Range and bearing measurement: VRM and EBL; ranges are more accurate than bearings. |
| Demonstration | 9 (about 15%) | Exercise 22 on OWN RADAR, or the robot at level 5 with TEACH. Pause at gain and tuning. Then load "Coastal waters": change pulse length and band and show the difference. |
| Check of understanding | 6 (about 10%) | Questions below. |
| Summary | 3 (about 5%) | Set-up order. Ranges before bearings. The picture must be checked as conditions change. |

### Check of understanding

1. An echo returns 74 µs after the pulse. What is the range in NM? (About 11,100 m, about 6 NM.)
2. Why set gain with the clutter controls at zero?
3. Which band would you choose to see a small craft in heavy rain? Which to find a SART?
4. Aerial height 16 m, target height zero. Roughly how far is the radar horizon? (About 8.8 NM.)
5. Why is a radar range more accurate than a radar bearing?

### Common misconceptions to address

- "The tuning meter at maximum means the radar is tuned." Check the picture as well.
- "More gain is better." Too much gain fills the picture with noise and hides weak echoes.
- "AUTO clutter is always right." It is a compromise, as on a real set.
- "Radar sees anything above the horizon." Small, low or poorly reflecting targets may not show.
- "Head-up is fine for taking bearings." Head-up is unstabilised: bearings are relative and the
  picture smears as the ship yaws.

### Assessment link

Multiple-choice and short-answer questions on principles and controls; a calculation of range from
echo time and of the radar horizon; the practical set-up in exercise 22 (DGS 5/2004 simulator
demonstration: display set-up). See `docs/course/04-QUESTION-BANK.md`.

### References

- MSC.192(79), paragraphs 5.1 (bands), 5.4 and 5.5 (minimum range, discrimination), 5.7 (tuning,
  performance monitor), 5.10 (range scales), 5.12 to 5.18 (VRM, EBL, cursor), 5.19 to 5.22
  (stabilisation, presentation modes).
- IEC 62388:2013 (radar performance and test); IEC 62288:2014 (presentation, control and default
  settings).
- Simulator: `docs/USER-MANUAL.md`, sections 3 to 5; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`,
  chapters 1, 2 and 6 (radar horizon factor 2.21).

---

## R2 Radar picture interpretation: false echoes, clutter, shadow sectors, detection

| Item | Entry |
|---|---|
| Duration | 60 minutes (proposed) |
| STCW reference | A-II/1: factors affecting performance and accuracy; detecting misleading information, false echoes, sea return, racons and SARTs |
| Course outline reference | MC 1.07 topics 1.4, 1.5, 1.6, 3.2 |
| Prerequisites | R1 |

### Learning objectives

The trainee will be able to:

1. Describe sea clutter and rain clutter on the picture, and use the sea, rain and gain controls,
   pulse length and band to reduce them without losing targets.
2. Explain why a small target weaker than the clutter around it cannot be shown at any setting.
3. Recognise and explain multiple, side-lobe, indirect, second-trace and power-line echoes, mirror
   images and interference.
4. Explain shadow and blind sectors and their effect on detection.
5. Explain the effects of sub-refraction, super-refraction and ducting on detection range.
6. Recognise a racon, a ramark and a SART on the picture and say where the SART is.
7. List the factors that decide whether a target is detected (size, aspect, material, height,
   range, sea state, rain).

### Teaching aids

- Instructor station, OWN RADAR:
  - scenario "False echoes: power line, bridge and quay" (power-line echo, mirror image, indirect
    echo, bridge repeated beyond itself);
  - scenario "Second-trace echo (abnormal propagation)";
  - scenario "Search and rescue (SART and racon)", and exercise 11;
  - scenario "Ship types (n vessels)" for detection of different targets;
  - WEATHER: sea state, rain squall and intensity, refraction (sub- and super-refraction),
    ducting, interference from another radar.
- Robot student, exercise 11 (SART), level 5 with TEACH, to show how the SART line is read.
- Exercise 25 (Kochi: low coast and a fishing boat in a rain squall) as the trainees' follow-up.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 3 (about 5%) | Not every echo is a ship; not every ship gives an echo. |
| Development 1: detection | 9 (about 15%) | Target size, height, shape, material and aspect. Radar horizon. Small targets fade in a seaway: watch over several scans. |
| Development 2: clutter | 12 (about 20%) | Sea clutter: spiky, strongest close in and to windward, new on each scan; a real echo stays scan to scan. Sea control acts close to the ship; too much removes small targets. Rain clutter: woolly area; rain also weakens echoes beyond it, much more on X band than S band. A target weaker than the clutter cannot be shown: use S band, a shorter pulse, or wait. |
| Development 3: false echoes | 12 (about 20%) | Multiple echoes (equal spacing, same bearing). Side-lobe echoes (arc at the same range, close strong target). Indirect echoes (in a shadow sector, at the target's range). Mirror images behind a quay or bridge. Power line: one echo where the beam meets the cable at right angles, on a steady bearing, like a ship on a collision course. Second-trace echoes in ducting: move or vanish when the PRF changes. Interference: spirals or dots, removed by interference rejection. A false echo lies on land, in a shadow sector or square to a cable, and moves or vanishes when own ship alters. |
| Development 4: shadow sectors and propagation | 6 (about 10%) | Masts, funnels, cargo. A weak target in a shadow sector is lost; a strong one may show. Keep a blind sector diagram. Sub-refraction shortens detection; super-refraction and ducting lengthen it. |
| Development 5: racon, ramark, SART | 3 (about 5%) | Racon: Morse letter behind the echo. Ramark: line on the bearing. SART: 12 dots on X band only; the craft is at the dot nearest own ship; arcs then rings when very close. |
| Demonstration | 9 (about 15%) | Load "False echoes"; move own ship and alter course to show each false echo behave. Then "Second-trace echo" and change PRF. Then "Search and rescue" with X and S band. |
| Check of understanding | 3 (about 5%) | Questions below. |
| Summary | 3 (about 5%) | How to tell a false echo; clutter cannot be tuned away; SART position. |

### Check of understanding

1. An echo stays on a steady bearing and closes, under a charted power line. What is it?
2. Why can raising the sea clutter control cost you a small craft at 1 NM?
3. A SART shows as a line of dots. Where is the survival craft?
4. Why may a fishing boat inside a rain squall not show on X band?
5. How would you check whether an echo is a second-trace echo?

### Common misconceptions to address

- "If it is not on the radar, it is not there." Small craft, wooden boats and targets in clutter or
  in shadow sectors may not show.
- "The clutter controls make the targets stronger." They reduce everything close in.
- "A SART is at the far end of the line." It is at the near end.
- "A false echo always looks false." A power-line echo looks exactly like a ship on a collision
  course.

### Assessment link

Multiple-choice and picture-recognition questions (which echo is false, and why); short-answer
questions on clutter controls and detection factors; exercise 11 practical. See
`docs/course/04-QUESTION-BANK.md`.

### References

- MSC.192(79), paragraphs 5.3 (detection, clutter controls, racons and SARTs).
- IEC 62388:2013, clause 6 (detection) and Table 2 (detection ranges).
- Simulator: `docs/USER-MANUAL.md`, sections 5 and 7a; `docs/INSTRUCTOR-MANUAL.md`, section 3;
  `docs/RADAR-PICTURE.md`; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, chapter 3.

---

## R3 Relative motion and the plotting triangle

| Item | Entry |
|---|---|
| Duration | 60 minutes (proposed) |
| STCW reference | A-II/1: plotting techniques and relative and true motion concepts; range and bearing; course and speed of other ships |
| Course outline reference | MC 1.07 topics 4.1, 4.2, 4.3 and practical 4-1 |
| Prerequisites | R1; vector addition; chartwork with a plotting sheet |

### Learning objectives

The trainee will be able to:

1. Explain the difference between relative motion and true motion, and what a relative-motion
   radar shows of a fixed object, a ship on the same course and speed, and a ship stopped.
2. Plot a target from at least three timed observations of range and bearing, and recognise a
   steady relative track.
3. Construct the plotting triangle (own ship's vector, target's true vector, relative motion) from
   the plot and own ship's course and speed.
4. Find the relative course and speed, the target's true course and speed and its aspect.
5. Recognise risk of collision from a steady bearing with decreasing range.

### Teaching aids

- Plotting sheets, dividers, parallel rulers; a large plotting diagram on the board.
- Instructor station, OWN RADAR, ROC EX: "Manual plotting: relative motion, CPA and TCPA". Take
  three ranges and bearings at equal intervals with EBL 1 and VRM 1 while the class plots.
- Robot student, exercise 12 (Manual plotting 01), level 5 with TEACH: it plots from its own EBL and
  VRM readings and shows its working. Then level 2 to show a misread value and its effect.
- Scenario "Open sea traffic" with REL and TRUE trails to show the two motions side by side.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 3 (about 5%) | Echoes move on the radar by relative motion. The plot turns that into the other ship's real course and speed. |
| Development 1: relative motion | 9 (about 15%) | Own ship at the centre. A fixed object moves at own ship's speed on the reciprocal of own ship's course. A ship on the same course and speed does not move. Relative and true trails. |
| Development 2: plotting | 9 (about 15%) | Regular timed observations (for example every 3 or 6 minutes). Plot positions O and A. Steady bearing and decreasing range: risk of collision (COLREG Rule 7(d)). Several plots show whether the target is steady. |
| Development 3: the triangle | 15 (about 25%) | From O lay off own ship's course reversed for the distance run in the interval: point W. WO is own ship's vector, WA the target's true vector, OA the relative motion. Read the target's true course and speed from WA, and relative course and speed from OA. Aspect: angle from the target's heading to the line of sight to own ship, Red or Green. |
| Demonstration | 12 (about 20%) | Plot live from OWN RADAR with the class. Then the robot at exercise 12 with TEACH to check the class's answer. |
| Check of understanding | 9 (about 15%) | A short plot on paper from given observations. |
| Summary | 3 (about 5%) | W-O-A: own ship, true, relative. Steady bearing means danger. |

### Check of understanding

1. Own ship 000° at 12 kn. A buoy is on the radar. Which way does its echo move, and how fast?
2. In the triangle, which side is the target's true course and speed?
3. A target steering 270° bears 050° from own ship. What is its aspect? (Red 40°; example from
   `docs/USER-MANUAL.md`, section 9.)
4. Why is a single range and bearing not enough to judge risk?

### Common misconceptions to address

- "The direction the echo moves is the other ship's course." That is the relative course.
- "W-O is drawn in own ship's direction." It is drawn reversed from O, so that W to O is own ship's
  course.
- "Bearing changing a little means no risk." A large ship or one at close range can be a risk with
  a changing bearing (COLREG Rule 7(d)).
- "Aspect is the target's relative bearing." It is measured from the target's heading.

### Assessment link

Plotting problems from given observations (relative course and speed, true course and speed,
aspect); short-answer on relative and true motion; the manual plotting test of DGS 5/2004; ROC tab
plotting exercise and exercises 12 to 21. See `docs/course/04-QUESTION-BANK.md`.

### References

- COLREG Rule 7 (risk of collision; paragraphs (b) and (d)).
- Simulator: `docs/USER-MANUAL.md`, section 9 (aspect; manual plotting); `docs/BOOK-CHECK-PUB1310.md`
  (chapter 3 examples); `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, chapter 7.

---

## R4 CPA/TCPA, true course and speed from the plot, set and drift

| Item | Entry |
|---|---|
| Duration | 60 minutes (proposed) |
| STCW reference | A-II/1: CPA and TCPA of crossing, meeting and overtaking ships; detecting course and speed changes of other ships; effect of own ship's changes of course or speed |
| Course outline reference | MC 1.07 topics 4.2 to 4.5, practicals 4-1 to 4-4; 3.1 (set and drift from fixes, as mapped in the project's syllabus matrix) |
| Prerequisites | R3 |

### Learning objectives

The trainee will be able to:

1. Find CPA and TCPA from the plot, and the bearing of the CPA.
2. Find the target's true course and speed through the water and say why own ship's heading and
   log speed are used for it.
3. Find by plotting the new relative track after own ship alters course or speed, and the action
   needed to pass at a given distance.
4. Recognise from the plot that a target has altered course or speed.
5. Find set and drift from two radar fixes and the dead-reckoning position, and allow for them in
   the course to steer.
6. Write a plotting report.

### Teaching aids

- Plotting sheets and the board.
- Instructor station, OWN RADAR, ROC EX: "Manual plotting: relative motion, CPA and TCPA" and "Set
  and drift from radar fixes".
- Robot student, exercises 13 and 15 (Manual plotting 02 and 04), level 5 with TEACH: the plot, the
  CPA and TCPA, and the manoeuvre at 12 minutes. Then level 3 to show an action too small or late.
- Exercise 7 (sea and ground stabilisation in a current) on OWN RADAR to show set and drift on
  the ARPA, if the class has seen ARPA vectors.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 3 (about 5%) | The plot answers: will she pass, how close, when, and what must I do. |
| Development 1: CPA and TCPA | 12 (about 20%) | Extend OA past the centre. CPA is the perpendicular from own ship to that line. TCPA = distance from the last plot to the CPA, divided by relative speed. Bow or stern crossing. |
| Development 2: true course and speed | 6 (about 10%) | From WA. With heading and log speed (through the water) WA is the course and speed through the water, which gives aspect. With COG and SOG, WA is over the ground. Say which was used. |
| Development 3: own ship's manoeuvre | 12 (about 20%) | Keep W and A (the target holds course and speed). Lay off the new own ship vector from W to O'. The new relative motion is parallel to O'A, from the target's position at the time of the manoeuvre. Allow for the time own ship takes to turn or slow. Speed reduction changes the relative track slowly. Find the course or speed for a chosen CPA. Target alterations show as a change of direction or rate of the relative track. |
| Development 4: set and drift | 9 (about 15%) | DR position from heading and log speed. Radar fix at the same time. Set = direction from DR to fix; drift = distance divided by time. Course to steer to make good a track. Check again later. |
| Demonstration | 9 (about 15%) | ROC set and drift on OWN RADAR: two fixes a set time apart. Robot exercise 13 with TEACH: plot, manoeuvre at 12 minutes, check of the new CPA. |
| Check of understanding | 6 (about 10%) | Questions below. |
| Summary | 3 (about 5%) | CPA, TCPA, true vector, own manoeuvre, set and drift; keep plotting after the action. |

### Check of understanding

1. Relative speed 18 kn; 6 NM along the relative track from the last plot to the CPA. What is the
   TCPA? (20 minutes.)
2. You plotted with COG and SOG in a current. Is the aspect you found reliable? Why?
3. Own ship reduces speed. Which point of the triangle moves?
4. DR at 1000 and fix at 1000 differ by 0.8 NM in direction 070°; the run was one hour. What is the
   set and drift? (070°, 0.8 kn.)

### Common misconceptions to address

- "CPA is the closest the echo has come so far." It is predicted along the relative track.
- "An alteration acts at once." The ship takes time to turn and to slow down.
- "Slowing down has the same quick effect as altering course." It is slower to show.
- "Set is the direction the current comes from." Set is the direction it flows towards.

### Assessment link

Plotting problems with CPA, TCPA and own ship's manoeuvre; set and drift calculations; plotting
report. ROC tab plotting and set and drift exercises; exercises 12 to 21. See
`docs/course/04-QUESTION-BANK.md`.

### References

- COLREG Rules 7 and 8 (risk of collision; action to avoid collision).
- Simulator: `docs/USER-MANUAL.md`, section 9; `docs/INSTRUCTOR-MANUAL.md`, section 9c (points for
  the ROC exercises, placeholders); `docs/BOOK-CHECK-PUB1310.md`; `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`,
  chapter 7.

---

## R5 Position fixing, parallel indexing, clearing ranges, blind pilotage

| Item | Entry |
|---|---|
| Duration | 60 minutes (proposed) |
| STCW reference | A-II/1: range and bearing; parallel indexing |
| Course outline reference | MC 1.07 topics 2.2, 3.1, 3.3, 3.4 and practicals 3-1, 3-2, 3-3. MC 1.07 3.5 (chart overlay) is not in this simulator. DGS 5/2004 assessment: simulator demonstration of own ship's position and of parallel indexing |
| Prerequisites | R1, R2; chartwork |

### Learning objectives

The trainee will be able to:

1. Choose suitable radar-conspicuous objects for a fix and identify them against the chart.
2. Fix the ship by two or more ranges, by range and bearing, and by bearings, and judge the fix by
   the angle of cut.
3. Explain why tangent bearings and low coastlines give poor fixes.
4. Plan and use a parallel index line to keep a track, including a turn with a wheel-over.
5. Plan and use a clearing range to keep clear of a danger.
6. Describe the steps of blind pilotage (planning, preparation, execution, abort points).

### Teaching aids

- Chart extract or the simulator's outline sheet ("Outline sheet of this area" under PI / MAP).
- Instructor station, OWN RADAR:
  - exercise 23 (Mumbai: radar fix with the GNSS failed);
  - exercise 10 (Parallel index navigation and radar map) and exercise 24 (Goa approach);
  - ROC EX: "Position fixing by radar ranges and bearings", "Clearing range from a charted object",
    "Blind pilotage through a channel".
- Robot student, exercise 10 and exercise 24, level 5 with TEACH: setting the index line and
  steering by it.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 3 (about 5%) | When the GNSS fails or is doubted, the radar gives the position. |
| Development 1: fixing | 12 (about 20%) | Identify the object on the chart and the radar (high ground may show before the coast). Ranges are better than bearings (beamwidth). Two or three ranges of well-separated objects; angle of cut about 30° or more (the simulator's placeholder limit is 30°). Avoid tangents and low land. Running fix with readings at different times. |
| Development 2: parallel indexing | 12 (about 20%) | Index line parallel to the planned track at the passing distance from a fixed object. In relative motion the echo moves along the line if the ship is on track over the ground. Off the line: off track; correct and allow for the set. Wheel-over line for a turn. The index is only as good as the identification of the object. |
| Development 3: clearing ranges | 6 (about 10%) | Least (or greatest) range from a conspicuous object that keeps the ship clear of a danger, with a margin. Set it on the VRM. |
| Development 4: blind pilotage | 6 (about 10%) | Plan with tracks, index lines, wheel-overs, clearing ranges and abort points. Team roles. Cross-check with every means available. |
| Demonstration | 12 (about 20%) | Exercise 23: a fix with the GNSS failed. Exercise 10 or 24 with the robot and TEACH: the index line set and kept. |
| Check of understanding | 6 (about 10%) | Questions below. |
| Summary | 3 (about 5%) | Choose objects first; ranges before bearings; index lines for monitoring, not as a chart. |

### Check of understanding

1. Why is a fix from two ranges usually better than from two bearings?
2. The echo of the headland moves inside the index line. Which side of the track are you?
3. What is a clearing range, and when would you use a greatest range rather than a least?
4. Why may a low coast seem further away on radar than it is?

### Common misconceptions to address

- "The edge of the land on the radar is the coastline." Low land shows late; high ground inland
  may show first.
- "A tangent bearing is precise." The beamwidth widens the echo.
- "A parallel index line replaces the chart." It is a monitoring aid and relies on correct
  identification.
- "The simulator's coastline is a chart." It is not (`docs/USER-MANUAL.md`, section 10).

### Assessment link

Fix and angle-of-cut questions; planning a parallel index line from a given track; clearing-range
calculation; exercises 10, 23 and 24 and the ROC tab position fixing, clearing range and blind
pilotage exercises (DGS 5/2004 simulator demonstration). See `docs/course/04-QUESTION-BANK.md`.

### References

- MSC.192(79), paragraphs 5.15 (EBL), 5.16 (parallel index lines), 5.17 (offset measurement),
  5.32 (maps, navigation lines and routes).
- Simulator: `docs/USER-MANUAL.md`, sections 4 and 9; `docs/INSTRUCTOR-MANUAL.md`, section 9a;
  `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, chapter 8.

---

## R6 Radar and the collision regulations in restricted visibility

| Item | Entry |
|---|---|
| Duration | 60 minutes (proposed) |
| STCW reference | A-II/1: application of the collision regulations; column 4 criteria on avoiding close quarters and timely decisions |
| Course outline reference | MC 1.07 topics 7.1 to 7.5 and practical 7-1 |
| Prerequisites | R3, R4; the COLREG rules as taught in the institute's navigation course |

### Learning objectives

The trainee will be able to:

1. State when Rule 19 applies and why the steering and sailing rules for vessels in sight do not.
2. Explain the radar points in safe speed (Rule 6(b)), proper look-out (Rule 5) and risk of
   collision (Rule 7(b) and (c)).
3. Decide from a plot whether a close-quarters situation is developing.
4. Choose avoiding action that follows Rule 19(d) and Rule 8, and say why an alteration to port
   for a vessel forward of the beam is to be avoided.
5. State what Rule 19(e) requires on hearing a fog signal apparently forward of the beam.
6. Explain the need to keep plotting after the action until the other vessel is past and clear.

### Teaching aids

- COLREG text for the class.
- Instructor station, OWN RADAR: ROC EX "Collision avoidance in heavy traffic"; exercise 30 (Safe
  speed in restricted visibility); exercise 25 (Kochi). WEATHER, "Visibility" to show the bridge
  and look-out messages.
- Robot student, exercise 9 (Collision avoidance in restricted visibility), level 5 with TEACH:
  its appraisal, its choice of action under Rule 19(d) and its check after the action. Then
  level 2 to show a turn to port or a late, small action and how it is marked.
- Plotting exercises with restricted visibility from the set 12 to 21 (those titled "restricted
  visibility").

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 3 (about 5%) | In fog, every decision rests on radar. |
| Development 1: Rule 19 | 12 (about 20%) | Applies to vessels not in sight of one another in or near restricted visibility. No stand-on and give-way. Safe speed; engines ready. Rule 19(d): detect by radar alone, decide on close quarters or risk, act in ample time; avoid altering to port for a vessel forward of the beam (unless overtaking it) and towards a vessel abeam or abaft the beam. Rule 19(e): fog signal heard forward of the beam: minimum steerage speed, take way off if needed. Rule 35 sound signals. |
| Development 2: radar in the general rules | 9 (about 15%) | Rule 5 look-out by all available means. Rule 6(b): radar limits, range scale in use, small craft and clutter, more exact visibility. Rule 7(b) systematic observation; 7(c) no assumptions on scanty radar information. |
| Development 3: action | 9 (about 15%) | Rule 8: in ample time, large enough to be readily apparent on another vessel's radar, not a series of small changes. Alteration of course alone can be best when there is sea room. Reduce speed or stop when needed. Check the effect until past and clear. Close quarters has no fixed figure in the rules; the institute sets the safe passing distance (simulator figures are placeholders). |
| Demonstration | 15 (about 25%) | Robot, exercise 9, with TEACH: appraisal, trial, action to starboard, check, resume. Then a lower level to show what the marking does with a wrong action. Or OWN RADAR, ROC heavy traffic. |
| Check of understanding | 9 (about 15%) | Questions below. |
| Summary | 3 (about 5%) | Rule 19 not Section II; act early and boldly; keep plotting. |

### Check of understanding

1. A vessel on the radar fine on the port bow, steady bearing, closing. Visibility 0.5 NM. Which
   way would you alter, and why?
2. A vessel on the starboard quarter is closing. What does Rule 19(d) say about altering towards
   her?
3. Why is "she is the give-way vessel" wrong reasoning in fog?
4. What must you do on hearing a fog signal apparently forward of the beam?
5. Why is a series of small alterations dangerous?

### Common misconceptions to address

- "Rules 13 to 17 apply in fog." They apply to vessels in sight of one another.
- "Always turn to starboard." Rule 19(d) is about avoiding certain alterations, not a single
  direction; turning to starboard for a vessel on the starboard quarter is towards her.
- "Small alterations are enough if done early." They may not be seen on the other radar.
- "Once the CPA is open, the job is done." Keep plotting until past and clear.

### Assessment link

Situation questions (which action, which rule, why); short-answer on Rules 5 to 8 and 19; plotting
with own ship's action; oral on radar and the collision regulations (DGS 5/2004). Simulator
exercises 9, 25, 30 and ROC heavy traffic. See `docs/course/04-QUESTION-BANK.md`.

### References

- COLREG Rules 2, 5, 6, 7, 8, 19, 35.
- Simulator: `docs/INSTRUCTOR-MANUAL.md`, sections 3 (visibility) and 9b (exercise 30);
  `docs/SYLLABUS-MATRIX.md`, sections 1 and 2.

---

# ARPA course

Each ARPA lecture is 60 minutes, split as: introduction 5, development 30, demonstration 12, check of
understanding 8, summary 5.

## L1 ARPA principles and performance standards

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: ARPA types, display characteristics, performance standards and the dangers of over-reliance |
| Course outline reference | MC 1.07 topic 5 (5.1 to 5.7, overview). DGS 5/2004: describing ARPA, performance standards |
| Prerequisites | ROC course (or radar observer qualification); manual plotting |

### Learning objectives

The trainee will be able to:

1. Describe what an ARPA does: plot extraction, tracking, and display of vectors and data, and
   relate it to manual plotting.
2. State the main requirements of A.823(19): manual and automatic acquisition, at least 20
   tracked targets, past positions, true and relative vectors, operational warnings, trial
   manoeuvre, test facility.
3. State the A.823 timing: a motion trend within 1 minute and a prediction within 3 minutes of
   acquisition.
4. Explain what the A.823 accuracy figures mean (95% values for set test scenarios) and quote the
   figures for one scenario.
5. Explain the relation of A.823(19), MSC.192(79) target tracking and IEC 62388 / IEC 62288.
6. State that the ARPA is an aid and does not replace the radar observer.

### Teaching aids

- Instructor station, OWN RADAR: exercise 1 (Setting up and manual acquisition).
- Robot student, exercise 1, level 5 with TEACH: acquisition, the wait for a steady track, reading
  the data.
- Slide or handout: A.823 accuracy figures for scenario 1 (Annex A).

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | The ARPA does the plotting the trainees did by hand in the ROC course, faster and for more targets, but with the same limits of the radar under it. Objectives. |
| Development 1: how an ARPA works | 10 min | Plots taken each scan; a track fitted to the plots; vectors and data from the track; filtering means delay. Same triangle as the manual plot. |
| Development 2: A.823(19) | 10 min | Acquisition (manual, automatic, exclusion areas). At least 20 targets tracked (MSC.192 Table 1 asks 40 for ships of 10,000 gt and more; the simulator tracks 40). Tracking continues for a target seen on 5 of 10 scans. At least four equally spaced past positions. Vectors true or relative, time adjustable. Trend within 1 min, prediction within 3 min. Warnings: guard zone, CPA/TCPA, lost target. Trial manoeuvre. Test programme. Sea and ground stabilisation. |
| Development 3: accuracy | 7 min | 95% figures for test scenarios. Scenario 1 (target 8 NM ahead, closing at 20 kn relative, own ship 10 kn): after 1 min CPA within 1.6 NM; after 3 min CPA within 0.5 NM, TCPA within 1.0 min, true course within 7.4°, true speed within 1.2 kn. The figures assume the sensor errors of the resolution's appendix 3. |
| Development 4: other standards | 3 min | MSC.192(79) brings target tracking and AIS into the radar standard. IEC 62388 is the test standard; IEC 62288 sets symbols, colours and alerts. |
| Demonstration | 12 min | Exercise 1 with the robot and TEACH, or on OWN RADAR. Show the broken circle, the faint preliminary vector at about 1 minute and the steady vector at about 3 minutes. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | ARPA = automatic plotting with delays and errors; trust data only after 3 minutes; the observer stays in charge. |

### Check of understanding

1. How long after acquisition should you wait before using a target's CPA for a decision? Why?
2. What does "95% within 0.5 NM" mean for the CPA after 3 minutes?
3. Name four facilities A.823 requires.
4. What happens to the accuracy if own ship's gyro or log input is wrong? (Link to L5.)

### Common misconceptions to address

- "ARPA data is exact." It is an estimate with stated 95% limits after set times.
- "The ARPA sees what the radar cannot." It only tracks echoes the radar paints.
- "The standard accuracy applies in every situation." It is for set test scenarios and sensor
  errors.

### Assessment link

Multiple-choice and short-answer on A.823 requirements and timings; objective test (DGS 5/2004).
See `docs/course/04-QUESTION-BANK.md`.

### References

- A.823(19), paragraphs 3.2 to 3.11 and appendices 2 and 3 (scenarios, sensor errors).
- MSC.192(79), paragraph 5.25 and Table 1.
- IEC 62388:2013 clause 11 and Tables 11 to 14; IEC 62288:2014.
- Simulator: `docs/COMPLIANCE-MATRIX.md`, section 1; `docs/IEC-CHECK.md`;
  `docs/certification/12-A823-SCENARIO-2-NOTE.md`.

---

## L2 Acquisition and tracking, capabilities and limitations

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: ARPA performance and accuracy, tracking capabilities and limits, processing delays; methods of acquisition and their limits |
| Course outline reference | MC 1.07 topics 5.5, 5.6, 5.7, 6.1. DGS 5/2004: acquisition and exclusion areas; tracking limits and delays |
| Prerequisites | L1 |

### Learning objectives

The trainee will be able to:

1. Acquire targets manually and set guard zones and exclusion areas for automatic acquisition.
2. Explain why automatic acquisition can miss targets and acquire rocks, land and clutter.
3. Explain processing delay after acquisition and after a target manoeuvres.
4. Explain target swap, fading and lost targets, and the conditions that cause them.
5. State the tracking capacity and what happens when it is nearly full.

### Teaching aids

- Instructor station, OWN RADAR: exercise 4 (Automatic acquisition, guard zones and exclusion
  areas); exercise 3 (Past positions and a target's manoeuvre); scenario "Heavy traffic (22
  ships)". MENU, FAULTS, "Show truth" to show a swap.
- Robot student, exercise 4, level 5 with TEACH: guard zone, exclusion area over the rocks,
  manual acquisition of a target that appears inside the ring.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | Acquire the right targets, then wait for good data. |
| Development 1: acquisition | 10 min | Manual acquisition: click the echo. Automatic: guard zones. A target first appearing inside a guard ring is not acquired. Echoes as large as land are left out (simulator: 800 m, a placeholder); small rocks and clutter can be acquired; use exclusion areas, but not too large. A.823 asks for acquisition up to 100 kn relative speed. |
| Development 2: tracking and delay | 10 min | Trend within 1 min, prediction within 3 min. After a target alters, the vector lags. Past positions show the manoeuvre before the vector settles. In the simulator the tracker drops older plots when a target leaves its fitted line (an adaptive window; its settings are the simulator's own design). |
| Development 3: limits | 10 min | Weak echoes fade and are lost (A.823: keep tracking a target seen on 5 of 10 scans; the simulator declares a target lost after 6 missed scans, a placeholder). Two close echoes can swap tracks. Echoes closer than about 2° merge for the simulator's tracker on X band (about 2.9° on S band). Capacity: caution at 95% (38 of 40 in the simulator), warning when exceeded. |
| Demonstration | 12 min | Exercise 4 with the robot (TEACH). Then exercise 3 on OWN RADAR: time the delay after Ship H alters. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | Choose targets, watch the picture, respect the delays. |

### Check of understanding

1. Why might a fast boat that appears close in never be acquired by a guard zone?
2. What is the risk of a very large exclusion area?
3. A target altered 3 minutes ago. Can you trust its vector now? What can you look at instead?
4. Two ships pass close to each other. What can happen to their tracks?

### Common misconceptions to address

- "Automatic acquisition will find every danger." It misses targets that appear inside the zone
  and weak echoes, and can fill the tracker with clutter.
- "A new vector is immediately right." It is preliminary for about a minute.
- "A lost-target alarm means the ship has gone." The echo may have faded in clutter or shadow.

### Assessment link

Short-answer and multiple-choice on acquisition and delays; practical: exercises 1, 3, 4 and 31
(timed acquisition). See `docs/course/04-QUESTION-BANK.md`.

### References

- A.823(19), paragraphs 3.2, 3.3, 3.4.11, 3.8.4.
- MSC.192(79), paragraph 5.25 and Table 1.
- IEC 62388:2013, clause 11 (TT scenarios 2 to 5).
- Simulator: `docs/USER-MANUAL.md`, section 6; `docs/COMPLIANCE-MATRIX.md`, section 1;
  `docs/IEC-CHECK.md` (adaptive window, fading target).

---

## L3 Display of ARPA information: vectors, past positions, PPC/PAD, stabilisation

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: true and relative vectors; graphic presentation of target information and danger areas |
| Course outline reference | MC 1.07 topics 6.1, 6.3, 6.4. DGS 5/2004: display (vectors, graphics, PPC, PAD); stabilisation modes; target information in true and relative modes |
| Prerequisites | L1, L2; R3 (the plotting triangle) |

### Learning objectives

The trainee will be able to:

1. Interpret relative vectors (risk of collision) and true vectors (course, speed, aspect), and
   choose a suitable vector time.
2. Interpret true and relative past positions to detect a manoeuvre.
3. Explain the PPC and the PAD, and how they relate to own ship's course and the CPA limit.
4. Explain sea and ground stabilisation, how ground stabilisation is obtained, and which to use for
   collision avoidance and for navigation.
5. Read the target data panel, including BCR and BCT, and the labels CTW/STW and COG/SOG.

### Teaching aids

- Instructor station, OWN RADAR: exercise 2 (True and relative vectors, vector time); exercise 7
  (Sea and ground stabilisation in a current); PPC and PAD keys under DANGER on "Open sea traffic".
- Robot student, exercise 26 (Gulf of Kutch: tidal stream, ground stabilisation and a meeting
  ship), level 5 with TEACH: the reference target, set and rate, the meeting ship.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | The same target, three pictures: relative vector, true vector, past positions. |
| Development 1: vectors | 10 min | Relative vector pointing at own ship means risk of collision; lengthen the vector time to see it reach own ship. True vectors show course and speed; own ship has one too. A stopped ship has no true vector but can still be a danger; a ship on own ship's course and speed has no relative vector. Too short a vector time hides danger. |
| Development 2: past positions | 5 min | Equally spaced dots in a line: steady. Bend or change of spacing: manoeuvre. True or relative past positions. |
| Development 3: PPC and PAD | 7 min | PPC: where collision would happen if own ship steered for it at present speed and the target held on. PAD: the area round it in which own ship would pass inside the CPA limit; steering into a PAD is dangerous. The simulator's PAD is a simplified hexagon; makers' shapes differ. |
| Development 4: stabilisation | 8 min | Sea stabilised: motion through the water; gives aspect, which the collision regulations need. Ground stabilised: motion over the ground, from bottom-track log, GNSS or a tracked fixed target; needed for navigation past fixed dangers. In a current, a fixed buoy sea-stabilised shows a true vector opposite to the set. A moving "reference target" makes every true vector wrong. |
| Demonstration | 12 min | Exercise 2: switch REL and TRUE and change vector time. Exercise 7: change sea to ground with the light float as reference. Switch PPC and PAD on. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | Relative for risk, true for aspect, sea for collision avoidance, ground for navigation. |

### Check of understanding

1. Which vector mode shows risk of collision directly?
2. A buoy shows a true vector of 250° at 2 kn. What does that tell you?
3. Why should aspect be judged with sea-stabilised data?
4. Own ship's heading line passes through a PAD. What does that mean?

### Common misconceptions to address

- "A target with no true vector is no danger." Own ship may be running into it.
- "True vectors show risk." They do not, directly; relative vectors do.
- "Ground-stabilised true vectors give aspect." In a current they do not.
- "The PPC is where the other ship is going." It is a point on her track tied to own ship's speed.

### Assessment link

Picture-interpretation questions (vector modes, stabilisation); short-answer on PPC/PAD; practical:
exercises 2, 7 and 26. See `docs/course/04-QUESTION-BANK.md`.

### References

- A.823(19), paragraphs 3.3.5, 3.4.5, 3.4.6, 3.6, 3.11 and appendix 1 (PPC, PAD).
- MSC.192(79), paragraphs 5.22, 5.23, 5.25.
- IEC 62288:2014, Annex A (symbols) and clause 5.5 (target data labels).
- Simulator: `docs/USER-MANUAL.md`, section 6; `docs/SYLLABUS-MATRIX.md` (PPC and PAD are not
  marked by any exercise).

---

## L4 Trial manoeuvre and operational alarms

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: operational warnings; deriving and analysing information, critical echoes, exclusion areas and trial manoeuvres |
| Course outline reference | MC 1.07 topics 4.4, 6.3, 7.4. DGS 5/2004: trial manoeuvre; operational warnings |
| Prerequisites | L1 to L3; R4 (own ship's manoeuvre on the plot) |

### Learning objectives

The trainee will be able to:

1. Use the trial manoeuvre, with and without delay, to find an alteration of course or speed that
   clears all tracked targets.
2. State what the trial manoeuvre assumes about the other ships and about own ship.
3. Set CPA and TCPA limits suited to the area and explain why both must be broken for the alarm.
4. Respond to the alarms and warnings: dangerous target, guard zone, lost target, capacity, sensor
   failure; and tell an alarm from a warning and a caution.
5. Use BCR and BCT to tell a bow crossing from a stern crossing.

### Teaching aids

- Instructor station, OWN RADAR: exercise 5 (CPA/TCPA limits, alarms and bow crossing); exercise 6
  (Trial manoeuvre).
- Robot student, exercise 6, level 5 with TEACH: trial alterations until every target clears, then
  the real alteration and the resumption. Then level 2 for an action too small.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | Try before you turn. Alarms tell you to look, not what to do. |
| Development 1: trial manoeuvre | 12 min | Shows CPA of every target for a proposed course and speed. With delay: TIME TO MANOEUVRE a minute before, TIME FOR ACTION at the time. The trial assumes the targets hold course and speed. In the simulator it allows for own ship's turn and speed change. Check all targets, not only the dangerous one. Switch it off: the T and TRIAL show while it is on. |
| Development 2: limits and alarms | 10 min | CPA and TCPA limits: both broken gives the dangerous-target alarm. Tight limits in a lane, wider in open sea; the institute's practice. Alerts in three priorities (IEC 62288 / MSC.302(87)): alarm, warning, caution, with their colours and sounds. Acknowledge one at a time. Silence is not acknowledgement. |
| Development 3: BCR, BCT | 3 min | Two targets with the same CPA, one ahead and one astern: BCR shows which crosses the bow. |
| Development 4: critical echoes | 5 min | "Vectors of dangerous targets only" hides vectors of others: switch it off before planning a manoeuvre. |
| Demonstration | 12 min | Exercise 6 with the robot and TEACH. Exercise 5 on OWN RADAR: the alarm, acknowledgement and BCR. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | Trial, check all, act, check again. |

### Check of understanding

1. What does the trial manoeuvre assume about the other ships?
2. Why must you check the trial against every tracked target?
3. CPA limit 2 NM, TCPA limit 20 min. A target has CPA 0.5 NM, TCPA 25 min. Is there an alarm? Is
   there a danger?
4. What is the difference between an alarm and a warning on this display?

### Common misconceptions to address

- "The trial manoeuvre shows what will happen." It shows what would happen if no one else changes.
- "No alarm means no danger." A target just outside one limit gives no alarm.
- "Silencing the sound deals with the alarm." It must be acknowledged and acted on.

### Assessment link

Short-answer on trial assumptions and alarms; practical: exercises 5 and 6 (exercise 6 asks the
smallest alteration that clears every ship). See `docs/course/04-QUESTION-BANK.md`.

### References

- A.823(19), paragraphs 3.5 (warnings) and 3.7 (trial manoeuvre).
- MSC.192(79), paragraphs 5.29 and 5.31; MSC.302(87) (bridge alert management).
- IEC 62288:2014, clause 4.7 and Table 2 (alert presentation).
- Simulator: `docs/USER-MANUAL.md`, section 6 (alerts, trial alarm).

---

## L5 Errors of interpretation and of displayed data; over-reliance on ARPA

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: dangers of over-reliance on ARPA; ARPA performance and accuracy |
| Course outline reference | MC 1.07 topics 6.4, 6.5, 6.7. DGS 5/2004: errors of interpretation; errors in displayed data (installation, ship's motion); over-reliance |
| Prerequisites | L1 to L4 |

### Learning objectives

The trainee will be able to:

1. Name the common errors of interpretation: wrong vector mode, wrong stabilisation, a short
   vector time, past positions misread, a preliminary vector trusted.
2. Explain the effect of a gyro error and of a log error on true vectors, CPA and TCPA.
3. Explain the effect of target swap, tracking delay and ship's motion (roll, yaw) on the data.
4. Detect a wrong sensor input by cross-checking: heading against the course steered, a fixed
   mark's true vector, the log against expected speed.
5. Describe the dangers of over-reliance on ARPA and how to avoid them.

### Teaching aids

- Instructor station, OWN RADAR: exercise 8 (Sensor errors and ARPA limitations); MENU, FAULTS:
  gyro error, log error; "Show truth".
- Exercise 23 (Mumbai, position input lost) for the link to over-reliance on GNSS.
- Robot student, exercise 8, level 5 with TEACH (which input is wrong and why). Then level 2.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | The ARPA's numbers look precise. They are only as good as its inputs and the observer's reading. |
| Development 1: interpretation | 8 min | Vector mode misread (relative taken as true). Ground-stabilised vectors used for aspect. Short vector time. Preliminary data used. Vectors of dangerous targets only. |
| Development 2: sensor errors | 12 min | Gyro error: bearings and true vectors rotated; the ARPA gives no alarm for a wrong value. Log error: sea-stabilised true vectors wrong. With a wrong gyro or log, the true data is wrong while CPA and TCPA stay correct (`docs/USER-MANUAL.md`, section 6). Allow a full tracking window (3 minutes) after an error changes before judging. Failed sensors are alarmed; wrong ones are not. |
| Development 3: tracking errors | 5 min | Swap, fade, delay after manoeuvre; antenna tilt in roll adds bearing error; yaw smears a head-up picture. |
| Development 4: over-reliance | 5 min | ARPA cannot see what the radar cannot. Not every target is acquired. Keep a visual and radar look-out; check with a manual plot or EBL/VRM; use all available means. |
| Demonstration | 12 min | Exercise 8 with the robot and TEACH. Or OWN RADAR: put in a 5° gyro error and show the beacon's true vector and the heading against the steered course. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | Cross-check inputs; know the mode; never rely on one aid. |

### Check of understanding

1. The fixed beacon shows a true vector. What could cause that?
2. The log reads 2 kn high. Which data is wrong, and which is still right?
3. How would you check the ARPA against the radar picture?
4. Give two examples of over-reliance on ARPA.

### Common misconceptions to address

- "A wrong gyro gives an alarm." Only a failed gyro does.
- "If the CPA is right, everything is right." The aspect may be wrong with a gyro or log error.
- "The ARPA tracks everything on the screen." Only acquired targets.

### Assessment link

Short-answer and situation questions on errors; practical: exercises 8 and 23; oral (DGS 5/2004).
See `docs/course/04-QUESTION-BANK.md`.

### References

- A.823(19), paragraph 3.9 and appendix 3 (sensor errors).
- IEC 62388:2013, Annex E (sensor errors).
- Simulator: `docs/INSTRUCTOR-MANUAL.md`, section 5 (faults); `docs/IEC-CHECK.md` (roll error).

---

## L6 AIS on the radar display; system tests and malfunctions

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: operational warnings and system tests |
| Course outline reference | MC 1.07 topics 5.2, 5.3, 6.2, 6.6. DGS 5/2004: system tests and what to do on a malfunction |
| Prerequisites | L1 to L5 |

### Learning objectives

The trainee will be able to:

1. Identify sleeping, activated, selected, associated and lost AIS targets by their symbols.
2. Read AIS target data and say which data the other ship enters by hand.
3. Explain the limits of AIS: not every vessel carries it, Class B reports less, data can be
   wrong or missing, and AIS gives no information about targets without it.
4. Explain association of an AIS target with a radar track, and why they can differ.
5. Run the ARPA self-test and check the ARPA against a manual plot.
6. State the response to: gyro failure, log failure, EPFS failure, radar signal lost and picture
   freeze.

### Teaching aids

- Instructor station, OWN RADAR: scenario "Open sea traffic" (ships carry AIS; Fishing boat D is
  Class B; Yacht F and Buoy E have none); AIS LIST, AIS filter; MENU, FAULTS: gyro FAILED, speed
  log FAILED, EPFS FAILED, video LOST, picture FROZEN.
- Exercise 8 (the self-test is part of it); exercise 23 (EPFS failed).
- Robot student: exercise 8, level 5, to show the self-test step.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | AIS adds names and intentions. It also adds errors and gaps. |
| Development 1: AIS presentation | 10 min | Symbols (SN.1/Circ.243): sleeping triangle, activated with heading and vector, selected, associated with a track, lost. Data: MMSI, status, position, heading, COG, SOG; ROT may be missing. AIS COG and SOG are over the ground. Capacity (MSC.192 Table 1, ships of 10,000 gt and more): 40 activated, 240 in all. Filter for sleeping targets. Same CPA/TCPA limits as tracked targets. |
| Development 2: AIS limits | 7 min | Small craft and some ships have no AIS. Class B reports less often. Static and voyage data entered by hand. The position is the other ship's GNSS antenna. Association by distance and motion; when they differ, the radar shows what is there. |
| Development 3: system tests | 5 min | Self-test against a known solution (A.823 3.10). Check a tracked target against your own plot with EBL and VRM. |
| Development 4: malfunctions | 8 min | Gyro failure: tracks lost, unstabilised head-up, relative bearings only. Log failure: speed input absent; choose another source or manual. EPFS failure: no position; fix by radar. Radar signal lost: no picture, tracks lost, AIS stays. Picture freeze: symbols move away from frozen echoes. Inform the master; use other means. |
| Demonstration | 12 min | "Open sea traffic": activate AIS targets, show a target with no AIS. Then inject gyro failure, then picture freeze, on OWN RADAR. Run the self-test. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | AIS supports radar, not the other way round; test, cross-check, know the fall-backs. |

### Check of understanding

1. A yacht shows on radar but not on AIS. What does that tell you?
2. An AIS target and its radar track separate. Which do you trust for collision avoidance?
3. What does the display do when the gyro fails?
4. How would you notice a frozen picture?

### Common misconceptions to address

- "Every vessel has AIS." Many do not.
- "AIS data is measured." Much of it is typed in by another crew.
- "AIS replaces the ARPA." It does not detect anything.

### Assessment link

Symbol recognition and short-answer questions; practical: self-test (exercise 8), malfunction
response (instructor-injected faults); oral. AIS is not marked by any simulator exercise
(`docs/SYLLABUS-MATRIX.md`, gap 2): the instructor judges it. See `docs/course/04-QUESTION-BANK.md`.

### References

- A.823(19), paragraphs 3.9 and 3.10.
- MSC.192(79), paragraphs 5.26 to 5.30 (AIS), 5.34 (freeze, sensor failure), 9.5.
- IEC 62388:2013, 11.5 and 16.2; IEC 62288:2014, Annex A, 5.5 and 5.6.
- IMO SN.1/Circ.243/Rev.2 (symbols).
- Simulator: `docs/USER-MANUAL.md`, section 6; `docs/INSTRUCTOR-MANUAL.md`, section 5;
  `docs/COMPLIANCE-MATRIX.md` (5.26 to 5.30 marked "partly").

---

## L7 ARPA and the collision regulations: close-quarters situations, avoiding action, resuming course and speed

| Item | Entry |
|---|---|
| Duration | 60 minutes |
| STCW reference | A-II/1: application of the collision regulations; column 4 criteria (action follows the regulations; timely decisions; changes keep the ship safe) |
| Course outline reference | MC 1.07 topics 7.1 to 7.4 and practical 7-1. DGS 5/2004: collision regulations, avoiding close quarters, then resuming course and speed |
| Prerequisites | L1 to L6; R6 |

### Learning objectives

The trainee will be able to:

1. Make a full ARPA appraisal of several targets (CPA, TCPA, course, speed, aspect) and decide
   which are developing into close quarters.
2. Choose action that follows Rules 8 and 19 in restricted visibility, and Rules 13 to 17 when in
   sight.
3. Use the trial manoeuvre to size the action and check it against all targets.
4. Monitor the action until every target is past and clear, and act again if the other ship
   does not behave as expected.
5. Decide when and how to resume course and speed, checked with the trial manoeuvre.

### Teaching aids

- Instructor station, OWN RADAR: exercise 9 (restricted visibility); exercise 32 (A ship that keeps
  coming), with "One ship keeps coming" under WEATHER, "Other ships".
- Robot student, exercise 9 and exercise 32, level 5 with TEACH; then exercise 9 at level 2.
- RECORDS: open a robot record of exercise 9 and walk through the guided debrief.

### Lesson structure

| Stage | Time | Content and key teaching points |
|---|---|---|
| Introduction | 5 min | ARPA gives faster answers. The rules decide the action. |
| Development 1: appraisal | 7 min | Acquire all; wait for steady data; CPA, TCPA, aspect of each. Systematic observation (Rule 7(b)); no assumptions on scanty information (7(c)). |
| Development 2: in sight and not in sight | 8 min | In sight: Rules 13 to 17 decide who acts; the stand-on vessel's options under Rule 17. Not in sight: Rule 19 only. Rule 19(d) limits on altering course. Five short blasts (Rule 34(d)) only for vessels in sight. |
| Development 3: action | 8 min | Rule 8: ample time, readily apparent, alteration of course alone may be best with sea room; reduce speed or stop if needed. Use the trial. No fixed close-quarters distance in the rules; the institute's safe passing distance applies (simulator limits are placeholders). |
| Development 4: after the action | 7 min | Check the effect until past and clear (Rule 8(d)). If a ship keeps coming back: recognise it on the vector and CPA, act again boldly. Resume: when every target is past and clear; try the return course on the trial first; check new CPAs. The simulator does not mark resumption: the assessor does. |
| Demonstration | 12 min | Robot, exercise 9, with TEACH. Then exercise 32 to show a second action. |
| Check of understanding | 8 min | Questions below. |
| Summary | 5 min | Appraise, try, act early and boldly, check, resume safely. |

### Check of understanding

1. In fog, a target on the port bow closing on a steady bearing. Which alteration and why?
2. You altered 40° to starboard. How do you know the action has worked?
3. When may you resume your course? What do you check first?
4. A crossing ship from starboard, in sight, keeps edging back after you give way. What do you do?

### Common misconceptions to address

- "The ARPA tells me what to do." It shows the situation; the rules and judgement decide.
- "Resume as soon as the CPA is open." Only when past and clear, and after a trial.
- "Speed reduction is never right." Rule 8(e) and Rule 19(e) call for it in some cases.
- "One good action is enough." The other ship may act wrongly; keep watching.

### Assessment link

Situation and rule questions; oral on ARPA operation and the collision regulations (DGS 5/2004);
practical: exercises 6, 9, 25, 26 and 32. Resuming course is judged by the assessor
(`docs/SYLLABUS-MATRIX.md`, gap 3). See `docs/course/04-QUESTION-BANK.md`.

### References

- COLREG Rules 2, 5, 6, 7, 8, 13 to 17, 19, 34, 35.
- A.823(19), paragraph 3.7 (trial manoeuvre).
- Simulator: `docs/INSTRUCTOR-MANUAL.md`, sections 3 (other ships' behaviour), 8a (guided debrief)
  and 9b (exercise 32).

---

## Annex A: figures quoted, and where they come from

The instructor should check each figure against the standard itself before the lecture.

| Figure | Value | Source in the repository |
|---|---|---|
| A.823 motion trend / prediction | within 1 min / within 3 min | `docs/COMPLIANCE-MATRIX.md`, A.823 3.4.11 |
| A.823 tracked targets | at least 20 | `docs/COMPLIANCE-MATRIX.md`, A.823 3.3.1 |
| MSC.192 Table 1, ships of 10,000 gt and more | 40 tracked; 40 activated AIS, 240 AIS in all | `docs/COMPLIANCE-MATRIX.md`, 3.3.1 and 5.26 to 5.28 |
| A.823 keep tracking | target seen on 5 of 10 scans | `docs/COMPLIANCE-MATRIX.md`, A.823 3.3.3 |
| A.823 past positions | at least four, equally spaced | `docs/COMPLIANCE-MATRIX.md`, A.823 3.3.5 |
| A.823 acquisition | up to 100 kn relative speed | `docs/COMPLIANCE-MATRIX.md`, A.823 3.2.1 |
| A.823 scenario 1, 1 min (95%) | relative course 11°, relative speed 2.8 kn, CPA 1.6 NM | `tests/imo-arpa.test.ts` (ONE_MIN table) |
| A.823 scenario 1, 3 min (95%) | relative course 3.0°, relative speed 0.8 kn, CPA 0.5 NM, TCPA 1.0 min, true course 7.4°, true speed 1.2 kn | `tests/imo-arpa.test.ts` (THREE_MIN table) |
| A.823 scenario 1 geometry | own ship 10 kn; target 8 NM ahead; relative course 180°, relative speed 20 kn | `tests/imo-arpa.test.ts` (SCENARIOS) |
| MSC.192 minimum range, discrimination | 40 m; 40 m range, 2.5° bearing | `docs/COMPLIANCE-MATRIX.md`, MSC.192 5.4 to 5.5 |
| MSC.192 range scales | 0.25, 0.5, 0.75, 1.5, 3, 6, 12, 24 NM | `docs/COMPLIANCE-MATRIX.md`, MSC.192 5.10 |
| Radar horizon | 2.21 × (√h + √H) NM, heights in m (16 m aerial: 8.84 NM) | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, 3.8.1 |
| Range from echo time | R = 150 T (m, µs) | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, 1.2.2 |
| Alert patterns | alarm: three short signals every 7 to 10 s (simulator 8 s); warning: two short signals | `docs/IEC-CHECK.md`, IEC 62288 Table 2 |
| Simulator beamwidth, aerial | X 1.23°, S 1.8°; 24 rpm (one maker's figures) | `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, 1.2.3 |
| Simulator: lost after missed scans | 6 in a row (placeholder) | `docs/COMPLIANCE-MATRIX.md`, A.823 3.3.3 |
| Simulator: auto acquisition leaves out | echoes of 800 m or more (placeholder) | `docs/USER-MANUAL.md`, section 6 |
| DGS 5/2004 ARPA course hours | 33: 7 lecture, 23 simulator, 3 review and assessment | `docs/STANDARD-GAP-ANALYSIS.md` |

## Annex B: points for the institute to decide

1. **ROC lecture hours.** Not in the project's documents. Proposed: 60 minutes a lecture, with stage minutes from the suggested shares. Confirm or change them.
2. **DGS 5/2004 hours.** The project records that the circular's two annexures do not add up the
   same way (33 hours in one, about 41 in the topic list; `docs/SYLLABUS-MATRIX.md`, section 3).
   The institute confirms which applies. DG Shipping's draft ROC and ARPA circulars of May 2020
   have not been read and may change the topics.
3. **Safe passing distance, CPA/TCPA limits, angle of cut, and every exercise limit** are
   placeholders. The lecture must give the institute's own figures.
4. **Syllabus references** follow `docs/SYLLABUS-MATRIX.md`, which no instructor has reviewed.
5. **Gaps the lectures must cover without simulator marking:** AIS (L6); PPC and PAD (L3); false
   echoes, sea return and shadow sectors (R2); resuming course and speed (L7); true plotting (R3);
   chart overlay (R5). See `docs/SYLLABUS-MATRIX.md`, section 6.
6. **Approval.** The simulator has no type approval. These plans need the institute's approval
   before use.
