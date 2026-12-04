# Operational test programme

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.8.4 and 1.9 (test programme for a Class S (NAV) statement of compliance, scope radar and ARPA) |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held. This programme has not yet been approved by DNV or run
in front of an auditor.

## 1. Purpose and how to use this programme

DNV-ST-0033 1.8.4 asks for a test programme that DNV approves before the tests. It must describe
each test item, how it is tested, what is to be observed, and the acceptance criterion with its
justification. The guidance note asks for operational tests that go from start-up to full
operation. 1.9.2 says the initial tests are witnessed by a DNV auditor on the complete installed
simulator. 1.9.1.4 says copies of the approved programme are kept with the simulator.

This programme follows one classroom session in order: installation check, server start, licence,
logins, radar start-up, the picture controls, the ARPA, the instructor's facilities, exercises,
replay, records and backups, then shutdown. There is no manufacturer's site acceptance test (SAT)
to start from (1.8.4.1): this programme is the first.

**Scope.** Class S (NAV) is set case by case (DNV-ST-0033 3.2.5 and 3.3.1.1, as summarised in
`docs/STANDARD-GAP-ANALYSIS.md`). The owner proposes radar and ARPA only, with these lines of
Section 3: Table 3-3 items 1.1.8, 1.1.9, 1.1.14, 1.1.15, 1.1.16, 1.1.20; Table 3-4 items 2.1.1,
2.1.2, 2.1.4, 2.1.9, 2.1.10; Table 3-5 items 3.1.1, 3.1.4, 3.1.20, 3.1.21. The scope must be
agreed with DNV before the witnessed test.

**The DNV text is not reproduced here.** Requirements are given by paragraph number with a few
words of summary only.

### 1.1 The installation to be tested

| Part | What | Where it is described |
|------|------|-----------------------|
| Server PC | Windows 10 or 11, Node.js 18 or later, release 0.6.0 installed with `install/windows/install-server.ps1` | `docs/INSTALL.md` |
| Instructor station | A PC with Edge or Chrome, shortcut made with `install-display.ps1 -Instructor` | `docs/INSTALL.md`, `docs/INSTRUCTOR-MANUAL.md` section 1 |
| Student displays | At least two PCs (STCW A-I/12 4.3 asks for at least two own-ship stations), kiosk shortcut made with `install-display.ps1` | `docs/INSTALL.md`, `docs/INSTRUCTOR-MANUAL.md` section 12 |
| Network | One classroom network, set to Private on the server PC | `docs/INSTALL.md` |
| Manuals | `docs/USER-MANUAL.md` (learners), `docs/INSTRUCTOR-MANUAL.md` (instructor and assessor) | DNV-ST-0033 2.1.1.4, 2.2.1.3 |

The Windows installation itself is tested step by step in `19-WINDOWS-TEST-SHEET.md`. That sheet
must be completed before this programme is witnessed: the Windows scripts have not yet been tried
on a Windows PC (`docs/INSTALL.md`, first paragraph).

### 1.2 Where the acceptance criteria come from

Every criterion below comes from one of these, and says which:

- **A.823(19)**: IMO performance standards for ARPA.
- **MSC.192(79)**: IMO revised performance standards for radar equipment.
- **IEC 62388:2013** and **IEC 62288:2014**: the radar and display test standards, as read and
  recorded in `docs/IEC-CHECK.md`.
- **MSC.302(87)**: IMO bridge alert management.
- **STCW A-I/12**: the STCW Code's standards for simulators, as mapped in
  `docs/COMPLIANCE-MATRIX.md` section 4a.
- **Documented behaviour**: what the simulator's own manuals say it does
  (`docs/USER-MANUAL.md`, `docs/INSTRUCTOR-MANUAL.md`, `docs/INSTALL.md`). Here the test checks that
  the product does what its documents say.

None of the standards' texts is in this repository. Figures quoted below are those already written
in the repository's documents and tests, with the file named. Where the repository only has a
placeholder, the criterion says **"placeholder — institute to set"**. No other limit is invented.

A simulator is not a radar and cannot be type approved to these standards. They are used as the
description of how real equipment behaves (DNV-ST-0033 2.1.1.2: where the equipment is no specific
make, the IMO performance standard's functions are followed).

### 1.3 Automated evidence already in the repository

Each item lists the automated tests that already check the same behaviour. They are evidence that
the item was checked during development; they do not replace the witnessed test.

| Evidence | How it is run | Notes |
|----------|---------------|-------|
| Unit tests, `tests/*.test.ts`, `tests/*.test.mjs` | `npm test` in the source repository | Not in the release package. Expected values come from independent calculation (CLAUDE.md) |
| Exercise self-test, `tests/selftest.test.ts`, `tests/selftest-2.test.ts`, `tests/selftest-3.test.ts` | `npm run selftest` in the source repository; also on the station (TP-36) | |
| Screen test, `scripts/screen-test.mjs` | `npm run test:screen` after a build; needs Playwright | Drives the built page in a headless browser at 1366x768, 1280x600 and 1920x1080 |
| Link test, `scripts/link-test.mjs` | `npm run test:link` after a build; needs Playwright | One server, a station and four displays in separate browser profiles on one machine. Not a test on separate PCs |
| Robot student, `scripts/robot-demo-test.mjs` | `node scripts/robot-demo-test.mjs` after a build | Works exercises through the screen |

The supplier should run `npm test`, `npm run typecheck`, `npm run test:screen` and
`npm run test:link` on the commit the release was built from, and attach the output to the test
report. The build stamp in the foot of the page (TP-04) names that commit.

### 1.4 How to record results

Each item has a result line in the record sheet (section 8). Write Pass, Fail or Not tested, and a
note. A Fail is not corrected during the witnessed test; it is recorded, and the change log
(`09-ANNUAL-TEST-PROCEDURE.md` section 10) records the correction later.

Default ARPA limits used below: CPA 2 NM, TCPA 12 min, the DEFAULT SETTINGS of IEC 62388 Table 35
as the simulator gives them (`docs/USER-MANUAL.md` section 8).

## 2. Part A: installation and start-up

### TP-01 Release identity and file integrity

- **Requirement.** DNV-ST-0033 1.9.1.1 and 1.9.1.5 (the tested version is the certified version; a
  change log is kept). No IMO, IEC or STCW paragraph.
- **Procedure.**
  1. Note the name of the release zip (`radar-sim-0.6.0.zip`) and its source (supplier's delivery).
  2. In the unpacked folder, open `READ-ME-FIRST.txt` and `CHANGELOG.md`.
  3. Check every file against `SHA256SUMS.txt`. On Windows, per file:
     `Get-FileHash <file> -Algorithm SHA256`. On Linux: `sha256sum -c SHA256SUMS.txt`.
  4. In `C:\RadarSim`, repeat the check after installation.
- **Observe.** The version in `READ-ME-FIRST.txt`, in `package.json` and at the top of
  `CHANGELOG.md`. The result of every checksum.
- **Acceptance criterion.** Version 0.6.0 everywhere. Every file listed in `SHA256SUMS.txt` matches.
  (In the repository's copy, `release/radar-sim-0.6.0/`, 17 files are listed and all 17 matched with
  `sha256sum -c` on 30 Nov 2026.)
- **Justification.** Documented behaviour: `scripts/package.mjs` writes a SHA-256 for every file of
  the release; `docs/INSTALL.md` "Server PC" step 1.
- **Automated evidence.** `tests/b53-package.test.mjs` (the zip is read back whole by Python's
  `zipfile`, which checks every CRC). `scripts/package.mjs` refuses to package a page built from
  another version.
- **Limit.** `SHA256SUMS.txt` is not signed: it shows that files arrived whole, not who made them.

### TP-02 Installation state of the server PC

- **Requirement.** DNV-ST-0033 2.1.1.6 a) and f) (starts with little user action; learners have no
  easy access to configuration files). No IMO, IEC or STCW paragraph.
- **Procedure.** On the server PC, in PowerShell as Administrator:
  1. `Get-ScheduledTask -TaskName "Radar Simulator Server"`
  2. `Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP 8080)" | Select-Object DisplayName, Enabled, Direction, Action, Profile`
  3. `Get-NetConnectionProfile`
  4. `icacls C:\RadarSim\data`
  5. `Get-Content C:\RadarSim\start-server.cmd`
- **Observe.** The task, the firewall rule and its profile, the network category, the permissions on
  the data folder, the starter file.
- **Acceptance criterion.** As `install/windows/install-server.ps1` is written: the task exists and
  runs as SYSTEM at start-up; the inbound TCP rule on the port allows the Private profile only; the
  classroom network is Private; the data folder grants access to Administrators and SYSTEM only,
  without inheritance; `start-server.cmd` sets `PORT` and `RADAR_SIM_DATA` and starts
  `server\server.mjs`.
- **Justification.** Documented behaviour: header comment of `install-server.ps1`; `docs/INSTALL.md`.
- **Automated evidence.** None. The scripts have not been run on Windows. See
  `19-WINDOWS-TEST-SHEET.md` part A.

### TP-03 Server start with the PC

- **Requirement.** DNV-ST-0033 2.1.1.6 a). STCW A-I/12 4.3 (at least two own-ship stations: the
  server links them).
- **Procedure.**
  1. Restart the server PC. Do not log on.
  2. From the instructor's PC, open `http://<server>:8080/api/licence` in the browser.
  3. Open `http://<server>:8080/instructor`.
  4. Later, as Administrator on the server PC, read `C:\RadarSim\data\server-console.txt`.
- **Observe.** Whether the server answers before anyone logs on at the server PC. The start lines in
  `server-console.txt`.
- **Acceptance criterion.** The licence address answers with a short JSON text. The page opens. The
  console file has a new block starting "Radar simulator classroom server running.", the address
  lines, "Records and class settings are kept in: C:\RadarSim\data", the station key line, the
  backup line and the licensing line (all as printed by `server/server.mjs`).
- **Justification.** Documented behaviour: `docs/INSTALL.md` "Server PC" step 2 (starts with
  Windows, before anyone logs in).
- **Automated evidence.** `tests/server.test.mjs` ("classroom server relay", "classroom server
  store"). `scripts/link-test.mjs` checks "after the server is started again, the instructor display
  is linked again". The start-up lines were seen when the 0.6.0 release server was started on Linux
  on 30 Nov 2026 (not on Windows).

### TP-04 Licence state and version stamp

- **Requirement.** DNV-ST-0033 1.9.1.5 (the version under test is known); 1.8.2.5 (software
  modules with versions). No IMO, IEC or STCW paragraph.
- **Procedure.**
  1. Read the answer of `http://<server>:8080/api/licence`.
  2. Read the licensing line in `server-console.txt`.
  3. On a display and on the station, read the foot of the page and the header.
- **Observe.** The licence state, the header, the version in the foot of the page.
- **Acceptance criterion.** This build has no `server/licence-public.pem`, so licensing is off: the
  answer is `{"state":"off","text":""}`, the console says "Licensing: off (this build has no licence
  key).", and no red licence text is in the header. The foot shows `v0.6.0` with the build date and
  commit, and the words that it is a training simulator, not type approved and not for navigation.
  If the supplier ships a build with licensing on, the states of `docs/LICENSING.md` apply instead.
- **Justification.** Documented behaviour: `docs/LICENSING.md` (state table); `CHANGELOG.md` 0.4.0
  ("this build has none"); `src/ui/institute-boot.ts` (version in the foot).
- **Automated evidence.** `tests/b52-licence.test.mjs` (states off, none, invalid, expired,
  mismatch, over; header text). `tests/b50-institute.test.ts` ("reads the profile and the build stamp
  from the page"). `scripts/screen-test.mjs`: "foot: symbol legend, and "not type approved, not for
  navigation"". `tests/manuals.test.ts` ("the page says it is not type approved and not for
  navigation").

### TP-05 Instructor station: opening and login

- **Requirement.** DNV-ST-0033 2.2.1.1 (instructor and assessor facilities), 2.2.1.3 (operation
  manual). STCW A-I/12 1.6 and 2.6 (instructor control, monitoring and recording).
- **Procedure.**
  1. Open the "Radar Simulator - Instructor" shortcut.
  2. Type a wrong PIN, then the right PIN.
  3. RECORDS, "Keeping the records": type the station key from `C:\RadarSim\data\station-key.txt`
     and press "Use this server key".
  4. If accounts exist: "Log in to the server" with an instructor's name and password; then log out.
  5. Look at the six tabs.
- **Observe.** The PIN screen, the refusal, the tabs, the server link state.
- **Acceptance criterion.** A wrong PIN is refused. After the right PIN the station shows
  CLASSROOM, RECORDS, EXERCISES, BATCHES, SCENARIOS and OWN RADAR. The key is accepted and the
  station says it keeps the records on the server. A login with a wrong password is refused; after
  5 wrong passwords for one name the name waits 15 minutes (**placeholder — institute to set**:
  `ACCOUNT_RULES` in `server/server.mjs`).
- **Justification.** Documented behaviour: `docs/INSTRUCTOR-MANUAL.md` sections 1 and 8 ("Keeping
  the records", "Instructors' accounts").
- **Automated evidence.** `scripts/screen-test.mjs`: "instructor station: PIN first (a wrong one
  refused), then its own tabs". `tests/server.test.mjs`: "the first account is an administrator's,
  made with the station key; then each instructor logs in with a name and password", "too many
  wrong passwords lock the name for a while". `scripts/link-test.mjs`: "a wrong station key is
  refused", "with the key, the station's records and class are kept on the server".

### TP-06 Student displays: start-up, trainee login, link to the station

- **Requirement.** DNV-ST-0033 2.1.1.6 a); 2.2.1.2 e) (follow the exercise). STCW A-I/12 4.3 (at
  least two own-ship stations).
- **Procedure.**
  1. Start each display PC and open the "Radar Simulator" shortcut.
  2. On display 1 choose "Free practice without names". On display 2 choose a batch and names
     (with trainee accounts on: a name and PIN; see `docs/INSTRUCTOR-MANUAL.md` section 1a).
  3. At the station, CLASSROOM.
- **Observe.** The number of user actions from power-on to the radar screen. Whether each display
  appears in CLASSROOM with a small picture and its state.
- **Acceptance criterion.** The simulator opens full screen with no address bar or tabs (kiosk) and
  shows its login screen. Each display appears in CLASSROOM. A wrong trainee PIN is refused.
- **Justification.** Documented behaviour: `docs/INSTALL.md` "Each display";
  `docs/INSTRUCTOR-MANUAL.md` sections 1, 1a and 7.
- **Automated evidence.** `scripts/link-test.mjs`: "instructor sees all 4 student displays".
  `scripts/screen-test.mjs`: "instructor station sees the display in CLASSROOM", "student display:
  no instructor keys, no PIN", "accounts: a first login chooses a PIN (typed twice), ... a wrong PIN
  is refused and the right one accepted". `tests/b44-classroom.test.ts` ("trainee accounts").

### TP-07 Display lock-down

- **Requirement.** DNV-ST-0033 2.1.1.6 b) to f) (no other applications, hot keys disabled, closing
  disabled or under a password, window controls disabled, no easy access to configuration files).
- **Procedure.** Carry out `19-WINDOWS-TEST-SHEET.md` part F on one display, with and without a
  Windows assigned-access account. Bring the completed sheet to the witnessed test and repeat the
  key presses of part F on one display in front of the auditor.
- **Observe.** What each key press does.
- **Acceptance criterion.** With the kiosk shortcut alone, the documents already say Alt+F4 and
  Alt+Tab still work (`docs/INSTALL.md`, `docs/INSTRUCTOR-MANUAL.md` section 12): **2.1.1.6 c) and
  d) are not met by the shortcut alone.** With an assigned-access account, every key press of part
  F must leave the simulator on screen.
- **Justification.** DNV-ST-0033 2.1.1.6 itself. The simulator's documents name assigned access as
  the way to block these keys but give no set-up steps.
- **Automated evidence.** None. Kiosk mode has not been tried on a Windows PC.

### TP-08 Radar power: off, warm-up, standby, transmit

- **Requirement.** DNV-ST-0033 2.1.1.1 to 2.1.1.3 (functions, reaction time); Table 3-3 1.1.9.
  IEC 62388 6.11.1 and MSC.192(79) 5.8 (as recorded in `docs/IEC-CHECK.md` and
  `src/engine/power.ts`).
- **Procedure.**
  1. On display 1: MENU, SETTINGS, RADAR POWER OFF.
  2. Press the RADAR key (top left). Start a stopwatch.
  3. Watch the key until it reads STANDBY. Stop the watch.
  4. Press the RADAR key again. Time how long until the picture is painted.
  5. Repeat with exercise 22 ("Switching on and setting up the radar", ARPA EX list), which starts
     with the radar off.
- **Observe.** RADAR: OFF; WARM UP with a countdown; STANDBY with no picture; RADAR: ON with the
  picture.
- **Acceptance criterion.** Warm-up not more than 4 minutes from cold (IEC 62388 6.11.1); the
  simulator documents about one and a half minutes (90 s, `RADAR_WARM_UP_SEC`, a placeholder inside
  the 4 minutes). From standby to transmitting within 5 s (IEC 62388 6.11.1, MSC.192(79) 5.8).
  No picture in standby.
- **Justification.** IEC 62388 6.11.1 as recorded in `docs/IEC-CHECK.md` (second round) and
  `src/engine/power.ts`; `docs/USER-MANUAL.md` section 2.
- **Automated evidence.** `tests/setup-exercise.test.ts` ("from cold the radar warms up, then waits
  in standby; from standby it transmits at once"). `tests/book3-ch6.test.ts` ("warm-up within the
  standard's limit; from stand-by the radar transmits at once (inside 5 s)").
  `scripts/screen-test.mjs`: "setting-up exercise: off, warming up, standby, on".

### TP-09 Start-up state, default settings and user settings

- **Requirement.** DNV-ST-0033 1.9.1.3 (correct set points for alarms and controls). IEC 62388
  13.5.1 and Table 35 (as recorded in `docs/IEC-CHECK.md`).
- **Procedure.**
  1. Open a newly started display and note the settings in the panels.
  2. MENU, SETTINGS, DEFAULT SETTINGS; confirm.
  3. SETTINGS, User setting 1, Store. Change the range. Recall; confirm.
- **Observe.** Range, band, orientation, motion, stabilisation, rings, EBL, VRM, trails, vectors,
  CPA and TCPA limits after each step.
- **Acceptance criterion.** A new display: radar ON, X band, 6 NM, north-up, relative motion, gain
  50, sea and rain 0, ARPA on with no targets (`docs/INSTRUCTOR-MANUAL.md` section 1). After
  DEFAULT SETTINGS: X band, 6 NM, rings off, one EBL and one VRM (0.25 NM) on, true motion
  north-up, ground stabilised, trails and relative vectors 6 min, AIS on, CPA 2 NM, TCPA 12 min;
  gain, clutter and tuning unchanged (`docs/USER-MANUAL.md` section 8). A recalled user setting
  restores the stored range.
- **Justification.** IEC 62388 13.5.1 and Table 35 (`docs/IEC-CHECK.md`, first and second rounds).
- **Automated evidence.** `scripts/screen-test.mjs`: "default settings", "user setting stored and
  recalled".

## 3. Part B: the radar picture

### TP-10 Range scales, rings, band and pulse

- **Requirement.** DNV-ST-0033 Table 3-3 1.1.9 (10 cm and 3 cm radar). MSC.192(79) 5.1.2, 5.10,
  5.11. STCW A-I/12 4.1.
- **Procedure.**
  1. Load SCENARIO "Open sea traffic".
  2. Step RANGE − and + through every scale. Switch RINGS on and off.
  3. BAND X, then S. PULSE AUTO, SHORT, MED, LONG.
- **Observe.** The scale and ring interval in the PICTURE & RADAR CONTROL panel; the band shown;
  the pulse shown (SP, MP, LP with its length).
- **Acceptance criterion.** The scales include 0.25, 0.5, 0.75, 1.5, 3, 6, 12 and 24 NM
  (MSC.192(79) 5.10) and run to 96 NM. Six rings on scales above 1 NM and at least two below
  (`tests/book3-ch6.test.ts`). X and S band can be chosen and the band is shown.
- **Justification.** MSC.192(79) 5.10, 5.11, 5.1.2 as listed in `docs/COMPLIANCE-MATRIX.md`
  section 2.
- **Automated evidence.** `tests/ais.test.ts` ("has the eight IMO range scales with sensible
  rings"). `tests/book3-ch6.test.ts` ("six rings on the scales above 1 NM, at least two below it").
  `tests/band.test.ts` ("pulse settings (a maker's published figures) and minimum range").
  `scripts/screen-test.mjs`: "S band key", "X band key", "range + works", "range scales go to 96 NM",
  "rings off".

### TP-11 Gain, sea and rain clutter, tuning, brilliance, signal processing

- **Requirement.** DNV-ST-0033 2.1.1.1 to 2.1.1.3; Table 3-4 2.1.9. MSC.192(79) 5.3.2 and 5.7.
  IEC 62388 6.5.2.1 and 6.6.2.1 (processing in use indicated). STCW A-I/12 4.2.
- **Procedure.**
  1. "Open sea traffic" (sea state 3). GAIN to 0, then 100, then back to 50.
  2. SEA from 0 upwards while watching Buoy E (080°, 2.2 NM at the start) and the clutter near own
     ship.
  3. WEATHER: rain squall on. RAIN from 0 upwards.
  4. TUNE away from the best and back, watching the METER.
  5. BRILL down and up. Switch interference rejection on (RADAR tab).
- **Observe.** The effect of each control on echoes and noise.
- **Acceptance criterion.** Documented behaviour (`docs/USER-MANUAL.md` section 5): too little gain
  loses weak echoes, too much fills the picture with noise; sea clutter is strongest near own ship
  and to windward, and too much SEA removes small close targets; RAIN reduces rain clutter and too
  much weakens all echoes; detuning loses weak echoes first; the processing in use is lit (IR, ENH,
  SC/SC, MON). The amounts are not set by a standard. The automatic clutter settings are
  **placeholders** (`tests/band.test.ts`, "automatic anti-clutter (placeholder mapping)").
- **Justification.** MSC.192(79) 5.3.2, 5.7 (`docs/COMPLIANCE-MATRIX.md` section 2);
  IEC 62388 6.5.2.1, 6.6.2.1 (`docs/IEC-CHECK.md`); documented behaviour.
- **Automated evidence.** `tests/engine.test.ts` ("receiver controls": "gain zero hides a large ship
  at 6 NM", "a detuned receiver loses weak echoes", "excessive STC hides a small close buoy but not a
  large ship", "rain clutter appears in a rain zone and FTC reduces it", "gain far too high floods
  the picture with noise"). `tests/b48-picture.test.ts`. `tests/book3-ch3.test.ts` ("a target
  weaker than the clutter around it cannot be shown"). `scripts/screen-test.mjs`: "auto sea sets the
  control", "signal processing in use is shown".

### TP-12 Detection ranges and the performance monitor

- **Requirement.** DNV-ST-0033 2.1.1.3. MSC.192(79) 5.3.1 (Table 2) and 5.7.
- **Procedure.**
  1. Witness the run of `tests/band.test.ts` on the supplier's PC (`npx vitest run tests/band.test.ts`).
  2. On a display: RADAR tab, performance monitor on. From the station send the fault "Radar
     performance" at 50%, then clear it.
- **Observe.** The test output. The monitor plume against its "when new" arc, before and with the
  fault.
- **Acceptance criterion.** The detection ranges of MSC.192(79) Table 2 are reproduced on X band to
  0.1 NM, and on S band as stated in `docs/COMPLIANCE-MATRIX.md` (5.3.1). The plume shortens with the
  fault; 50% is a loss of 3 dB (detection ranges about 84% of normal) as documented in
  `docs/INSTRUCTOR-MANUAL.md` section 5.
- **Justification.** MSC.192(79) 5.3.1 and Table 2; documented behaviour.
- **Automated evidence.** `tests/band.test.ts` ("IMO MSC.192(79) table 2: detection ranges on X and
  S band"; "pulse length, second-trace echoes, ramark, interference, echo processing, performance").
- **Limit.** Detection range cannot be measured to 0.1 NM by eye on the screen, hence the witnessed
  test run.

### TP-13 EBL, VRM, cursor, parallel index lines, offset EBL

- **Requirement.** DNV-ST-0033 2.1.1.1. MSC.192(79) 5.12, 5.15, 5.16, 5.17, 5.18. IEC 62388
  9.6.2.1, 9.6.3.1, 9.9.2.1.
- **Procedure.**
  1. "Open sea traffic"; press PAUSE at once.
  2. Tick EBL 1 and VRM 1; put both on Buoy E; double-click to lock.
  3. Acquire Buoy E; Select it; compare with TARGET DATA and with the cursor readout.
  4. EBL BRG: TRUE, then REL.
  5. PI / MAP: put PI line 1 parallel to the heading (HDG); cut it short (Ahead, Astern); all PI
     lines off. Offset EBL origin, fixed to the ground and carried with own ship.
- **Observe.** The readouts and their T or R suffix; the cursor's latitude and longitude.
- **Acceptance criterion.** Two EBLs and two VRMs. EBL, VRM, cursor and ARPA agree on Buoy E's
  bearing and range, and are close to 080° and 2.2 NM less the distance own ship has run since the
  start (12 kn). The simulator's ranges and bearings are exact apart from injected errors
  (`docs/COMPLIANCE-MATRIX.md`, MSC.192(79) 5.2); range is measured to the near edge of the echo
  (`tests/book3-ch6.test.ts`). The repository does not hold the MSC.192(79) 5.2 accuracy figures;
  for reference, `docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md` records the textbook's figures (rings 1% of
  the scale or 30 m; bearings within 1°). Every bearing readout ends in T or R.
- **Justification.** MSC.192(79) 5.12 to 5.18 (`docs/COMPLIANCE-MATRIX.md`); IEC 62388 9.6.2.1,
  9.6.3.1, 9.9.2.1 (`docs/IEC-CHECK.md`).
- **Automated evidence.** `tests/book3-ch6.test.ts` ("range is measured to the near edge of the
  echo"). `scripts/screen-test.mjs`: "EBL follows cursor", "EBL locks", "cursor box shows the
  position of the cursor", "EBL readout true or relative, reference shown", "PI line parallel to the
  heading, then all PI lines off".

### TP-14 Orientation and motion modes

- **Requirement.** DNV-ST-0033 Table 3-3 1.1.9 (stabilised relative motion; sea- and ground-
  stabilised true motion). STCW A-I/12 4.1. MSC.192(79) 5.19 to 5.21. A.823(19) 3.4.5.
- **Procedure.**
  1. "Coastal waters". MODE: N UP, C UP, H UP; RM, TM.
  2. In TM, let own ship run towards the edge; press TM RST; change the range scale.
  3. In RM, off-centre own ship.
  4. Alter course 30° in C UP; press C-UP RST.
- **Observe.** The mode boxes; the heading line; where own ship is drawn; how fixed echoes move.
- **Acceptance criterion.** Each mode is shown in the panel. H UP is used only with RM (choosing H
  UP gives RM; TM in H UP gives C UP). In TM own ship moves across the screen and is reset to half
  the radius out on the reciprocal of her course, by the key, by itself at two thirds of the radius,
  and on a change of scale. Off-centring is allowed (to 66% of the radius, `docs/COMPLIANCE-MATRIX.md`
  5.21).
- **Justification.** MSC.192(79) 5.19 to 5.21; A.823(19) 3.4.5; IEC 62388 reset limit between 50%
  and 75% of the radius (`tests/book3-ch6.test.ts`); `docs/USER-MANUAL.md` section 3.
- **Automated evidence.** `tests/engine.test.ts` ("display frames": "north-up shows north at the
  top", "head-up with heading 090 ...", "course-up keeps its reference ...", "true motion resets the
  picture when own ship nears the edge"). `tests/book3-ch6.test.ts` ("6.2.6.3 true-motion reset").
  `tests/book3-ch1.test.ts` ("figures 1.17 to 1.19: one encounter on the three presentations").
  `scripts/screen-test.mjs`: "head-up only in relative motion: H UP gives RM, then TM gives C UP".

### TP-15 Stabilisation and speed input

- **Requirement.** DNV-ST-0033 Table 3-3 1.1.9. A.823(19) 3.4.6.5, 3.11.1, 3.11.3, 3.11.4.
  MSC.192(79) 5.22. STCW A-I/12 4.1.
- **Procedure.**
  1. ARPA exercise 7 ("Sea and ground stabilisation in a current"), or "Coastal waters" with a
     current set from the station (TP-30).
  2. TM, SEA: watch a buoy. Then GND.
  3. Acquire a buoy; select it; ARPA, stabilisation Ground (reference target).
  4. ARPA key, Speed log input: Log through the water; bottom track; EPFS; Manual (wrong speed).
- **Observe.** How the buoy moves in TM; the buoy's vector; the stabilisation label; "R" beside the
  reference target; true speeds against CPA.
- **Acceptance criterion.** Sea stabilised in a current: fixed objects slide with the current and a
  buoy shows a vector the reverse of the current. Ground stabilised on a buoy reference: the buoy has
  no vector and ships show course and speed over the ground. The label names the input in every
  mode (for example "GND STAB (REF TGT 3)"). A wrong manual speed gives wrong true speeds but the
  same CPA. Losing the reference gives POOR GROUND REFERENCE.
- **Justification.** A.823(19) 3.11 and 3.4.6.5 (`docs/COMPLIANCE-MATRIX.md` section 1); documented
  behaviour, `docs/USER-MANUAL.md` sections 6 and 7a.
- **Automated evidence.** `tests/arpa.test.ts` ("ARPA stabilisation and sensor errors": "ground
  stabilisation needs a designated reference ...", "losing the reference raises POOR GROUND
  REFERENCE ...", "manual speed input (STCW B-I/12 para 32.4) ...", "EPFS (GNSS) speed input ...",
  "the stabilisation label names the input in every mode"). `tests/truemotion.test.ts`.
  `tests/engine.test.ts` ("sea stabilised true motion: fixed objects slide with the current").
  `tests/train.test.ts` ("exercise 7: sea and ground data, set and drift from the light float").

## 4. Part C: the ARPA

### TP-16 ARPA self-test with test targets

- **Requirement.** DNV-ST-0033 2.1.1.1, 1.9.1.3. A.823(19) 3.10 (test programme against a known
  solution).
- **Procedure.**
  1. ARPA tab, ARPA key, "ARPA operation": with the ARPA ON press "Self-test".
  2. Put the ARPA in standby and press "Self-test" again; switch it on.
  3. From the station send "Gyro compass FAILED" to this display; press "Self-test"; clear faults.
- **Observe.** The result list under the key and the words on the picture (shown for 30 s,
  `testDurationSec` in `src/arpa/config.ts`); the two test targets T1 and T2 drawn with vectors.
- **Acceptance criterion.** Good inputs: seven lines PASS; T1 "CPA 0.00 NM, TCPA 30.0 min",
  T2 "CPA 3.00 NM, TCPA 30.0 min"; "ARPA TEST: PASSED". In standby the test is refused with a
  message. With the gyro failed: "Gyro heading input: NO GYRO SIGNAL" FAIL and "ARPA TEST: FAILED".
- **Justification.** A.823(19) 3.10 (`docs/COMPLIANCE-MATRIX.md`). The expected values are worked
  by hand: T1 is 5 NM ahead closing at 10 kn on a steady bearing (CPA 0, TCPA 30 min); T2 starts
  4 NM east and 3 NM north and moves west at 8 kn (passes 3 NM off after 4/8 h = 30 min)
  (`src/arpa/tracker.ts`, `runSelfTest`; the check tolerance there is 0.01 NM and 0.05 min).
- **Automated evidence.** `tests/arpa.test.ts` ("self-test passes with good inputs and fails on a
  gyro failure", "self-test is refused in standby and its display expires").
- **Limit.** The self-test checks the simulator's own tracking arithmetic and its simulated inputs.
  It is not a hardware diagnostic.

### TP-17 Manual acquisition, tracking and target data

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.10 (manual acquisition; data display). STCW A-I/12
  5.1 to 5.5. A.823(19) 3.2.1, 3.3.2, 3.4.11, 3.6.1 to 3.6.3. MSC.192(79) 5.25.
- **Procedure.**
  1. "Open sea traffic"; DEFAULT SETTINGS; RUN at 1x.
  2. Acquire Cargo ship A (about 045°, 6 NM at the start) and note the exercise time.
  3. Watch the symbol and vector for 3 minutes. Select the target.
  4. Click empty water with Acquire.
  5. Cancel one target; Cancel all.
- **Observe.** Broken circle, then a preliminary vector ("?" after values) at about 1 minute, then
  a steady vector at about 3 minutes. TARGET DATA: BRG, RNG, course and speed (CTW/STW or COG/SOG),
  CPA, TCPA, BCR, BCT.
- **Acceptance criterion.** Motion trend within 1 minute and prediction within 3 minutes
  (A.823(19) 3.4.11). Course and speed labelled by the stabilisation (A.823(19) 3.6.3). After
  3 minutes the CPA is close to the hand-worked value of the phase 1 worked example: 0.54 NM, TCPA
  22.95 min from the start (own ship 000° at 12 kn; Cargo ship A from 045°, 6 NM, steering 270° at
  10 kn; `docs/PHASE1-INSTRUCTOR-CHECK.md`). The tolerance on this scenario is **placeholder —
  institute to set**: the standard's accuracy limits apply to its own scenarios, tested in
  TP-17a below. Acquiring empty water is cancelled with a message.
- **Justification.** A.823(19) as listed; the worked example checked by hand and in
  `tests/ais.test.ts`.
- **Automated evidence.** `tests/arpa.test.ts` ("ARPA tracking": "settles on the worked-example CPA
  and TCPA (noise-free)", "shows no vector at first, then PRELIMINARY, then steady", "manual
  acquisition on empty water is cancelled with a message"). `tests/book.test.ts` ("bow crossing
  range and time"). `scripts/screen-test.mjs`: "acquire shows target data", "target data has bearing
  and range with units, and is marked as a tracked target".

### TP-17a ARPA accuracy (witnessed test run)

- **Requirement.** DNV-ST-0033 2.1.1.3 (accuracy). A.823(19) 3.8.2, 3.8.3 and appendix 3.
  IEC 62388 11.3.14 (TT scenarios 1 to 5) and Annex E.
- **Procedure.** On the supplier's PC, witness:
  `npx vitest run tests/imo-arpa.test.ts tests/iec.test.ts tests/iec-tt.test.ts tests/b54-fast-target.test.ts`.
- **Observe.** The 95% values printed or asserted against the limits.
- **Acceptance criterion.** The limits of A.823(19) 3.8 and IEC 62388 Table 14 as entered in those
  tests. **Known deviation:** A.823(19) 3.8.2 scenario 2, relative speed after 1 minute, about
  0.75 kn against 0.6 kn; the test holds it at 0.9 kn (`docs/COMPLIANCE-MATRIX.md`, `PLAN.md` 9e).
  This must be put to DNV. Acquisition and tracking at 100 kn relative speed (A.823(19) 3.2.1): a
  steady vector; A.823(19) gives no accuracy figure at 100 kn.
- **Justification.** The standards' own scenarios and limits, read and recorded in
  `docs/IEC-CHECK.md` and `docs/COMPLIANCE-MATRIX.md`.
- **Automated evidence.** The four files above.

### TP-18 Automatic acquisition, guard zones and exclusion areas

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.10 (automatic acquisition; exclusion areas). STCW
  A-I/12 5. A.823(19) 3.2.1, 3.5.1.
- **Procedure.**
  1. ARPA exercise 4 ("Automatic acquisition, guard zones and exclusion areas"), or "Coastal
     waters".
  2. GUARD: Guard 1 on (inner, outer NM; From, To relative to the bow). Tick "Automatic acquisition
     in guard zones".
  3. Exclude 1 over the coast or a buoy.
  4. Acknowledge the new-target warning.
- **Observe.** The zones drawn on the picture; targets acquired as they enter; the NEW TARGET
  warning with the flashing box; nothing acquired in the exclusion area; land not acquired.
- **Acceptance criterion.** A target entering a guard zone is acquired and raises a warning, marked
  on the echo (A.823(19) 3.5.1). Nothing is acquired automatically in an exclusion area, which is
  drawn (A.823(19) 3.2.1). With automatic acquisition off the zone only warns. Echoes 800 m or more
  across or deep are left out as land: **placeholder** (`docs/INSTRUCTOR-MANUAL.md` section 13).
- **Justification.** A.823(19) 3.2.1, 3.5.1 (`docs/COMPLIANCE-MATRIX.md`).
- **Automated evidence.** `tests/arpa.test.ts` ("acquires a target entering the guard zone and
  raises a new-target alarm", "an exclusion area stops automatic acquisition", "with automatic
  acquisition off, the guard zone only raises an alarm", "a guard zone warning records where the
  echo was"). `tests/land-acquisition.test.ts`. `tests/train.test.ts` ("exercise 4: guard zone,
  automatic acquisition and exclusion area in coastal waters"). `tests/b54-fast-target.test.ts` ("is
  acquired automatically when it crosses a guard zone").

### TP-19 Vectors and vector time

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.10 (vector time scale and data). A.823(19) 3.4.6,
  3.4.7, 3.4.8.
- **Procedure.** With three targets tracked: VECTOR REL, then TRUE; change the vector time; switch
  "ARPA data on the picture" off and on; set ARPA brilliance to 0 and back; tick "Vectors of
  dangerous targets only" (PAST POS), then untick.
- **Observe.** Vector mode and time shown in the VRM / ARPA panel; own ship's vector arrowheads (one:
  through the water; two: over the ground).
- **Acceptance criterion.** True and relative vectors, mode, stabilisation and time shown; time
  adjustable (A.823(19) 3.4.6). ARPA data can be removed (A.823(19) 3.4.7 asks within 3 s) and
  dimmed to nothing (3.4.8). Default vector time 6 min (Table 35, TP-09).
- **Justification.** A.823(19) 3.4.6 to 3.4.8 (`docs/COMPLIANCE-MATRIX.md`); `docs/USER-MANUAL.md`
  section 6.
- **Automated evidence.** `tests/book3-ch6.test.ts` ("6.9.4 vector time": "a default between 6 and
  12 minutes"). `tests/book3-ch1.test.ts`. `scripts/screen-test.mjs`: "vector keys in the ARPA
  panel", "safe limit vector suppression can be switched on".

### TP-20 Past positions

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.10 (past track). STCW A-I/12 5. A.823(19) 3.3.5.
- **Procedure.** PAST POS: Past positions Relative, then True; set the number and interval.
  ARPA exercise 3 ("Past positions and a target's manoeuvre") shows a turning target.
- **Observe.** The dots behind each target; the interval shown on the screen.
- **Acceptance criterion.** At least four equally spaced past positions, with the time scale shown
  (A.823(19) 3.3.5); the simulator offers 1 to 10. Relative past positions lie on the relative
  track, true ones on the target's track in the water (or over the ground when ground stabilised).
- **Justification.** A.823(19) 3.3.5 (`docs/COMPLIANCE-MATRIX.md`).
- **Automated evidence.** `tests/arpa.test.ts` ("relative past positions are where the target was
  relative to own ship, one minute apart", "true past positions are the target's track in the
  water, seen from own ship now", "past positions stop when there is not enough history ...").
  `tests/ais-iec.test.ts` ("IEC 62288 5.5.7.1: past positions of activated AIS targets").

### TP-21 Trial manoeuvre

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.10 (trial manoeuvres). STCW A-I/12 5. A.823(19)
  3.7.1, 3.7.3. MSC.192(79) 5.31. IEC 62388 11.9.2.1.
- **Procedure.**
  1. ARPA exercise 6 ("Trial manoeuvre"), or "Open sea traffic" with A, B and C tracked.
  2. TRIAL: Trial manoeuvre on; trial course 060°, delay 0. Then delay 2 min.
  3. Switch the trial off.
- **Observe.** The large T; trial vectors; the table Trial CPA / Trial TCPA / Now CPA; TIME TO
  MANOEUVRE and TIME FOR ACTION; the trial warning for a target the trial does not clear; tracking
  continues.
- **Acceptance criterion.** Trial with and without delay, indicated, tracking not interrupted,
  can be cancelled at any time (A.823(19) 3.7.1, 3.7.3). Own ship's turn and speed change are
  included (MSC.192(79) 5.31). Activated AIS targets are included (IEC 62388 11.9.2.1). Nothing in
  the simulation changes.
- **Justification.** As listed (`docs/COMPLIANCE-MATRIX.md`, `docs/IEC-CHECK.md`).
- **Automated evidence.** `tests/arpa.test.ts` ("matches a brute-force search of the encounter",
  "raises TIME FOR ACTION once when the delay elapses ..."). `tests/core.test.ts` ("trial
  manoeuvre"). `tests/book3-ch4.test.ts` ("4.4.3 the trial manoeuvre includes own ship's dynamic
  characteristics"). `tests/ais-iec.test.ts` ("IEC 62388 11.9.2.1: the trial manoeuvre includes
  activated AIS targets"). `tests/train.test.ts` ("exercise 6: 40 degrees is not enough (Ship R),
  60 degrees clears everything").

### TP-22 PPC and PAD

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.10 (graphic data display). A.823(19) appendix 1
  (optional facilities).
- **Procedure.** VRM / ARPA panel, DANGER: PPC, then PAD, then Off, with Cargo ship A tracked.
- **Observe.** The point or area drawn on Cargo ship A's track.
- **Acceptance criterion.** A PPC on the target's track where a collision would happen if own ship
  steered for it at her present speed; a PAD around it. Documented as a simplified hexagon
  (`tests/pad.test.ts`). No figure from a standard applies; A.823(19) appendix 1 lists these as
  optional.
- **Justification.** Documented behaviour; hand-worked cases in `tests/pad.test.ts` (head-on at
  equal speed: half way; crossing: a 3-4-5 triangle).
- **Automated evidence.** `tests/pad.test.ts`. `tests/book3-ch4.test.ts` ("4.11 the predicted point
  of collision"). `tests/book3-ch7.test.ts` ("Example 7.7: predicted points of collision").
  `scripts/screen-test.mjs`: "PAD graphics".
- **Note.** `docs/COMPLIANCE-MATRIX.md` still says "No" for appendix 1 although PPC and PAD are now
  built. That line needs correcting.

### TP-23 Alerts: CPA/TCPA alarm, lost target, acknowledgement, history

- **Requirement.** DNV-ST-0033 2.1.1.5 d) (sounds), 1.9.1.3 (alarm set points). A.823(19) 3.5.2
  to 3.5.4. MSC.302(87). IEC 62288 Table 2. IEC 62388 11.3.5.
- **Procedure.**
  1. "Open sea traffic", Cargo ship A tracked, limits CPA 2 NM, TCPA 12 min. Note: no alarm at the
     start (her TCPA is about 23 min).
  2. CPA/ALARM: set TCPA 30 min. Time the sound with a stopwatch. Do not acknowledge for 30 s.
  3. Press ALARM ACK. Then "Silence sound 30 s" on a later alert.
  4. From the station, "Targets on a display": remove a tracked target from this display.
  5. ARPA menu, Alarms, "Alert history".
  6. CPA/ALARM: switch the lost target warning off; repeat step 4 with another target.
- **Observe.** Colour, flashing, sound pattern and repetition; the order of acknowledgement; the
  LOST symbol at the last position; the history lines.
- **Acceptance criterion.** The alarm comes on only when both limits are broken (A.823(19) 3.5.2).
  Alarm: red, flashing until acknowledged, three short signals repeated (IEC 62288 Table 2: every 7
  to 10 s; the simulator documents 8 s). Warning (lost target): orange, flashing, two short signals,
  repeated every 5 minutes while unacknowledged. Caution: yellow, silent. Alerts are acknowledged
  one at a time, alarms first. The lost target is shown at its last position (A.823(19) 3.5.3).
  The sound can be silenced (3.5.4). With the lost warning off, "LOST TGT WARNING OFF" is shown
  (IEC 62288 5.6.4.1). The history lists raised, acknowledged and cleared, newest first.
- **Justification.** As listed; `docs/IEC-CHECK.md`; `docs/USER-MANUAL.md` section 6. The full
  list of alerts is in `03-ALARMS-AND-MESSAGES.md`.
- **Automated evidence.** `tests/alerts.test.ts` ("alert priorities and sound (MSC.302(87))").
  `tests/iec.test.ts` ("IEC 62288 Table 2 and IEC 62388 11.3.5: alert priorities and their audible
  signals", "an alarm gives three short signals, repeated every 8 seconds", "with the lost target
  warning off ..."). `tests/arpa.test.ts` ("CPA/TCPA alarm comes on only when both limits are
  broken", "fading echoes: the track coasts and is flagged, then a LOST alarm after the miss
  limit"). `tests/b50-institute.test.ts` ("alert history"). `scripts/screen-test.mjs`: "alert keys:
  acknowledge next and silence", "lost target warning can be switched off".
- **Placeholder.** A target is declared lost after 8 missed scans in a row (**placeholder — institute
  to set**, `docs/COMPLIANCE-MATRIX.md` 3.3.3). The loudness of the alarm sound (DNV 2.1.1.5 d)) has
  no figure in the repository: to be judged by the auditor on the installed loudspeakers.

### TP-24 Tracking capacity

- **Requirement.** DNV-ST-0033 2.1.1.1. A.823(19) 3.3.1. MSC.192(79) 5.25 and Table 1. IEC 62388
  11.3.5.
- **Procedure.** Load "Traffic: 100 ships on programmed tracks". Tick "Automatic acquisition in
  guard zones" with a full-ring guard zone, or acquire by hand, until 41 targets are tried.
- **Observe.** The count; the caution and the warning.
- **Acceptance criterion.** 40 tracked targets (MSC.192(79) Table 1, ships of 10,000 gt and more);
  a caution at 38 (nominal 95%, IEC 62388 11.3.5); a capacity warning for the 41st.
- **Justification.** As listed (`docs/COMPLIANCE-MATRIX.md`, `docs/IEC-CHECK.md`).
- **Automated evidence.** `tests/train.test.ts` ("the ARPA tracks 40 targets at once ... and reports
  memory full for the 41st"). `tests/iec.test.ts` ("the capacity caution comes at a nominal 95%",
  "a caution is raised when the tracker is nearly full, and goes when a target is dropped").

### TP-25 AIS targets

- **Requirement.** DNV-ST-0033 Table 3-3 1.1.20. MSC.192(79) 5.26 to 5.30, 9.5. IEC 62388 11.5,
  11.6, Table 27. IEC 62288 5.5.
- **Procedure.**
  1. "Open sea traffic". AIS ON; AIS LIST: activate a sleeping target; select it; MORE.
  2. AIS LIST: filter sleeping targets; "Own ship AIS data".
  3. On the station's OWN RADAR, INSTR, "Inject events": switch one ship's AIS off; time until LOST.
  4. AIS key off; on.
  5. Start a manual plotting exercise (12 to 21) and try the AIS key.
- **Observe.** Sleeping and activated symbols; data (MMSI, status, position, heading, MISSING
  fields); association with the radar track; the lost AIS target; the filter indication.
- **Acceptance criterion.** Sleeping, activated, selected and lost targets drawn with the symbols
  of IEC 62288 Annex A. A ship at 10 kn whose AIS stops is LOST after 60 s (IEC 62388 Table 27).
  Activated capacity 40, 240 in all (Table 26 / MSC.192(79) Table 1). The filter is shown ("AIS
  FILTER"). In a manual plotting exercise the AIS key is locked off until Finish (documented).
- **Justification.** As listed (`docs/IEC-CHECK.md`, `docs/COMPLIANCE-MATRIX.md` 5.26 to 5.30).
- **Automated evidence.** `tests/ais.test.ts` ("when a ship's AIS stops, an activated target at
  10 kn is reported LOST after 60 s", "an AIS target is associated with the radar track of the same
  ship"). `tests/ais-iec.test.ts` (Table 27, Table 26, 5.5.7). `tests/ais-display.test.ts`.
  `tests/book3-ch5.test.ts`. `scripts/screen-test.mjs`: "AIS sleeping target filter", "own ship AIS
  data on request", "AIS further data on request (MORE)", "manual plotting exercise: AIS display
  locked off".
- **Note.** Table 3-3 1.1.20 is marked for classes A and B only; it is listed because the owner
  put it in scope.

## 5. Part D: own ship, instruments, faults, environment, traffic

### TP-26 Own ship: autopilot, hand steering, engine, manoeuvres

- **Requirement.** DNV-ST-0033 Table 3-3 1.1.8 (autopilot); Table 3-4 2.1.1 (6 degrees of freedom),
  2.1.2 (open water with wind, waves, tidal stream, current), 2.1.4 (own-ship types). STCW A-I/12
  4.3 (own ships can change course and speed).
- **Procedure.**
  1. SHIP CONTROL. AUTOPILOT: SET COURSE +10. Telegraph: from SEA FULL to STOP, then FULL AST.
  2. HAND STEERING: rudder 20° starboard; back to 0.
  3. SHIP: choose each ship type and note the "?" help on which are fitted to published figures.
  4. WEATHER: sea state 6, wind on the bow, then on the beam.
- **Observe.** Heading, ROT and rudder; speed change; ROLL and PITCH; SOG and COG against STW and
  HDG.
- **Acceptance criterion.** Documented behaviour (`docs/USER-MANUAL.md` section 7): the autopilot
  steers to the set course; the rudder takes time to move; the ship turns at a limited rate and
  gains and loses speed slowly; in a sea she rolls, pitches and yaws, slows most in a head sea and is
  pushed sideways in a beam sea. The size of every response is a **placeholder** (`src/core/waves.ts`,
  `src/core/seaway.ts`), except the three types fitted to published turning figures
  (`tests/shipmodel.test.ts`).
- **Justification.** Documented behaviour; IMO MSC.137(76) manoeuvrability criteria used in
  `tests/shipmodel.test.ts`.
- **Automated evidence.** `tests/shipmodel.test.ts` ("own-ship model against the IMO manoeuvrability
  criteria (resolution MSC.137(76))", "own-ship types fitted to published figures").
  `tests/seaway.test.ts`. `tests/b49-engine-tide.test.ts` ("waves in the world").
  `tests/engine.test.ts` ("turns at a limited rate toward the ordered course", "changes speed at a
  limited rate"). `scripts/screen-test.mjs`: "course order turns the ship", "hand steering:
  autopilot course does not move and shows OFF", "ship control window: SET COURSE +10 and the
  telegraph work".
- **Gap.** Table 3-4 2.1.1: the model is three degrees of freedom (surge, sway, yaw) with roll,
  pitch, heave and wave yaw added as simple wave motions, not a coupled six-degree model
  (`src/core/shipmodel.ts`; `docs/STANDARD-GAP-ANALYSIS.md`). Appendix A ship data (manoeuvring
  booklet, pilot card) is not available.

### TP-27 Own-ship instruments: position, log, echo sounder, wind, sound signals

- **Requirement.** DNV-ST-0033 Table 3-3 1.1.14 (GPS, echo sounder, speed log), 1.1.15 (relative
  wind), 1.1.16 (sound panel to the rules of the road).
- **Procedure.**
  1. Read OWN SHIP DATA: HDG (GYRO), STW (LOG), COG, SOG (EPFS), LAT, LON, RUD, ROT, STEER, WIND.
  2. Load "Approaches to Mumbai (real coastline)": read the depth.
  3. VHF/SIGNAL, "Sound signals": sound a manoeuvring signal, five short blasts (5 SHORT), and the
     automatic fog signal.
- **Observe.** Each value with its sensor tag; the depth line; the sound and the message.
- **Acceptance criterion.** Documented behaviour (`docs/USER-MANUAL.md` sections 2 and 7): every
  value shown with its source; relative wind (R045 is 45° on the starboard bow); depth shown in the
  four real areas only; whistle signals of the collision regulations.
- **Justification.** Documented behaviour; COLREG Rules 32, 34, 35 and Annex III for the signals
  (`tests/signals.test.ts`).
- **Automated evidence.** `tests/signals.test.ts` ("whistle signals (COLREG rules 32, 34, 35 and
  Annex III)"). `tests/b48-depth.test.ts` ("the echo sounder reads the water and the water under the
  keel"). `scripts/screen-test.mjs`: "own ship data: heading, speeds, sensors and position", "own
  ship data: steering, wind and time", "sound signal key", "real area: the echo sounder reads the
  depth".
- **Gaps.** 1.1.14: no echo sounder outside the four real areas; no separate fore-and-aft and
  athwartships ground speed readout was found for ships over 50,000 GRT (a VLCC type is offered).
  The depths are from a relief model, not a chart.

### TP-28 Sensor failure and error injection

- **Requirement.** DNV-ST-0033 2.2.1.2 g) (failures in all equipment used). A.823(19) 3.9.2,
  appendix 3. MSC.192(79) 5.34, 9.5. IEC 62388 16.2.2.1. STCW A-I/12 1.4.
- **Procedure.** From the station, CLASSROOM, "Faults to send", to display 1, one at a time, then
  "Clear faults":
  1. Gyro error +3°. 2. Log error +2 kn. 3. Gyro compass FAILED. 4. Speed log FAILED.
  5. EPFS (GNSS) FAILED. 6. Radar VIDEO signal LOST. 7. Picture FROZEN.
  8. Heading marker error; VRM error; radar performance 10%.
- **Observe.** What the trainee's display shows for each; that nothing tells the trainee of the
  gyro or log error; the warnings named.
- **Acceptance criterion.** Documented in `docs/INSTRUCTOR-MANUAL.md` section 5:
  gyro +3°: true course 3° high, CPA unchanged; log high: sea-stabilised true vectors wrong, CPA
  unchanged; gyro failed: malfunction warning, tracks lost, picture to unstabilised H UP relative
  motion with "HDG FAIL: UNSTAB, REL BRG ONLY" (IEC 62388 16.2.2.1: within a minute); log failed:
  SPEED LOG INPUT ABSENT (A.823(19) 3.9.2); EPFS failed: NO FIX, COG and SOG blank, EPFS INPUT
  ABSENT; video lost: RADAR SIGNAL LOST: VIDEO, NO RADAR PICTURE, tracks lost after six aerial turns,
  AIS kept with CPA and TCPA (MSC.192(79) 9.5); frozen: PICTURE FREEZE warning (MSC.192(79)
  5.34.1). Clear faults restores normal working.
- **Justification.** As listed (`docs/COMPLIANCE-MATRIX.md`, `docs/IEC-CHECK.md`).
- **Automated evidence.** `tests/arpa.test.ts` ("gyro error +3: sea-stabilised true course reads 3
  degrees high, CPA unchanged", "log reading 2 kn high ...", "gyro failure: equipment malfunction
  alarm stays, tracks are lost ...", "a failed speed log is indicated ...", "ramps the injected
  errors at the set rates"). `tests/signal-failure.test.ts`. `tests/train.test.ts` ("exercise 8").
  `scripts/screen-test.mjs`: "heading failure: unstabilised head-up, relative bearings", "faults
  cleared from the instructor station", "radar signals lost: no echoes, the warning names them, AIS
  targets stay", "picture freeze: ...", "exercise 23: GNSS failed, NO FIX".
- **Limit.** The four radar signal faults have the same effect (documented,
  `docs/INSTRUCTOR-MANUAL.md` section 13).

### TP-29 Weather, propagation, shadow sectors and false echoes

- **Requirement.** DNV-ST-0033 Table 3-4 2.1.9 (weather, tidal streams, current, shadow sectors,
  spurious and false echoes, propagation; coastlines, buoys, SARTs). STCW A-I/12 4.2.
  MSC.192(79) 5.3.4.
- **Procedure.** Load in turn and observe:
  1. "False echoes: power line, bridge and quay".
  2. "Second-trace echo (abnormal propagation)" with WEATHER, abnormal propagation on.
  3. "Search and rescue (SART and racon)" on X band, then S band.
  4. "Island" or a real area: land, radar shadow behind headlands.
  5. WEATHER: refraction sub, then super; interference on, then interference rejection on.
  6. SCENARIO, Study aids: "Show blind sector astern".
- **Observe.** The false echoes and how they move when own ship alters; the SART's 12 dots; the
  racon's Morse; shadow.
- **Acceptance criterion.** Documented behaviour (`docs/USER-MANUAL.md` section 7a;
  `docs/INSTRUCTOR-MANUAL.md` section 3): a power line paints one echo square to the cable; a quay
  mirrors a ship; a strong close ship is painted again in the shadow sector; a SART paints 12 dots
  0.64 NM apart, on X band only; sub-refraction about 80% and super-refraction about 140% of the
  usual detection ranges (**placeholder** figures, `docs/INSTRUCTOR-MANUAL.md` section 3).
- **Justification.** STCW A-I/12 4.2; MSC.192(79) 5.3.4; documented behaviour.
- **Automated evidence.** `tests/falseecho.test.ts` ("the false echoes scenario: ... shows the cable
  echo dead ahead at 3 NM"). `tests/ais.test.ts` ("a SART paints 12 dots 0.64 NM apart outward from
  its position, on X band only", "a racon answers for part of the time only"). `tests/engine.test.ts`
  ("radar horizon and ducting", "shadow sector blanks a target astern", "a near headland blocks the
  echo from the land behind it"). `tests/terrain.test.ts`. `tests/band.test.ts`.
  `scripts/screen-test.mjs`: "false echoes scenario loads", "refraction can be set to
  sub-refraction".

### TP-30 Environment changed from the station during an exercise

- **Requirement.** DNV-ST-0033 2.2.1.2 b) (change the environment during an exercise); Table 3-4
  2.1.2; Table 3-5 3.1.20 (current changing in time, tides), 3.1.21 (depth with tide). STCW A-I/12
  1.4, 4.2.
- **Procedure.** With exercises running on both displays, from the station CLASSROOM:
  1. "Set this weather": sea state 5, rain squall, wind, current 2 kn; "Send the weather to" all
     displays.
  2. Visibility 0.5 NM to display 1.
  3. "Tide" on (a real area scenario on display 2); open WEATHER, "Tidal stream table" there.
  4. "How the other ships behave": "Keep the collision regulations" on display 1.
- **Observe.** Changes act at once on the displays; the BRIDGE and LOOKOUT messages; VIS in OWN SHIP
  DATA; the depth with the tide added; the tidal stream table with the hour marked.
- **Acceptance criterion.** Documented behaviour (`docs/INSTRUCTOR-MANUAL.md` section 3). Every act
  is written in the display's record.
- **Justification.** DNV-ST-0033 2.2.1.2 b); documented behaviour.
- **Automated evidence.** `scripts/screen-test.mjs`: "station sends sea state, wind and current",
  "visibility set from the station: shown, reported by the bridge, ...". `tests/b49-engine-tide.test.ts`
  ("tidal streams and tide in the world", "depth of water = charted depth + height of tide").
  `tests/b49-waves-tide.test.ts`. `tests/stcw.test.ts` ("tidal stream (STCW A-I/12 4.2: model tidal
  streams and current)"). `tests/b48-traffic.test.ts`. `tests/b44-classroom.test.ts` ("visibility").
- **Gaps.** 3.1.20 and 3.1.21 ask for currents, tides and depths "according to the charts used".
  The real areas' tidal tables and heights are invented for training; the depths come from ETOPO
  2022 (cells about 450 m), not a chart (`docs/INSTRUCTOR-MANUAL.md` section 3;
  `18-EXERCISE-AREAS-CASE.md`). A scenario file can carry the academy's own diamonds (`env.tide`).
  The test witnesses the function only.

### TP-31 100 target ships with programmed tracks

- **Requirement.** DNV-ST-0033 Table 3-5 3.1.4 (at least 100 target ships; the instructor programmes
  routes for each), 3.1.1 (target types with a model for current, wind or wave). STCW A-I/12 4.3.
- **Procedure.**
  1. Display 1: SCENARIO "Traffic: 100 ships on programmed tracks". Run at 1x for 5 minutes.
  2. Station, CLASSROOM, "Targets on a display": choose display 1 and one target; type a track of
     20 points as bearing / range (for example `045/6, 090/8, ...`); "Set this track". Then "Take
     off this track".
  3. Station, OWN RADAR, MENU, INSTR: "Programme a track", click points, "Set track"; tick "Show
     target tracks on this display".
  4. Try a 21st point.
- **Observe.** All 100 targets move; the picture keeps up; the target follows its points; a
  catalogue ship turns on her turning circle.
- **Acceptance criterion.** 100 targets at once, all under way. A track of up to 20 points for any
  target (buoys and beacons excepted); more than 20 is refused. The picture keeps moving at 10
  frames a second or more (the screen test's own threshold, not a standard's). Targets on tracks
  allow for current and leeway. **DNV's reading of "20 voyage routes for each target" is not
  confirmed**: the simulator gives each target one route of up to 20 waypoints
  (`docs/STANDARD-GAP-ANALYSIS.md`).
- **Justification.** DNV-ST-0033 3.1.4; documented behaviour (`docs/INSTRUCTOR-MANUAL.md` section 4).
- **Automated evidence.** `tests/routes.test.ts` ("100 target ships, each on its own 20-waypoint
  route, run together", "the 100-ship scenario", "a ship on a track allows for the current and
  stays on the line", "fixed objects take no route; long routes are cut to the limit").
  `tests/b44-classroom.test.ts` ("a track typed for a target on a trainee's display").
  `tests/targets.test.ts`. `scripts/screen-test.mjs`: "100-ship scenario: 100 targets", "100-ship
  scenario: picture keeps moving (10 frames a second or more)", "track: three clicks give three
  waypoints", "the station gives a target on a display a programmed track, and takes it off".
  Note: the first `tests/routes.test.ts` case also asserts a wall-clock time (an hour of 100 ships
  in under 5 s). In a full `npm test` run on a loaded machine on 30 Nov 2026 it took 6.2 s and
  failed; run alone it passed. Run it alone when it is witnessed.
- **Gap.** 3.1.1: plain targets of older scenarios do not react to wind or waves
  (`docs/STANDARD-GAP-ANALYSIS.md`).

### TP-32 Instructor control of a running exercise

- **Requirement.** DNV-ST-0033 2.2.1.2 a) (start, halt, reset in time and place, restart), 2.2.1.6
  (start again from a set time). STCW A-I/12 1.6, 2.6.
- **Procedure.** From the station, CLASSROOM:
  1. Start ARPA exercise 5 on display 1 ("Start exercise") and on all displays.
  2. Pause all; Run all.
  3. After 5 minutes: "Back 2 min" on display 1. Then "Reset".
  4. "Add this target now" (a new vessel at a bearing and range); "Alter this target now"; "Remove
     this target"; random traffic with a seed.
  5. Speed box on a display: 1x, 2x, 5x, 10x.
- **Observe.** The display's state on its card; the message to the trainees; ships back where they
  were; the ARPA empty after going back.
- **Acceptance criterion.** Documented behaviour (`docs/INSTRUCTOR-MANUAL.md` sections 2 and 4):
  back in time restores ships, weather and faults of that moment and empties the ARPA; one state a
  minute is kept for 40 minutes; not in an ROC exercise. Every act is written to the record.
- **Justification.** DNV-ST-0033 2.2.1.2 a), 2.2.1.6.
- **Automated evidence.** `tests/stcw.test.ts` ("taking the exercise back in time (Model Course 6.10,
  abort point)"). `tests/b41-train.test.ts` ("the instructor's targets"). `scripts/screen-test.mjs`:
  "instructor station starts an exercise on the display", "the station takes a display's exercise
  back in time, and the trainees are told", "the station resets a display's exercise to its
  beginning", "station alters a target on the display", "station adds a target on the display",
  "station removes a target on the display", "station sends random traffic". `scripts/link-test.mjs`:
  "pause all reaches every student display", "run all reaches every student display", "an exercise
  started from the station runs on every display".
- **Also test (since 0.7.0).** 2.2.1.6: Records, open a finished ARPA exercise, move the replay to a
  moment, choose a display, "Start this display from this moment". Observe: the display shows the
  exercise's scenario with own ship and the ships where the replay had them at that moment, the clock
  at that time, the banner "practice from ...", ARPA empty. 2.2.1.2 a) "in place": CLASSROOM, "Move own
  ship" (bearing, distance, heading, speed), "Move" on a card. Observe: own ship moved by that amount,
  targets and clock unchanged, ARPA empty. Automated evidence: `tests/b56-start-from-frame.test.ts`,
  `tests/b55-move-own.test.ts`.

### TP-33 Linked exercise: own ships see each other

- **Requirement.** STCW A-I/12 4.3 (at least two own-ship stations). DNV-ST-0033 2.2.1.2 a).
- **Procedure.** Station OWN RADAR: load "Open sea traffic". CLASSROOM: "Start a LINKED exercise on
  all displays with the scenario loaded here". On each display alter course.
- **Observe.** Each own ship as a target with AIS on the others' radar; the alteration seen.
- **Acceptance criterion.** Documented behaviour (`docs/INSTRUCTOR-MANUAL.md` section 7): every
  display starts at the same moment, each own ship 5 NM from the scenario start, at 1x, and each own
  ship is a target on the others.
- **Justification.** STCW A-I/12 4.3.
- **Automated evidence.** `tests/train.test.ts` ("linked own-ship stations"). `scripts/link-test.mjs`:
  "linked exercise: every student display shows the other own ships as targets".
- **Limit.** Proved with separate browsers through the server on one machine, not on separate PCs.
  This test is the first on separate PCs.

### TP-34 Communication and monitoring

- **Requirement.** DNV-ST-0033 2.2.1.2 c) (communicate, simulating the outside world), d) (follow
  the learners' conversations), e) (follow the exercise). STCW A-I/12 1.5, 4.3, 7.4.
- **Procedure.**
  1. Station: "Message to all displays".
  2. Station OWN RADAR, VHF/SIGNAL: type a message "as" a vessel name.
  3. Display 1: VHF/SIGNAL, typed message; then hold "Hold to talk", speak, release (since 0.7.0).
  4. Station: "Watch" display 1; "Observe"; the "Needs attention" list and the class table.
- **Observe.** Messages on every station; the live picture (every 2 s); the attention flags.
- **Acceptance criterion.** Documented behaviour (`docs/INSTRUCTOR-MANUAL.md` sections 6 and 6a).
  The radio messages are kept in the record's radio log. The attention limits are **placeholders**
  (`ATTENTION_LIMITS`, `src/train/attention.ts`).
- **Justification.** DNV-ST-0033 2.2.1.2 c) to e).
- **Automated evidence.** `scripts/link-test.mjs`: "instructor's message is shown on every student
  display", "the live radar picture of a display reaches the station through the server", "the class
  table has a row for every display". `scripts/screen-test.mjs`: "live view: the trainee's radar
  picture and settings on the station", "attention list: the vessel about to pass too close is
  flagged and listed first". `tests/b42-attention.test.ts`.
- **Voice (since 0.7.0).** The voice message is heard on every other station, the station's too, and
  listed as "[voice, n s]" with a play key in each radio log. Automated evidence:
  `tests/b57-voice.test.ts`. Needs a display opened with the `install-display.ps1` shortcut (microphone
  on a secure page).
- **Gap.** 2.2.1.2 d): voice messages are recorded clips, not a live channel, and the record keeps only
  their length, not the sound; conversation spoken aloud in a cubicle is not captured. DNV to confirm
  whether this is enough (letter, document 13, question b).

### TP-35 Exercise with automatic marking

- **Requirement.** DNV-ST-0033 2.2.1.5 (scoring or grading method). STCW A-I/12 7.1, 8.1 to 8.6.
- **Procedure.**
  1. Station: start ARPA exercise 1 ("Setting up and manual acquisition") on display 1.
  2. On display 1 read the briefing and "How you will be assessed"; RUN; do the tasks; answer;
     Finish; save the debrief notes.
  3. Station, EXERCISES, Scoring settings: note the tolerances and the pass mark.
  4. Station, RECORDS: open the record.
- **Observe.** Each item with the answer, the correct value, "Why"; the score marked provisional;
  the record at the station with the version that marked it.
- **Acceptance criterion.** Every item has a stated criterion and points (STCW A-I/12 8.1, 8.3).
  The score is marked provisional (8.5). The assessor's decision is separate (8.6). Without a pass
  mark no pass or fail is given. Tolerances and pass mark: **placeholder — institute to set**
  (`PLACEHOLDER_SCORING` in `src/train/session.ts`; the institute profile, `docs/INSTITUTE-PROFILE.md`).
- **Justification.** STCW A-I/12 section 8 (`docs/COMPLIANCE-MATRIX.md` 4a); DNV-ST-0033 2.2.1.5.
- **Automated evidence.** `tests/stcw.test.ts` ("every task of every exercise has a stated criterion
  and points"). `tests/train.test.ts` ("doing nothing scores zero and no pass/fail is given without a
  pass mark", "exercise 1: acquisition and data"). `tests/marking.test.ts`. `tests/b43-assess.test.ts`.
  `scripts/screen-test.mjs`: "the finished exercise's record reaches the instructor station".
  `scripts/link-test.mjs`: "the finished exercise's record reaches the station".

### TP-36 Self-test of the exercises

- **Requirement.** DNV-ST-0033 2.2.1.5; STCW A-I/12 7.7 (exercises tested for their objectives).
- **Procedure.** Station, EXERCISES, "Self-test of the exercises", "Run self-test (about half a
  minute)".
- **Observe.** The message and the table of exercises.
- **Acceptance criterion.** "ALL 33 EXERCISES PASSED": the careful robot scores 100%, every wrong
  answer of the wrong robot is rejected, the idle robot is not credited. The ROC exercises are not
  included (documented, `docs/INSTRUCTOR-MANUAL.md` section 10).
- **Justification.** Documented behaviour.
- **Automated evidence.** `tests/selftest.test.ts`, `tests/selftest-2.test.ts`,
  `tests/selftest-3.test.ts` ("the self-test notices a broken exercise"). `scripts/screen-test.mjs`:
  "self-test of the exercises passes (instructor station)".
- **Limit.** It proves the marking works as written, not that the answer key is good seamanship.

## 6. Part E: replay, records and backups

### TP-37 Replay at slow and fast speed

- **Requirement.** DNV-ST-0033 2.2.1.4 (replay of a full exercise, slow and rapid), 2.2.1.2 f)
  (plot tracks). STCW A-I/12 7.5.
- **Procedure.** Station, RECORDS, "Open" the record of TP-35. "Replay speed" 0.25x, Play; then 60x;
  drag the slider; press a bookmark.
- **Observe.** Own ship's track (green) and the targets' (yellow); events and alarms up to the time
  shown; the recorded radar picture below.
- **Acceptance criterion.** Speeds 0.25x, 0.5x (slow motion), 1x (real time), 2x, 5x, 10x, 30x and
  60x (`REPLAY_SPEEDS`, `src/train/record.ts`). The ships move smoothly between the 10-second
  samples. A bookmark moves the replay to 10 s before the moment flagged.
- **Justification.** DNV-ST-0033 2.2.1.4; documented behaviour (`docs/INSTRUCTOR-MANUAL.md`
  section 8).
- **Automated evidence.** `tests/replay.test.ts` ("offers slow motion, real time and rapid replay",
  "moves the ships smoothly between the recorded frames", "a picture is kept every 15 seconds of
  exercise time"). `scripts/screen-test.mjs`: "replay: slow motion, real time and rapid speeds
  offered", "replay: the recorded radar picture is shown", "a bookmark moves the replay".
- **Gap.** The radar pictures (one every 15 s) stay in the browser of the display that recorded
  them: a record from a display on another PC has none at the station (documented). On the installed
  classroom the station's replay therefore shows tracks and events, not the trainee's picture or
  control settings. This matters for "showing the actions performed by the learners".

### TP-38 Records, reports and the assessor's decision

- **Requirement.** DNV-ST-0033 2.2.1.4, 2.2.1.5. STCW A-I/12 1.6, 7.4 to 7.6, 8.6.
- **Procedure.** In the open record: enter "Competent" or "Not yet competent", the assessor's name
  and remarks; "Result (CSV)"; "Report (print or save as PDF)"; "Record (JSON)"; "Export all (CSV)";
  "Progress of this trainee".
- **Observe.** The files and the printed page (letterhead, version in the foot).
- **Acceptance criterion.** Documented behaviour (`docs/INSTRUCTOR-MANUAL.md` sections 8 and 8a). A
  decision against the record is refused without a written reason. The report names the version.
- **Justification.** STCW A-I/12 8.6 (assessor's decision is the prime criterion).
- **Automated evidence.** `tests/train.test.ts` ("CSV quoting and the record exports").
  `tests/b50-institute.test.ts` ("puts the letterhead at the top and the version at the foot of a
  printed document"). `scripts/screen-test.mjs`: "a decision against the record is refused without a
  reason, and saved with one", "trainee file: ...", "progress of a trainee: ...".

### TP-39 Record check

- **Requirement.** DNV-ST-0033 1.9.3.1 (maintained and performing); records kept as evidence. No
  IMO or STCW paragraph.
- **Procedure.**
  1. Station, RECORDS, "Keeping the records": "Check the records".
  2. Server PC, PowerShell as Administrator: `cd C:\RadarSim` then
     `node scripts\verify-store.mjs C:\RadarSim\data`.
  3. On a copy of the data folder (never the live one), change one character in a record file and
     run the check on the copy.
- **Observe.** The result, the head of the chain, the number of records checked.
- **Acceptance criterion.** Live data: "Everything matches." at the station; "Result: everything
  matches." and exit code 0 from the script. The changed copy: "Result: FAILED ..." naming the record,
  exit code 1.
- **Justification.** Documented behaviour (`server/integrity.mjs`, `scripts/verify-store.mjs`,
  `docs/INSTRUCTOR-MANUAL.md` section 8, "Check the records").
- **Automated evidence.** `tests/b51-integrity.test.mjs` (hash values worked out separately in
  Python's `hashlib`; "finds a changed line, a removed line, lines swapped ..."; "finds a changed
  entry, a changed or missing replay ..."; "the classroom server keeps its records checkable").
- **Note.** The station's check writes a "verify" line in the log, so its head changes after each
  check; the script's check does not write to the log.

### TP-40 Backups, export and restore

- **Requirement.** DNV-ST-0033 1.9.3.1. STCW A-I/12 1.6 (recording for debriefing and assessment).
- **Procedure.** Station (as administrator), RECORDS, "Backups, export and instructors' accounts":
  1. "Back up the server now"; see it in the list and in `C:\RadarSim\data\backups`.
  2. "Export everything on the server (one file)".
  3. On a test copy of the server (`09-ANNUAL-TEST-PROCEDURE.md` section 9): "Put the server back
     to this backup" and "Import a server file".
- **Observe.** The backup's name and contents; the "before a restore" backup; the records after
  restore and import.
- **Acceptance criterion.** Documented behaviour (`docs/INSTRUCTOR-MANUAL.md` section 8): a daily
  backup, the last 14 kept (**placeholder — institute to set**, `ACCOUNT_RULES.keepDailyBackups`); a
  restore keeps what there was in a backup of its own first; an import adds and never deletes; a
  backup holds records, replays, the list and the class settings, not the accounts. The record
  check passes after the restore.
- **Justification.** Documented behaviour.
- **Automated evidence.** `tests/server.test.mjs` ("a backup a day, the last fourteen kept ...",
  "puts the records back to a backup, keeping what there was before ...", "exports everything to one
  file, and an import adds only what the other server lacks"). `scripts/link-test.mjs`: "the server
  is backed up from the station", "everything on the server is exported to one file".
  `tests/b44-classroom.test.ts` (station backup file).

## 7. Part F: shutdown

### TP-41 Shutdown and start again

- **Requirement.** DNV-ST-0033 2.1.1.6 a), d). Records kept through a restart.
- **Procedure.**
  1. Finish the exercises; at the station check every record has arrived.
  2. Close each display (with assigned access: sign out of the kiosk account).
  3. On the server PC, as Administrator: `Stop-ScheduledTask -TaskName "Radar Simulator Server"`;
     check that no `node` process still listens on the port (`netstat -ano | findstr :8080`).
  4. Shut down all PCs. Start them again. Open the station and a display.
- **Observe.** "server out of reach (trying again)" on any display still open; the records listed
  at the station after the restart; the record check.
- **Acceptance criterion.** After the restart the server answers (TP-03), the records of the session
  are listed with their replay, and the record check passes (TP-39). A display left open links again
  by itself when the server is back (`docs/INSTRUCTOR-MANUAL.md` section 7).
- **Justification.** Documented behaviour.
- **Automated evidence.** `scripts/link-test.mjs`: "with the server stopped, the display says it is
  out of reach", "after the server is started again, the instructor display is linked again",
  "messages get through again".
- **Gap.** `docs/INSTALL.md` has no shutdown procedure. Whether stopping the task also stops the
  `node` process has not been tried (see `19-WINDOWS-TEST-SHEET.md`).

## 8. Record sheet

Installation: ______________________________  Date: ____________  Release and build stamp: ______________________

| Item | Title | Pass / Fail / Not tested | Notes |
|------|-------|--------------------------|-------|
| TP-01 | Release identity and file integrity | | |
| TP-02 | Installation state of the server PC | | |
| TP-03 | Server start with the PC | | |
| TP-04 | Licence state and version stamp | | |
| TP-05 | Instructor station: opening and login | | |
| TP-06 | Student displays: start-up, login, link | | |
| TP-07 | Display lock-down | | |
| TP-08 | Radar power: off, warm-up, standby, transmit | | |
| TP-09 | Start-up state, default and user settings | | |
| TP-10 | Range scales, rings, band and pulse | | |
| TP-11 | Gain, clutter, tuning, brilliance, processing | | |
| TP-12 | Detection ranges and performance monitor | | |
| TP-13 | EBL, VRM, cursor, PI lines, offset EBL | | |
| TP-14 | Orientation and motion modes | | |
| TP-15 | Stabilisation and speed input | | |
| TP-16 | ARPA self-test | | |
| TP-17 | Manual acquisition, tracking, target data | | |
| TP-17a | ARPA accuracy (witnessed test run) | | |
| TP-18 | Automatic acquisition, guard zones, exclusion areas | | |
| TP-19 | Vectors and vector time | | |
| TP-20 | Past positions | | |
| TP-21 | Trial manoeuvre | | |
| TP-22 | PPC and PAD | | |
| TP-23 | Alerts and acknowledgement | | |
| TP-24 | Tracking capacity | | |
| TP-25 | AIS targets | | |
| TP-26 | Own ship: steering, engine, manoeuvres | | |
| TP-27 | Own-ship instruments and sound signals | | |
| TP-28 | Sensor failure and error injection | | |
| TP-29 | Weather, propagation, false echoes | | |
| TP-30 | Environment changed from the station | | |
| TP-31 | 100 targets with programmed tracks | | |
| TP-32 | Instructor control of a running exercise | | |
| TP-33 | Linked exercise | | |
| TP-34 | Communication and monitoring | | |
| TP-35 | Exercise with automatic marking | | |
| TP-36 | Self-test of the exercises | | |
| TP-37 | Replay at slow and fast speed | | |
| TP-38 | Records, reports, assessor's decision | | |
| TP-39 | Record check | | |
| TP-40 | Backups, export and restore | | |
| TP-41 | Shutdown and start again | | |

Automated evidence attached (output of `npm test`, `npm run typecheck`, `npm run test:screen`,
`npm run test:link`, with commit and date): ☐ yes ☐ no

| | Name | Organisation | Signature | Date |
|---|------|--------------|-----------|------|
| Tested by | | | | |
| Witnessed by (DNV) | | | | |
| Institute | | | | |

## 9. What the tests need that the product does not have

Found while writing this programme. Each is either a gap against the proposed scope or a missing
piece of evidence.

1. **Lock-down (2.1.1.6 b to e).** The kiosk shortcut does not block Alt+Tab or Alt+F4. The
   repository has no procedure for a Windows assigned-access account (TP-07).
2. **Windows not tried.** None of the install scripts has been run on Windows (TP-02, TP-03, TP-41).
3. **Six degrees of freedom (Table 3-4 2.1.1).** Three-degree model with added wave motions; no
   manoeuvring booklet data (Appendix A) (TP-26).
4. **Charted data (Table 3-5 3.1.20, 3.1.21).** Tidal tables and heights invented; depths from a
   relief model; no chart (TP-30).
5. **Echo sounder and two-axis log (Table 3-3 1.1.14).** Depth only in four areas; no fore-and-aft
   and athwartships ground speed readout found (TP-27).
6. **Voice communication (2.2.1.2 d).** Typed and recorded voice messages (0.7.0); no live channel, the
   sound is not kept in the record (TP-34).
7. **Replay of the learner's picture (2.2.1.4).** Pictures stay on the recording display's
   browser; the station's replay of another PC's record has none (TP-37).
8. **Restart from any replay point (2.2.1.6).** Built in 0.7.0 as unmarked practice; weather and fault
   changes, programmed tracks and ships added during the exercise are not restored (TP-32).
9. **Known ARPA deviation.** A.823(19) 3.8.2 scenario 2, one-minute relative speed (TP-17a).
10. **Placeholders.** Marking tolerances and pass mark, lost-target miss count, land size for
    automatic acquisition, warm-up time, account and backup rules, attention limits, wave and
    refraction figures: all for the institute (or the supplier with evidence) to set.
11. **User manual at the display (2.1.1.4).** The learner's manual is a Markdown file in the release;
    the kiosk display shows only the "?" help. A printed or otherwise reachable copy is needed.
12. **Shutdown procedure.** Not written in `docs/INSTALL.md` (TP-41).
13. **Checksums.** `SHA256SUMS.txt` is not signed (TP-01).
14. **Compliance matrix out of date in places.** For example A.823(19) appendix 1 (PPC, PAD) and
    MSC.192(79) 5.16 (PI line truncation) still read "No" or "Partly" though built (TP-13, TP-22).
15. **No hardware panel tried.** Only simulated panel inputs (`docs/INSTRUCTOR-MANUAL.md`
    section 13); not needed for this programme but relevant to 2.1.1.5.
