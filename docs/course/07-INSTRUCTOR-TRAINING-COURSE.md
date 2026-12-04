# Instructor and assessor training course on the simulator ("train the trainer")

| | |
|---|---|
| Title | Instructor and assessor training course on the ROC / ARPA radar simulator |
| Institute | [Institute name] |
| Document no. | RSIM-TT-07 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT — for review and approval by the institute |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

**This is a training simulator. It is not type approved and holds no approval or certificate of any
kind. It must never be presented as certified or as fit for navigation.** (`docs/INSTRUCTOR-MANUAL.md`
section 13.)

## 0. How to read this document

- "IM *n*" means `docs/INSTRUCTOR-MANUAL.md` section *n*. "UM *n*" means `docs/USER-MANUAL.md`
  section *n*. "OP *n*" means `docs/course/08-SIMULATOR-OPERATING-PROCEDURES.md` section *n*.
- Text in square brackets, such as [Course director], is for the institute to fill in.
- Hours marked "proposed" are a first proposal. No syllabus read for this project sets them.
- Key names are written as they appear on the screen, for example **ARPA EX**. A path such as
  "station, RECORDS, Keeping the records" means: on the instructor station, the RECORDS tab, then the
  part headed "Keeping the records".

## 1. Why this course exists

DG Shipping Order 05/2016 asks that a simulator instructor has had guidance in instructional
techniques with simulators and has "practical operational experience of a particular type of
simulator being used". It asks that an assessor has practical assessment experience on that type of
simulator, gained under an experienced assessor (paragraphs 3.2.1.3 and 3.2.1.8, in the wording of
STCW Code section A-I/6). STCW Code section A-I/12 sets the standards for the use of simulators in
training and assessment. (`docs/STANDARD-GAP-ANALYSIS.md`, "Other requirements that touch the
simulator room and its staff".)

This course gives the **practical operational experience of this particular simulator**: what it
does, what it does not do, how to run a class on it, and how to assess and debrief on it.

**What this course does not do.**

- It does **not** replace IMO Model Course 6.10 (Train the simulator trainer and assessor). That
  course gives the general instructional techniques with simulators.
- It does **not** replace the TOTA course (Training of Trainers and Assessors) that the DGS order
  asks faculty to complete within six months of joining (paragraph 3.4.2).
- It is **not** a DG Shipping approved course, and its record of training is **not** a DGS
  certificate. It is an internal record of the institute.
- It does not make anyone a radar or ARPA instructor. The entry requirements (section 3) cover that.

## 2. Aims

At the end of the course the trainee instructor (called "the candidate" below) can:

1. state what this simulator simulates and what it does not, and explain both to a class;
2. work every panel and key of the trainee display, and the ARPA, without help;
3. run a class from the instructor station: batches, accounts, exercises, monitoring, faults,
   weather, targets, messages;
4. build and test a scenario, with programmed target tracks;
5. set up exercises and the scoring settings from the institute's own marking scheme, without
   inventing pass marks;
6. conduct a fair practical assessment, with the assessor's decision as the prime criterion;
7. debrief a trainee or a class with the replay, the guided debrief and the debrief pack;
8. keep the records safe: classroom server, accounts, backups, record check, retention;
9. use the robot student for demonstrations;
10. open, run and close the simulator room each day and deal with the usual faults.

Candidates who will act as **assessors** also complete the supervised assessments of section 15.

## 3. Entry requirements

The project does not set entry requirements. The institute sets them. Proposed headings:

| Requirement | Institute's requirement |
|-------------|-------------------------|
| Certificate of competency | [as required by the DGS course guideline for the ROC / ARPA course, or by DGS Order 05/2016 paragraph 3.4.1] |
| Sea service and radar / ARPA experience | [institute to set] |
| IMO Model Course 6.10, or equivalent | [completed / to be completed by (date)] |
| TOTA course | [completed / within six months of joining, DGS Order 05/2016 paragraph 3.4.2] |
| ROC and ARPA course held | [institute to set] |
| Use of a Windows PC and a web browser | Able to open a browser, print to PDF and copy files |
| For assessors | [institute to set: experience as an instructor on this simulator before assessing] |

## 4. Course organisation

| Item | Proposal |
|------|----------|
| Course director | [Name, position] |
| Course instructor(s) | [Names]. At least one should already be experienced on this simulator |
| Experienced assessor for section 15 | [Name] |
| Candidates per course | 4 (proposed: two displays, two candidates each). Proposed: no more than two candidates per display, so that each has the controls for most of the time |
| Place | The simulator room [room no.] with the classroom server, the instructor station and at least two displays |
| Equipment | As `docs/course/06-ROOM-LAYOUT.md`: displays with control panel, ship control screen, speakers and headset; instructor station with printer |
| Documents for each candidate | This course; `docs/USER-MANUAL.md`; `docs/INSTRUCTOR-MANUAL.md`; `docs/course/08-SIMULATOR-OPERATING-PROCEDURES.md`; `docs/INSTITUTE-PROFILE.md`; the institute's marking scheme RSIM-EC-13 (proposed); the exercise sheets printed from the station (IM 8a) |
| Records | Attendance per session; the hands-on task record (section 13); the final assessment (section 14); the record of training (section 16) |

Before the course the course instructor sets up a **training batch** on the station (IM 2, BATCHES)
named for example `TTT [date]`, with the candidates' names, so that their work is recorded apart from
real trainees. Records made on the course are records like any other: keep them as OP 8 says.

## 5. Duration and timetable (proposed)

All hours are **proposed**. The institute fixes them. One day is taken as 6 teaching hours (proposed).

| Module | Title | Hours (proposed) | Day (proposed) |
|--------|-------|------------------|----------------|
| M1 | The simulator and its limits | 2 | 1 |
| M2 | The trainee display: every panel and key | 4 | 1 |
| M3 | ARPA functions | 4 | 2 |
| M4 | The instructor station | 6 | 2–3 |
| M5 | Building scenarios and programmed tracks | 3 | 3 |
| M6 | Exercises, marking, scoring settings and the institute profile | 3 | 4 |
| M7 | Assessment on the simulator | 4 | 4 |
| M8 | Debriefing | 3 | 5 |
| M9 | Records | 3 | 5 |
| M10 | The robot student for demonstrations | 1.5 | 5 |
| M11 | Daily operation and faults | 2.5 | 6 |
| FA | Final practical assessment of the candidate | 4 | 6 |
| | **Total** | **40 (proposed)** | **6 days (proposed)** |
| Assessors only | Supervised assessments (section 15) | [number] real assessments | During following courses |

## 6. General method

- Every module is **hands-on**. The candidate works the keys; the course instructor watches and
  ticks the check items.
- Each hands-on task names the exact keys from the manuals. Where the manual is the source, the
  reference is given. Do the task, then answer the check items aloud or in writing.
- Candidates take turns at the station and at a display. One plays the instructor, one the trainee.
- Use free practice ("Free practice without names") or the training batch, never a real class's
  batch.

---

## M1. The simulator and its limits (2 hours, proposed)

**Objectives.** The candidate can:

- state that the simulator is a training simulator, not type approved, not for navigation, with no
  approval by DG Shipping or certificate from DNV or anyone else (IM 13);
- list what is simulated and what is not, and explain the effect of each limit on an exercise;
- find where a figure is a placeholder, and explain why it must not be quoted as a standard.

**Session 1.1 (1 hour): what is simulated.** Course instructor's talk with the simulator on the
screen. Cover:

- Radar and ARPA only: no chart display, no outside view, no live voice radio (recorded voice
  messages only), no ECDIS (IM 13).
- The radar picture: X and S band, pulse lengths, clutter, rain, false echoes, land with radar
  shadow in the four real areas (UM 5, UM 7a, IM 3).
- The ARPA: 40 tracked targets, 40 activated and 240 AIS targets (IM 13).
- Own ship: manoeuvring model; three ship types fitted to published turning figures, the others
  estimates (UM 7, IM 13).
- Visibility is a condition of the exercise, not something seen: the bridge and the look-out report
  it (IM 3, "Visibility").
- Other ships can keep their course and speed, or keep the collision regulations, but then they act
  on the true situation and only towards own ship (IM 3, IM 13).

**Session 1.2 (1 hour): what is not simulated, and the placeholders.** Go through IM 13 line by
line with the candidates. For each line the candidate says what it means for a trainee. Stress:

- the ship never grounds; depths and sea marks are a guide, not a chart (IM 13, UM 10);
- the four real areas' tidal tables are invented (IM 3, "Tide");
- linked displays have been proved with separate browsers on one computer, not yet on separate PCs
  (IM 7, IM 13): the institute tries this itself before a class;
- the attention flags, the observation checklist standards, the examination parts and every marking
  limit are proposals or placeholders (IM 6a, IM 8a, IM 9, IM 9c);
- no real hardware control panel has been plugged in: only simulated inputs have been tried (IM 13);
- the kiosk lock-down and the Windows scripts have not yet been tried on the academy's PCs (IM 12,
  `docs/INSTALL.md`).

**Hands-on tasks.**

| # | Task | Keys / path | Source |
|---|------|-------------|--------|
| 1.1 | Find the statement "not type approved, not for navigation" on a display | Foot of the page | UM 1 |
| 1.2 | Find the version and build stamp of the simulator | Foot of the page: `v0.7.0`, build date and commit | `docs/INSTITUTE-PROFILE.md` |
| 1.3 | Open the scenario "False echoes: power line, bridge and quay" and name each false echo | MENU, SCENARIO | UM 7a, IM 11 |
| 1.4 | Open a real-area scenario (Mumbai, Goa, Kochi or Gulf of Kutch) and switch on the area map | MENU, SCENARIO; then PI / MAP, "Area map over the picture" | UM 4, UM 8 |
| 1.5 | Find which ship types are fitted to published figures | MENU, SHIP, then **?** (help) | UM 7 |

**Check items.**

- [ ] States the three limits that most affect a collision-avoidance exercise (for example: other
  ships act on the true situation; visibility is reported, not seen; no outside view).
- [ ] Explains why a scoring tolerance on the screen is not a pass standard.
- [ ] Says how to answer a trainee who asks "is this simulator approved?" (No. It is a training
  simulator; approval is pending.)

---

## M2. The trainee display: every panel and key (4 hours, proposed)

**Objectives.** The candidate can work every control of the trainee display, explain it to a
trainee, and put a display back to a known state.

**Session 2.1 (1 hour): start, header and layout.** UM 1, UM 2.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 2.1 | Start a display and log in | Open the "Radar Simulator" shortcut; choose the batch and names, or "Free practice without names" | The radar picture with three panels on each side (UM 1) |
| 2.2 | Log in with a trainee PIN (training batch with accounts on) | Choose the batch and your name; type a PIN of 4 to 8 digits twice | Logged in; the PIN is set (UM 1, IM 1a) |
| 2.3 | Name every item of the header | RADAR, ARPA, EXERCISE tabs; SHIP CONTROL; PAUSE / RUN; speed box 1x to 10x; DAY / NIGHT; UTC clock and date; alert state; gear (SETTINGS); **?**; person icon | UM 1 |
| 2.4 | Switch the help on and off | **?** in the header | A short explanation under every control |
| 2.5 | Switch the radar off and on from cold | SETTINGS, RADAR POWER OFF; then the RADAR key in the heading of PICTURE & RADAR CONTROL; press again at STANDBY | WARM UP with a countdown (about 1.5 minutes), STANDBY, then transmit (UM 2) |
| 2.6 | Put the radar and ARPA to the standard starting state | SETTINGS, DEFAULT SETTINGS (confirm) | X band, 6 NM, N UP TM GND, CPA 2 NM, TCPA 12 min (UM 8) |
| 2.7 | Store and recall your own settings | SETTINGS, User setting 1, Store; change something; Recall | Settings come back (UM 8) |

**Session 2.2 (1 hour): the left panels.** UM 3, UM 4, UM 5.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 2.8 | Change range, band, rings, pulse | RANGE − / +; BAND X / S; RINGS; PULSE AUTO, SHORT, MED, LONG | Range 0.25 to 96 NM; pulse shown as SP, MP or LP at the foot of the panel (UM 3) |
| 2.9 | Change orientation, motion and stabilisation | MODE: N UP, H UP, C UP; RM, TM; GND, SEA | H UP only with RM (UM 3) |
| 2.10 | Reset course-up and true motion | RESET: C-UP RST, TM RST | UM 3 |
| 2.11 | Set up the picture | GAIN, SEA, RAIN, TUNE (highest METER reading), BRILL, TRAILS | Each bar 0 to 100 (UM 5) |
| 2.12 | Use the signal processing | RADAR tab: echo stretch, echo averaging, interference rejection, performance monitor | IR, ENH, SC/SC, MON lit in the GAIN / CLUTTER heading (UM 5) |
| 2.13 | Measure with EBL and VRM | Tick EBL 1, move the cursor, double-click to lock; same for VRM 1; EBL BRG for TRUE / REL | MOVE, then LOCK; bearings end in T or R (UM 4) |
| 2.14 | Use the PI / MAP tools | PI / MAP: parallel index lines, offset EBL origin, off-centre, "Hold: graphics off" (or key H), Route, Search pattern, Charted coastline | UM 4 |

**Session 2.3 (1 hour): the right panels, own ship and the ship control window.** UM 2, UM 7, UM 11a.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 2.15 | Read own ship's data and say which sensor each comes from | OWN SHIP DATA panel: HDG GYRO, STW LOG, COG / SOG EPFS, LAT / LON, RUD, ROT, STEER, WIND, VIS, TIME | UM 2 |
| 2.16 | Open the ship control window and drag it to the second screen | SHIP CONTROL in the header; allow pop-ups and window placement if asked | STEERING, ENGINE TELEGRAPH, OWN SHIP DATA, EXERCISE (UM 7) |
| 2.17 | Steer by autopilot and by hand | STEERING: AUTOPILOT, SET COURSE −10, −1, +1, +10; HAND STEERING rudder keys | UM 7 |
| 2.18 | Change speed, stop and go astern | ENGINE TELEGRAPH | Ship gains and loses speed slowly (UM 7) |
| 2.19 | Anchor and weigh | Take the way off below 1 kn over the ground, then LET GO ANCHOR; WEIGH ANCHOR | UM 7 |
| 2.20 | Mark a man overboard | MOB | Red mark fixed to the ground (UM 7) |
| 2.21 | Choose who is at the controls (two names logged in) | MENU, own ship keys, "At the controls" | UM 8 |

**Session 2.4 (1 hour): the menu keys, communications and the control panel.** UM 7b, UM 8.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 2.22 | Open and close the menu | MENU (bottom right); CLOSE, MENU again or Esc | UM 1 |
| 2.23 | Send a typed message and a voice message | VHF/SIGNAL: type and send; hold "Hold to talk", speak, release | Station hears the clip; the log shows "[voice, n s]" with ▶ (UM 8, IM 6) |
| 2.24 | Sound a whistle signal and the automatic fog signal | VHF/SIGNAL: 1 SHORT, 5 SHORT, "Automatic fog signal every 2 minutes (restricted visibility)" | The signal is heard |
| 2.25 | Set the weather in free practice | WEATHER: sea state, rain, ducting, refraction, interference, wind, current, tide, Visibility | UM 8 |
| 2.26 | Find the hardware panel key list and change one key | SETTINGS, Control panel; "Set" | The key now works that function (UM 7b) |
| 2.27 | Show a trainee "My results" | EXERCISE, "My results", "Show my results" | UM 9 |

**Check items.**

- [ ] Names every panel and what is in it without the manual.
- [ ] Brings a display from RADAR: OFF to transmitting, and to DEFAULT SETTINGS.
- [ ] Explains to a "trainee" why H UP forces RM.
- [ ] Gets a voice message from a display to the station.
- [ ] Knows that the panel keys do nothing while the cursor is in a text box (UM 7b).

---

## M3. ARPA functions (4 hours, proposed)

**Objectives.** The candidate can use every ARPA function, show its limits to a class, and run the
ARPA self-test.

**Session 3.1 (1.5 hours): acquisition, data and alarms.** UM 6.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 3.1 | Acquire a target by hand and time it | Acquire, then click the echo | Broken circle; faint vector at about 1 min; full strength at about 3 min (UM 6) |
| 3.2 | Read its data | Select, click the target; or press its row in the list | TARGET DATA: BRG, RNG, course and speed, CPA, TCPA, BCR, BCT; a yellow ? while preliminary |
| 3.3 | Show and remove data labels | Click a target with Acquire or Select; click again | Label on and off (UM 6) |
| 3.4 | Set the limits and make a target dangerous | CPA/ALARM: CPA and TCPA limits | Red bold symbol, alarm sound (UM 6) |
| 3.5 | Acknowledge and silence | ALARM ACK; CPA/ALARM, "Silence sound 30 s" | One alert acknowledged at a time (UM 6) |
| 3.6 | Read the alert history | ARPA tab, CPA/ALARM (Alarms), "Alert history" | Last 200 alert events of this exercise (UM 2, IM 13) |
| 3.7 | Cancel targets | Cancel; Cancel all | UM 6 |

**Session 3.2 (1.5 hours): zones, vectors, trial and AIS.** UM 6, UM 8.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 3.8 | Set a guard zone with automatic acquisition and an exclusion area | GUARD; ARPA tab, "Automatic acquisition in guard zones" | Acquired in the zone with a warning; nothing in the exclusion area |
| 3.9 | Change vectors and past positions | VECTOR REL / TRUE and time; PAST POS; "Vectors of dangerous targets only" | UM 6 |
| 3.10 | Show PPC and PAD | DANGER | UM 6 |
| 3.11 | Run a trial manoeuvre with a delay | TRIAL | Large T; trial alarm; TIME TO MANOEUVRE, TIME FOR ACTION (UM 6) |
| 3.12 | Activate and filter AIS targets | AIS LIST: "Activate automatically", filter for sleeping targets; MORE / LESS on a selected AIS target | AIS FILTER shown; MISSING for data not sent (UM 8) |
| 3.13 | Set an anchor watch | At anchor: select a fixed target; CPA/ALARM, anchor watch, "On, selected target" | Warning when the mark has moved further than the distance (UM 6) |

**Session 3.3 (1 hour): self-test and ARPA limits.** `docs/certification/09-ANNUAL-TEST-PROCEDURE.md`
section 6; IM 5.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 3.14 | Run the ARPA self-test in free practice | ARPA tab, ARPA key, "ARPA operation", "Self-test" | PASS lines; T1 CPA 0.00 NM, TCPA 30.0 min; T2 CPA 3.00 NM, TCPA 30.0 min; "ARPA TEST: PASSED" |
| 3.15 | Make the self-test fail | From the station send "Gyro compass FAILED"; run the self-test; then Clear faults | "FAIL Gyro heading input: NO GYRO SIGNAL", "ARPA TEST: FAILED"; tracks lost |
| 3.16 | Show the effect of a gyro error and a log error | Station, CLASSROOM, "Faults to send": Gyro error, Log error | True data wrong; allow one tracking window (3 minutes) before judging (IM 5) |
| 3.17 | Compare the ARPA with the truth | Station, OWN RADAR, MENU, FAULTS, "Show truth" | Real CPA, TCPA, course and speed; target swaps counted (IM 5) |
| 3.18 | Show the ARPA switched to standby and back | ARPA tab, ARPA key, "ARPA: ON (press for standby)" | Standby clears every target |

**Check items.**

- [ ] Explains why the vector is not reliable for about three minutes after acquisition.
- [ ] Explains why, with a gyro or log error, true data is wrong while CPA and TCPA stay correct
  (UM 6).
- [ ] Runs the self-test and reads the result correctly.
- [ ] Knows that the ARPA is off in ROC exercises and the AIS is locked off in manual plotting
  exercises (IM 2).

---

## M4. The instructor station (6 hours, proposed)

**Objectives.** The candidate can run a whole class from the instructor station.

**Session 4.1 (1 hour): opening the station, tabs, batches and accounts.** IM 1, IM 1a, IM 2.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 4.1 | Open the station | "Radar Simulator - Instructor" shortcut, or the server address followed by `/instructor`; type the PIN | Station tabs: CLASSROOM, RECORDS, EXERCISES, BATCHES, SCENARIOS, OWN RADAR (IM 1) |
| 4.2 | Change the station PIN (on the training station only) | BATCHES, "Instructor access", "New PIN" (4 to 8 digits) | IM 1. The first PIN is 0000 |
| 4.3 | Make the training batch | BATCHES, "Batches, students and assignments": add a batch, names one per line, tick the exercises assigned, save | IM 2 |
| 4.4 | Switch on trainee accounts | BATCHES: tick "Trainees log in with their own name and PIN", "Save batch and limits" | Display accepts only names from the list, with a PIN (IM 1a) |
| 4.5 | Reset a trainee's PIN | BATCHES, "Trainee accounts of this batch", "Reset PIN" | Trainee chooses a new PIN at next login |
| 4.6 | Set the limits and timed changeover | BATCHES: "Students per display", "Hours per pair", "Change over at the controls every ... minutes", "Save batch and limits" | IM 2, IM 6a. Nothing enforced unless entered |
| 4.7 | Log out of the station | Person icon at the top right | IM 1 |

**Session 4.2 (1.5 hours): starting and controlling exercises.** IM 2, IM 7.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 4.8 | Start an exercise on one display and on all | CLASSROOM: choose the exercise; "Start exercise" on a card; "Start this exercise on all displays" | IM 2 |
| 4.9 | Pause and run | "Pause" / "Run" on a card; "Pause all" / "Run all" | IM 2 |
| 4.10 | Reset | "Reset" on a card; "Reset all" (asks first) | Work so far is not kept (IM 2) |
| 4.11 | Take a display back in time | "Back 2 min", "Back 5 min"; "Take all back 2 min" | Trainees told; ARPA empty. Not in ROC exercises (IM 2) |
| 4.12 | Move own ship | CLASSROOM, "Move own ship": bearing, distance, optional heading and speed, then "Move" on a card | Written in the record; not in ROC exercises (IM 2) |
| 4.13 | Start a linked exercise | OWN RADAR: load a scenario; CLASSROOM, "Start a LINKED exercise on all displays with the scenario loaded here" | Each own ship 5 NM from the start, a target on the others' radar; runs at 1x (IM 7) |

**Session 4.3 (1.5 hours): monitoring.** IM 6, IM 6a.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 4.14 | Read the display cards | CLASSROOM | Small picture, exercise, time, heading, speed, tracks, answers, alarms |
| 4.15 | Use "Needs attention" | CLASSROOM, "Needs attention"; "Watch" beside a line | NOW, SOON and NOTE lines, most urgent first (IM 6a) |
| 4.16 | Read the class table | CLASSROOM, class table | Trainee at the controls, points, closest vessel, first action, flags (IM 6a) |
| 4.17 | Watch a display | "Watch" on a card; "Stop watching" | Trainee's picture every two seconds with settings (IM 6a) |
| 4.18 | Observe a display | "Observe" on a card: tick Yes / No for the group or one trainee ("About"); "Save notes"; "Show the standard of each item" | Ticks go into the record (IM 6a) |
| 4.19 | Send a message to all displays | CLASSROOM, "Message to all displays" | Box under the header on each display (UM 8) |
| 4.20 | Receive and replay a voice message | Trainee: VHF/SIGNAL, "Hold to talk". Station: radio log, ▶ | IM 6. Microphone works only through the kiosk shortcuts (secure page) |

**Session 4.4 (1 hour): faults, weather, targets and traffic behaviour.** IM 3, IM 4, IM 5.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 4.21 | Send faults to one display and to all; clear them | CLASSROOM, "Faults to send"; "Send faults" on a card or "Send these faults to all displays"; "Clear faults" | Trainees are not told (IM 5). Go through the fault table of IM 5 |
| 4.22 | Set the weather on a display | CLASSROOM, "Set this weather"; "Send the weather to"; "Visibility" | Acts at once (IM 3) |
| 4.23 | Change how the other ships behave | CLASSROOM, "How the other ships behave"; "Set on the display chosen above" | IM 3 |
| 4.24 | Alter, add and remove a target on a display | CLASSROOM, "Targets on a display, while the exercise runs": "Alter this target now", "Add this target now", "Remove this target" | Written in the display's record (IM 4) |
| 4.25 | Give a target on a display a typed track | "Track for this target": for example `045/6, 090/8`; "Set this track"; "Take off this track" | IM 4 |
| 4.26 | Add random traffic | "Random traffic": number, close-quarters ships, ring, seed; "New seed" | Same seed, same ships (IM 4). Look at it first on a coast (IM 13) |

**Session 4.5 (1 hour): practise from a replay moment.** IM 2, IM 8.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 4.27 | Start a display from a moment of a finished exercise | RECORDS, open the exercise, move the replay slider to the moment, choose a display, "Start this display from this moment" | Free practice, not marked; weather and faults changed during the exercise, programmed tracks and added ships are not restored; not for ROC exercises (IM 2) |

**Check items.**

- [ ] Runs a 20-minute exercise on two displays from the station alone: start, pause, a fault, a
  weather change, a message, finish.
- [ ] Explains why the station's batches replace changes made on a display (IM 1, point 4).
- [ ] Knows which station actions are not possible in an ROC exercise (back in time, move own ship,
  practise from a moment).
- [ ] Knows that the attention flags use the real positions and take no part in the marking (IM 6a).

---

## M5. Building scenarios and programmed tracks (3 hours, proposed)

**Objectives.** The candidate can build a scenario, give targets programmed tracks, test it, save it
and move it to another computer.

**Session 5.1 (1.5 hours): the scenario editor.** IM 11.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 5.1 | Start from an existing scenario | Station, SCENARIOS, "Scenario editor" | IM 11 |
| 5.2 | Set own ship, sea state, current and visibility | Editor fields: own ship heading and speed, sea state, current, Visibility | IM 11, IM 3 |
| 5.3 | List targets with one alteration | Bearing and range from own ship's start, course, speed, alteration at a given minute | IM 11 |
| 5.4 | Load, save and move the scenario | "Load in simulator"; "Save to library"; "Download JSON"; "Open JSON file" | Saved scenarios appear in the free practice list (IM 11) |

**Session 5.2 (1 hour): programmed tracks on the station's own radar.** IM 4.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 5.5 | Programme a track | OWN RADAR, MENU, INSTR, "Inject events (this display)": choose the target; "Programme a track"; click up to 20 points; "Undo point"; optional "Speed on the track"; "Set track" | Orange numbered points; the target steers from point to point (IM 4) |
| 5.6 | Show and end tracks | Tick "Show target tracks on this display"; "Take off track" | Blue tracks on the station's own radar only (IM 4) |
| 5.7 | Look at many tracked ships | MENU, SCENARIO, "Traffic: 100 ships on programmed tracks" | 100 ships moving together (IM 4) |

**Session 5.3 (0.5 hour): the scenario file.** IM 11. For candidates who will write files by hand.
Read the JSON keys `route`, `structures`, `paint`, `ais`, `aisClass`, `aisStatic`, `terrain`,
`origin`, `tss` and `env.tide` (IM 3, IM 11, IM 13). A traffic separation scheme can be set only in
a file; the editor does not draw one.

**Check items.**

- [ ] Builds a three-ship crossing scenario with one alteration and tests it on OWN RADAR before
  use with trainees.
- [ ] Knows that a track for a target on a trainee's display is typed, not clicked (IM 4, IM 13).
- [ ] Knows that random traffic is placed without regard to land (IM 13).

---

## M6. Exercises, marking, scoring settings and the institute profile (3 hours, proposed)

**Objectives.** The candidate can choose exercises, explain how they are marked, enter the
institute's own marking scheme, and check the exercises after a change.

**Rule for this module.** Do not invent pass marks or tolerances. The values in the simulator are
placeholders. Only the institute's approved marking scheme (RSIM-EC-13 (proposed), once approved) may replace them. If the institute
has none yet, leave the pass mark blank: scores are then reported without pass or fail (IM 9).

**Session 6.1 (1 hour): the exercises.** IM 9a, IM 9b, UM 8, UM 9.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 6.1 | List the exercises | ARPA EX (1 to 33); ROC EX (six ROC exercises) | UM 8 |
| 6.2 | Print the exercise sheets | Station, EXERCISES, "Exercise sheets" | Same form for every exercise, made from the marking data (IM 8a) |
| 6.3 | Work one exercise as a trainee to Finish and read the result with "Why" | ARPA EX; RUN; ANSWER; Finish; "Why" | UM 9 |
| 6.4 | Show the AIS lock in a manual plotting exercise | ARPA EX, exercise 12 to 21 | AIS OFF, greyed out (IM 2) |

**Session 6.2 (1.5 hours): scoring settings, time limits and marking sheets.** IM 9, IM 9c.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 6.5 | Read the scoring settings and say which are placeholders | Station, EXERCISES, "Scoring settings (placeholders)" | All of them (IM 9) |
| 6.6 | Enter the institute's values (on the training station; use the institute's approved scheme RSIM-EC-13 (proposed), or practice values that are then reset) | Same place; pass mark blank if none approved | IM 9 |
| 6.7 | Set and remove a time limit | EXERCISES, Scoring settings, "Time limit for the exercise", "Set this time limit"; blank to remove | One more marked item (IM 9c) |
| 6.8 | Print marking sheets | EXERCISES, "Marking sheets" | Boxes for the institute's own limits (IM 9) |
| 6.9 | Run the self-test of the exercises | EXERCISES, "Self-test of the exercises", "Run self-test" | "ALL 33 EXERCISES PASSED" (`docs/certification/09-ANNUAL-TEST-PROCEDURE.md` section 7). Run after any change of scoring settings (IM 10) |

**Session 6.3 (0.5 hour): the institute profile.** `docs/INSTITUTE-PROFILE.md`, IM 9.

- The profile `institute.json` in the server's data folder sets the name, address, logo, report
  footer and the institute's own marking scheme. "reset" of the scoring settings goes back to the
  profile, not to the placeholders.
- A profile with any error is refused as a whole: the header shows "INSTITUTE PROFILE NOT USED".
- Every report carries the simulator version, and every record keeps the criteria it was marked
  with on its day (IM 8a).

**Check items.**

- [ ] Says where the pass mark comes from at this institute, and that the simulator gives none.
- [ ] Runs the self-test after a change of settings and reads the result.
- [ ] Explains that a change of limits does not change what an old result means (IM 8a).

---

## M7. Assessment on the simulator (4 hours, proposed)

**Objectives.** The candidate can set up and conduct a practical examination, use the observation
checklist, assess each trainee of a group fairly, and record a decision. The candidate can explain
that the score is a guide only and **the assessor's decision is the prime criterion** (STCW Code
A-I/12, paragraph 8; IM 8).

**Session 7.1 (1 hour): examinations.** IM 9c.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 7.1 | Choose the parts of the ROC and ARPA examinations | Station, EXERCISES, Examinations: choose parts (hold Ctrl or Cmd and click); "Save the parts" | The parts proposed are a proposal only (IM 9c). Use the institute's own (RSIM-EC-13 (proposed), rows M149 and M150) |
| 7.2 | Start an examination on a display | Choose the display; "Start the ROC examination" or "Start the ARPA examination" | Part 1 starts; Finish offers the next part; target names off; "Why" shown to the assessor only (UM 9) |
| 7.3 | Print the results | "Examination results" | One page per examination, room for the decision |

**Session 7.2 (1 hour): the observation checklist and the group.** IM 6a.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 7.4 | Put in the briefing objectives as checklist items with standards | CLASSROOM, Observe, "Checklist items": `item :: what Yes looks like :: what No looks like` | Every assessor ticks against the same words |
| 7.5 | Tick for one trainee of a pair | Observe, "About": the trainee; Yes / No | IM 6a |
| 7.6 | Check who was at the controls | Display: MENU, own ship keys, "At the controls"; station: opened record, "Each trainee" | Time at the controls, answers and actions per trainee (IM 8a) |

**Session 7.3 (1.5 hours): the evidence and the decision.** IM 8, IM 8a.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 7.7 | Read the evidence in a record | RECORDS, "Records, replay and reports", "Open" | Score against the pass mark in force, safety outcomes, flags, ticks, measured facts, criteria of the day (IM 8a) |
| 7.8 | Enter a decision | Opened record: "Competent" or "Not yet competent", assessor's name, remarks; for a group, each trainee too | IM 8 |
| 7.9 | Make a decision against the record | Enter "Competent" where a safety outcome failed | The station will not save until a reason is written (IM 8a) |
| 7.10 | Compare assessors | Under the records list, "Assessors compared" | A difference is a reason to talk, not a proof (IM 8a) |

**Session 7.4 (0.5 hour): fair assessment, discussion.** Cover:

- Same exercise sheet, same briefing and same checklist standards for every trainee (IM 8a).
- Trainee accounts, so that a record belongs to the person named (IM 1a). The PIN is not real
  security (IM 13).
- Lock the display for assessment: kiosk shortcut, and a Windows assigned-access account where set
  up (IM 12). Not yet tried on the academy's PCs.
- What the simulator cannot judge: timing of action, communication, use of the controls, what
  trainees say to each other (IM 9, IM 13). The assessor judges these.
- The records name who was at the controls, not whose hand was on the mouse (IM 13).
- Assessment records are kept at least twelve months (DGS Order 05/2016 paragraph 4.10; see M9).

**Check items.**

- [ ] Explains in one sentence why the score is not the decision.
- [ ] Writes a decision with remarks that a second assessor could follow.
- [ ] Writes three checklist items with "Yes" and "No" standards from a briefing.
- [ ] States the institute's examination parts and pass standard (RSIM-EC-13 (proposed)), or that they are not yet set.

---

## M8. Debriefing (3 hours, proposed)

**Objectives.** The candidate can run a structured debrief from the record, for one display and for
the whole class, and print the debrief pack and reports.

**Session 8.1 (1 hour): the replay.** IM 8.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 8.1 | Replay an exercise | Opened record: "Play"; slider; "Replay speed" 0.25x to 60x | Own track green, targets yellow, events and alarms (IM 8) |
| 8.2 | Show the trainee's radar picture | Below the track plot | One picture every 15 s. None for a record from another PC (IM 8) |
| 8.3 | Jump to a flagged moment | Bookmarks | Replay goes to 10 s before it (IM 8) |

**Session 8.2 (1.5 hours): the guided debrief.** IM 8a. Run a full debrief of a candidate's exercise.

| # | Step | What the candidate does |
|---|------|-------------------------|
| 8.4 | 1 The trainees' own view | Asks before showing anything |
| 8.5 | 2 The key moments | Uses the keys for flags, changes at the controls, acts of the instructor and alarms |
| 8.6 | 3 The facts against the criteria | Shows what was met and what was not |
| 8.7 | 4 The questions | Chooses among the questions written from what happened (IM 13: they do not know what trainees said or meant) |
| 8.8 | 5 The goals agreed | Types the goals; ticks each step; "Save the debrief" |

**Session 8.3 (0.5 hour): papers and the class debrief.** IM 8, IM 8a.

| # | Task | Keys / path |
|---|------|-------------|
| 8.9 | Print the debrief pack | Opened record, "Debrief pack" |
| 8.10 | Print the report; save the result and record | "Report (print or save as PDF)"; "Result (CSV)"; "Record (JSON)"; "Export all (CSV)" |
| 8.11 | Debrief the class on one exercise | "The class on this exercise" |
| 8.12 | Print a trainee file and a progress page | Under the records list: choose the name, "Trainee file", "Progress of this trainee"; BATCHES, "Progress of this batch" |

**Check items.**

- [ ] Runs the five steps in order, letting the trainee speak first.
- [ ] Explains why the line of the progress chart is not by itself a measure of progress (IM 8).
- [ ] Knows that the debrief questions are written by fixed rules and must be chosen with judgement.

---

## M9. Records (3 hours, proposed)

**Objectives.** The candidate can keep the records safe on the classroom server, manage instructors'
accounts, make and restore backups, check the records, and keep records for at least twelve months.

**Session 9.1 (1 hour): the classroom server and accounts.** IM 8, "Keeping the records".

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 9.1 | Connect the station to the server store | RECORDS, "Keeping the records", "Server key": type the station key, "Use this server key" | Records go to the server (IM 8) |
| 9.2 | Log in with an instructor account | "Log in to the server"; "Log out of the server" | Login lasts 12 hours; 5 wrong passwords, 15 minutes' wait (placeholders, IM 8) |
| 9.3 | (Administrator) Add an account and set a password | "Add this account"; "Set password" | Password of 8 characters or more |
| 9.4 | Change your own password | Same part of RECORDS | IM 8 |
| 9.5 | Read what was done | "What was done" (administrators) | Logins, records, settings, backups (IM 8) |
| 9.6 | Take the class to another station | On another PC: open the station, type the key, "Take the batches and settings from the server" | IM 8 |
| 9.7 | Bring back an older exercise | "On the server", "Bring this exercise back with its replay" | IM 8 |

**Session 9.2 (1 hour): backups and the record check.** IM 8; OP 6, OP 8.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 9.8 | List the server's backups and make one | RECORDS, "Keeping the records", "Backups, export and instructors' accounts on the classroom server"; "Back up the server now" | Daily backups, last 14 kept (IM 8) |
| 9.9 | Export everything | "Export everything on the server (one file)" | One file to keep away from the server PC |
| 9.10 | Back up the station's browser | "Back up everything (JSON)"; "Restore from a backup" | Never deletes (IM 8) |
| 9.11 | Check the records | "Check the records" | "Everything matches." and the head of the chain |
| 9.12 | Write the head of the chain in the record register | Register [ref]: date, head, counts, name | IM 8; OP 7 |
| 9.13 | Watch (do not do on the live server) a restore on a test copy | `docs/certification/09-ANNUAL-TEST-PROCEDURE.md` section 9.2 | Administrator demonstrates |

**Session 9.3 (1 hour): what the records are for, and the rules.** Discussion.

- Assessment records are kept **at least twelve months** (DGS Order 05/2016 paragraph 4.10). The
  station's browser keeps only the newest 60 exercises in full and 300 more in short (IM 8, IM 13):
  the server store and the exports are what keep them for the year. The institute's retention period
  is at least 12 months (DGS Order 05/2016 4.10, as the project records it).
- The `data` folder and the backups hold trainees' names and results. They are not encrypted, and the
  key and passwords travel in clear on the classroom network (IM 8). Keep them as the institute keeps
  its other records [institute's data protection procedure ref].
- The server's backups do not hold the instructors' accounts (IM 8). The institute's own copy of the
  whole `data` folder does (OP 8).
- The licence: red text in the header means something is wrong with it; nothing stops working
  (IM 8, `docs/LICENSING.md`).

**Check items.**

- [ ] Explains what "Check the records" finds and what it cannot find (a whole rewritten log), and
  why the head is written down each week.
- [ ] Says where the records for a course twelve months ago are kept, and how to bring one back.
- [ ] Says what to do when the check shows FAILED (OP 9).

---

## M10. The robot student for demonstrations (1.5 hours, proposed)

**Objectives.** The candidate can use the robot student to show a class what an exercise asks for,
what full marks look like, and how the marking answers to poor work. The candidate can explain what
the robot is not.

| # | Task | Keys / path | What to see |
|---|------|-------------|-------------|
| 10.1 | Open the robot student | Address followed by `/#demo` (from the classroom server), or `radar-simulator.html#demo` | No login; the robot bar at the foot of the screen (IM 10a) |
| 10.2 | Run an exercise at level 5 | Bar: choose the exercise, "Level 5", a seed, the wait speed (1x to 20x); START | Yellow ROBOT pointer works the controls; caption says what and why; every item credited (IM 10a) |
| 10.3 | Run the same exercise at level 2 | Same, "Level 2" | Mistakes in amber in the log; the result shows what they cost |
| 10.4 | Teach step by step | Tick "TEACH: stop at each reason"; NEXT (or Space, Enter or N) | The robot and the clock wait at each reason until NEXT. WHY panel shows the reason |
| 10.5 | Stop or take over | PAUSE; STOP; TAKE OVER | TAKE OVER leaves the exercise to you (IM 10a) |
| 10.6 | Find the robot's record at the station | RECORDS | Named "Robot student (level n)"; left out of trainee files and progress |

Note: the TEACH switch and NEXT key are in the program (`src/ui/robot-ui.ts`) but not yet described
in IM 10a.

**Check items.**

- [ ] Explains that the robot is a demonstration, not a model of how trainees learn or err, and that
  its mistake rates are not part of any marking scheme (IM 10a).
- [ ] Explains that the robot answers with the value the exercise checks against, so it proves
  nothing about the answer key itself.
- [ ] Uses the same level and seed to show the same mistakes again.

---

## M11. Daily operation and faults (2.5 hours, proposed)

**Objectives.** The candidate can open, start, check, run and close the simulator room, and deal with
the usual faults, by `docs/course/08-SIMULATOR-OPERATING-PROCEDURES.md`.

| # | Task | Reference |
|---|------|-----------|
| 11.1 | Do the room opening checks and the start-up in the right order | OP 1, OP 2 |
| 11.2 | Check the version and the licence on every page | OP 3 |
| 11.3 | Check one display completely: radar, controls, panel keys, sound, microphone | OP 4 |
| 11.4 | Do the end-of-day steps: records reached the server, Check the records, shut-down order | OP 6 |
| 11.5 | Make the weekly external copy (watch, if not an administrator) | OP 8 |
| 11.6 | For each fault in the fault table, say the likely cause and the action. The course instructor sets at least three of them up live (for example: a display shortcut to a wrong address; "Audible alarms" unticked; the microphone opened from a typed address) | OP 9 |
| 11.7 | Fill in a logbook line | OP 11 |

**Check items.**

- [ ] Starts the room from cold in the right order without help.
- [ ] Finds and clears three set-up faults.
- [ ] Knows whom to call and what to send them (OP 10).

---

## 13. Hands-on task record

The course instructor ticks each task as the candidate completes it. One sheet per candidate.

| Module | Tasks | All done (initials, date) | Tasks not done, and why |
|--------|-------|---------------------------|-------------------------|
| M1 | 1.1–1.5 | | |
| M2 | 2.1–2.27 | | |
| M3 | 3.1–3.18 | | |
| M4 | 4.1–4.27 | | |
| M5 | 5.1–5.7 | | |
| M6 | 6.1–6.9 | | |
| M7 | 7.1–7.10 | | |
| M8 | 8.1–8.12 | | |
| M9 | 9.1–9.13 | | |
| M10 | 10.1–10.6 | | |
| M11 | 11.1–11.7 | | |

## 14. Final practical assessment of the candidate (4 hours, proposed)

**Form.** The candidate runs a short class alone from the instructor station, with two displays
worked by other candidates or staff playing trainees. The course assessor watches, asks questions and
marks the checklist. The scenario and the faults are chosen by the course assessor and not told to
the candidate beforehand.

**Standard.** Each item is marked "Competent" or "Not yet competent". The course assessor's decision
is the prime criterion. The pass standard for this course is [institute to set]; the project gives
none.

### 14.1 Checklist

| # | The candidate... | Competent | Not yet competent | Remarks |
|---|------------------|-----------|-------------------|---------|
| A1 | Opens the room and starts the simulator in the right order; checks version and licence (OP 1–3) | | | |
| A2 | Checks a display: radar, controls, sound, microphone (OP 4) | | | |
| A3 | Sets up a batch with accounts and assigns exercises (M4) | | | |
| A4 | Briefs the trainees from the exercise sheet, with the objectives and how they will be assessed (M6, M7) | | | |
| A5 | Starts an exercise on both displays and controls it: pause, run, back in time (M4) | | | |
| A6 | Injects a fault and a weather change at a suitable moment, and says why (M4) | | | |
| A7 | Follows both displays with "Needs attention", the class table, Watch and Observe (M4) | | | |
| A8 | Answers a typed and a voice message (M4) | | | |
| A9 | Explains, when asked, two limits of the simulator that bear on this exercise (M1) | | | |
| A10 | Works the trainee display and the ARPA correctly when showing a trainee (M2, M3) | | | |
| A11 | Builds or changes a scenario and tests it on OWN RADAR (M5) | | | |
| A12 | Leaves the scoring settings as the institute's approved scheme; does not invent a pass mark; runs the self-test after a change (M6) | | | |
| A13 | Reads the evidence in the record and writes a decision with remarks; gives a reason where the decision goes against the record (M7) | | | |
| A14 | Runs the five-step guided debrief and prints the debrief pack (M8) | | | |
| A15 | Checks that the records reached the server; runs "Check the records"; writes the head in the register (M9) | | | |
| A16 | Makes a server backup and an export (M9) | | | |
| A17 | Uses the robot student to show one exercise at two levels (M10) | | | |
| A18 | Finds and clears a fault set by the course assessor, using the fault table (M11) | | | |
| A19 | Closes the room in the right order and fills in the logbook (M11) | | | |
| A20 | Says that the simulator is not type approved and not for navigation, when asked by a "trainee" (M1) | | | |

### 14.2 Sign-off form

| | |
|---|---|
| Candidate's name | |
| Candidate's position | |
| Date(s) of the course | |
| Date of the final assessment | |
| Simulator version used (foot of the page) | v0.7.0, build [stamp] |
| Result | Competent / Not yet competent |
| Items to repeat (if not yet competent) | |
| Date of re-assessment (if any) | |

| | Name | Signature | Date |
|---|------|-----------|------|
| Candidate | | | |
| Course assessor | | | |
| Course director | | | |

## 15. Assessors: supervised assessments (assessor candidates only)

DGS Order 05/2016 asks that an assessor has practical assessment experience on this type of
simulator under an experienced assessor. After passing section 14, the assessor candidate assesses
real trainees while an experienced assessor on this simulator watches and countersigns. The number of
supervised assessments is [institute to set]; the project gives none.

| No. | Date | Course and batch | Exercise or examination | Trainee(s) | Candidate's decision | Experienced assessor agrees? (Yes / No, remarks) | Experienced assessor's name and signature |
|-----|------|------------------|-------------------------|------------|----------------------|----------------------------------------------------|-------------------------------------------|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| [n] | | | | | | | |

"Assessors compared" (IM 8a) shows the candidate's decisions beside the others'. Use it in the
review with the experienced assessor.

## 16. Record of training / certificate of completion (template)

> This is an internal record of the institute. **It is not a DG Shipping certificate**, and it does
> not replace IMO Model Course 6.10 or the TOTA course.

---

**[Institute name]**
[Institute address]

**RECORD OF TRAINING — INSTRUCTOR AND ASSESSOR TRAINING ON THE ROC / ARPA RADAR SIMULATOR**

Record no.: [ref]

This is to record that **[Full name]**, [CoC grade and number, if any], [INDoS no., if any],
attended the institute's course "Instructor and assessor training course on the ROC / ARPA radar
simulator" (document RSIM-TT-07 (proposed), version [n]) from **[date]** to **[date]**, a total of **[hours]** hours,
on the ROC / ARPA radar simulator version **0.7.0** (a training simulator, not type approved; approval
pending), installed at [room / location].

The course covered: the simulator and its limits; the trainee display and the ARPA; the instructor
station; scenarios and programmed tracks; exercises and marking; assessment; debriefing; records;
the robot student; daily operation and faults.

Final practical assessment on [date]: **[Competent / Not yet competent]**.

For assessors only: supervised assessments completed: [number], under [experienced assessor's name],
from [date] to [date].

This record gives practical operational experience of this particular simulator, as asked by DG
Shipping Order 05/2016 (paragraphs 3.2.1.3 and 3.2.1.8). It is not a certificate issued or approved
by DG Shipping.

| | Name | Signature | Date |
|---|------|-----------|------|
| Course assessor | | | |
| Course director | | | |
| Head of institute / Principal | | | |

[Institute seal]

---

## 17. Keeping this course up to date

- When a new version of the simulator is installed, the course director reads `CHANGELOG.md` and the
  changed manual sections and updates the tasks. Instructors trained on an earlier version are briefed
  on the changes [institute to set: how, and recorded where].
- Refresher: [institute to set interval].
- Changes to this document are recorded below.

| Version | Date | Change | By |
|---------|------|--------|----|
| draft 1 | 4 Dec 2026 | First draft | [name] |

## 18. Placeholders to fill in

[Institute name], document numbers (RSIM-TT-07 and the cross-references are proposals), entry requirements (section 3), course director, instructors and
experienced assessor (section 4), number of candidates, teaching hours per day, all hours (section 5,
proposed), the institute's marking scheme, examination parts and pass standards (M6, M7), retention
period (M9), pass standard of the final assessment (section 14), number of supervised assessments
(section 15), refresher interval (section 17).
