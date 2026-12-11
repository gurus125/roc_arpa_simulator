# Alarms and operator messages

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.8.2.3 e): "a list of all alarms and operator messages" |
| Scope | Radar and ARPA (with the AIS target display the ARPA shows). Class S (NAV) |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held. This list describes what the software does. It is not
evidence that any requirement is met.

## 0. How this list was made

- Every entry was read from the source code at version 0.6.0 (working tree of 30 Nov 2026). Paths
  are relative to the repository root. Line numbers are given where they help and may drift.
- Text in `code font` is the exact string. `<n>`, `<name>` and the like are values filled in at run
  time. `<d.dd>` means a number with two decimals; `<m.m>` one decimal.
- "Exercise time" is the simulation clock, which can be paused and run at up to 10x. "Wall time" is
  real time.
- Where the user manual (`docs/USER-MANUAL.md`) or the in-app help text says something different
  from the code, this is noted in section 5.
- Out of scope: messages of the instructor's administration pages (batches, accounts, records,
  marking sheets, server set-up) and the robot demonstrator. They are not part of the radar/ARPA
  equipment simulated. The ones a trainee sees during an exercise are listed in section 3.6 and 3.7.
- Work in progress in the working tree on 30 Nov 2026 (voice messages in `src/ui/voice.ts`, with
  microphone error texts) is not listed. It is not radar or ARPA. Re-check this list against the
  build that is submitted.

## 1. Alert priorities and their handling

The priority of each alert kind is fixed in code (`src/arpa/alerts.ts`, `alertPriority`, line 31).
The priorities follow IEC 62388:2013; the handling follows IMO MSC.302(87); the presentation
follows IEC 62288:2014 Table 2, as the code comments state.

| Priority | Kinds | Acknowledge | Sound |
|---|---|---|---|
| ALARM | CPA/TCPA, radar target (`cpa`) and AIS target (`ais-cpa`) | Yes. Stays, acknowledged, until the cause has gone | Three short signals, repeated every 8 s, until acknowledged or silenced |
| WARNING | All others, except the two below | Yes. Most go when acknowledged (see each row) | Two short signals when raised, again every 300 s of exercise time while unacknowledged |
| CAUTION | Target capacity nearly full (ARPA and AIS) | No. Goes when the cause has gone | None |

Timing constants (`src/arpa/alerts.ts`): signal 0.2 s, gap 0.2 s (lines 44-45); alarm cycle 8 s
(line 47); warning repeat 300 s (line 65); warning signal window 2 s (line 67); silence 30 s
(line 69). The 0.2 s signal and the 8 s cycle are this simulator's choices within IEC 62288 Table 2
("every 7 s to 10 s"). The 300 s repeat is MSC.302(87) 7.6.2 ("not more than 5 minutes").

## 2. Alerts

Columns: **Text** as shown in the alert box and alert list. **Raised when** is the condition in
code. **Ack** is what the acknowledgement does. **Clears** is when it leaves the list without
acknowledgement. Sound is by priority (section 1) and is not repeated per row.

### 2.1 Radar tracked target (ARPA) alerts

Source: `src/arpa/tracker.ts`. All are raised through `raise()` (line 986), which also writes the
event-log line `ALARM: <text>` (or `CAUTION: <text>` for the caution).

| No. | Text | Priority | Raised when | Ack | Clears | Line |
|---|---|---|---|---|---|---|
| A1 | `DANGEROUS TARGET <n>: CPA <d.dd> NM in <m.m> min.` | ALARM | A tracked target, past the acquiring stage (60 s, `vectorAfterSec`), has CPA below the CPA limit and TCPA between 0 and the TCPA limit. Limits default to 1.0 NM and 12 min (`src/arpa/config.ts`, line 231). Text is updated every frame | Marked acknowledged; stays | When the target no longer violates the limits, is lost, or is cancelled | 751 |
| W1 | `Target <n> LOST.` | WARNING | A tracked target has had no echo for 6 consecutive scans (`lostAfterMissedScans`). Only when "Lost target warning" is on | Removes the alert and the lost target | Only by acknowledgement. With the warning off, no alert: the lost symbol stays 60 s (`LOST_SYMBOL_SEC`) | 704 |
| W2 | `New target <n> acquired in guard zone.` | WARNING | Automatic acquisition is on, and an echo in an active guard zone was seen on 3 scans (`autoConfirmHits`) and acquired | Removes the alert | Only by acknowledgement, or when the target is cancelled | 622 |
| W3 | `Echo entering guard zone.` | WARNING | Automatic acquisition is off, and an echo in an active guard zone was seen on 3 scans. Once per echo. The echo is marked by a flashing square on the picture | Removes the alert | Only by acknowledgement | 627 |
| W4 | `Track capacity full (<max>).` | WARNING | The operator tries to acquire a target when 40 (`maxTracks`) are tracked | Marked acknowledged; stays | When fewer than 40 targets are tracked | 306 |
| W4a | `Track capacity full (<max>). New target not acquired.` | WARNING | Automatic acquisition finds a new target when 40 are tracked. Same alert as W4 (key `capacity`); the text changes | As W4 | As W4 | 616 |
| W5 | `Target <n> has changed course or speed.` | WARNING | A steady track's relative velocity differs from its settled value by more than max(1.5 kn, 5 x the velocity noise) for 10 s (`courseChangeKn`, `courseChangeSec`, placeholders) | Removes the alert and resets the reference velocity | Only by acknowledgement, or when the target is cancelled | 919 |
| W6 | `TIME TO MANOEUVRE: 1 minute to the trial manoeuvre. Be ready with the helm and engine.` | WARNING | Trial is on with a delay over 1 min, and 1 min of the delay is left | Removes the alert | When the trial setting changes, or when W7 is raised | 775 |
| W7 | `TIME FOR ACTION: the trial manoeuvre delay has elapsed. Trial is still on.` | WARNING | Trial is on with a delay over 0, and the delay has run out | Removes the alert | When the trial setting changes | 780 |
| W8 | `TRIAL: target <n> would pass inside the limits (CPA <d.dd> NM in <m.m> min).` | WARNING | Trial is on and the trial manoeuvre would leave this tracked target inside the CPA/TCPA limits | Removes the alert, but it is raised again on the next update while the condition holds (see 5.2) | When the trial is changed to clear the target, or switched off | 795 |
| W9 | `ANCHOR WATCH: target <n> has moved <d.dd> NM from its marked position. Own ship or the target may be dragging.` | WARNING | Anchor watch is set on a target, and the target's estimated position has moved more than the set distance (default 0.1 NM) from where it was marked | Removes the alert, but it is raised again on the next update while the condition holds (see 5.2) | When the anchor watch is switched off or set again | 861 |
| W10 | `ANCHOR WATCH: target <n> is no longer tracked. The anchor watch is not working.` | WARNING | Anchor watch is set, and its target is lost or cancelled. Same alert as W9 (key `anchor`) | As W9 | As W9 | 856 |
| W11 | `POOR GROUND REFERENCE: sea stabilisation will be used unless the reference is restored.` | WARNING | Ground stabilisation on a reference target, and that target is lost, gone or fading | Removes the alert, but it is raised again on the next update while the condition holds (see 5.2) | When the reference is good again, or after 60 s (`poorRefCancelSec`), when ground stabilisation is cancelled and sea stabilisation used | 934 |
| W12 | `WRONG ORDER: <reason>` | WARNING | A key pressed out of sequence. Reasons used: `select the fixed reference target first.` (`src/ui/arpa-ui.ts` 220); `no target at that position to select.` and `no target at that position to cancel.` (`src/ui/arpa-ui.ts` 548). A new alert each second it happens | Removes the alert | Only by acknowledgement | 431 |
| W13 | `EQUIPMENT MALFUNCTION: gyro compass failure. ARPA data not valid.` | WARNING | The instructor fails the gyro (fault control "gyroFail"). All tracks then coast and are lost | Marked acknowledged; stays | When the fault is removed | 867 |
| W14 | `SPEED LOG INPUT ABSENT: true vectors and true course/speed are not valid. Relative data and CPA/TCPA remain valid.` | WARNING | The instructor fails the log, and the speed input is the log (water or bottom track), not GNSS or manual | Marked acknowledged; stays | When the fault is removed or the speed input is changed to GNSS or manual | 871 |
| W15 | `EPFS INPUT ABSENT: no position, and no speed input (EPFS mode): true vectors not valid. Fix the position by radar.` | WARNING | The GNSS (EPFS) fails (instructor fault, or an exercise script, e.g. `src/train/port-exercises.ts` 49) and the speed input is GNSS | Marked acknowledged; stays | When the GNSS is restored | 878 |
| W15a | `EPFS INPUT ABSENT: no position from the GNSS. Fix the position by radar or visual bearings.` | WARNING | As W15, with any other speed input. Same alert (key `gnssfail`) | As W15 | As W15 | 879 |
| W16 | `RADAR SIGNAL LOST: <signals>. No radar picture; tracked targets will be lost. AIS targets are still shown.` | WARNING | The instructor fails one or more radar signals. `<signals>` is a comma list of `VIDEO`, `SYNC (TRIGGER)`, `AZIMUTH`, `HEADING MARKER` (`src/engine/types.ts` 340). Text follows the signals failed | Marked acknowledged; stays | When all signals are restored | 885 |
| W17 | `PICTURE FREEZE: the radar picture is not being updated. Do not use it.` | WARNING | The instructor freezes the picture | Marked acknowledged; stays | When the freeze is removed | 891 |
| C1 | `Target capacity nearly full: <n> of <max> tracked.` | CAUTION | 38 or more of 40 targets tracked (95%, `capacityCautionAt`, `src/arpa/alerts.ts` 39) | Not acknowledged | When fewer than 38 are tracked | 810 |

Notes:
- W12 to W17 share the internal kind `malfunction` (W13 to W17) or `order` (W12); the priority is
  warning for all.
- Switching the ARPA to standby removes every ARPA alert at once (`tracker.ts` 272-279).
- During an ROC exercise the ARPA is off and no alert (ARPA or AIS) is listed or sounded
  (`src/ui/alerts-view.ts` 14).

### 2.2 AIS target alerts

Source: `src/ais/index.ts`. Priorities are given by `src/ui/alerts-view.ts` line 17: keys starting
`ais-cpa` are alarms, keys starting `ais-cap-near` cautions, all others warnings. These alerts are
not written to the ARPA event log; they do appear in the alert history.

| No. | Text | Priority | Raised when | Ack | Clears | Line |
|---|---|---|---|---|---|---|
| A2 | `DANGEROUS AIS TARGET <name>: CPA <d.dd> NM in <m.m> min.` | ALARM | AIS display on; a target not lost has CPA below the CPA limit and TCPA between 0 and the TCPA limit (the ARPA limits). A dangerous sleeping target is activated | Marked acknowledged; stays | When no longer dangerous, or lost | 494 |
| W18 | `AIS TARGET <name> LOST (no report for <s> s).` | WARNING | An activated target has had no report for longer than its IEC 62388 Table 27 interval (`aisLostAfterSec`, `aisClassBLostAfterSec`). Only when "Lost AIS target alarm" is on | Removes the alert and the target | Only by acknowledgement | 501 |
| W19 | `NEW AIS TARGET <name> activated in the acquisition zone.` | WARNING | Automatic acquisition on, and a sleeping AIS target enters an active guard (acquisition) zone and is activated | Removes the alert | Only by acknowledgement | 472 |
| W20 | `TRIAL: AIS target <name> would pass inside the limits (CPA <d.dd> NM in <m.m> min).` | WARNING | ARPA trial on, and the trial would leave this activated AIS target inside the limits | Marked acknowledged; stays | When the trial clears the target or is switched off | 486 |
| W21 | `AIS capacity exceeded: 40 targets are activated already. Put one to sleep first.` | WARNING | The operator (or automatic activation) tries to activate a 41st target | Removes the alert | Only by acknowledgement | 400 |
| W22 | `AIS capacity exceeded: <n> targets, the display holds 240.` | WARNING | More than 240 AIS targets are received | Marked acknowledged; stays | When 240 or fewer | 448 |
| C2 | `AIS capacity nearly full: <n> of 40 targets activated.` | CAUTION | 38 or more targets activated | Not acknowledged | When fewer than 38 | 446 |
| C3 | `AIS capacity nearly full: <n> of 240 targets.` | CAUTION | 228 to 240 targets received | Not acknowledged | When below 228 or above 240 | 447 |

Capacities 40 activated and 240 total are from `AIS_CAPACITY` (line 94).

### 2.3 Count

27 alert rows: 2 alarms (A1, A2), 22 warning rows (W1 to W22, of which W4a, W10 and W15a are text
variants of W4, W9 and W15), 3 cautions (C1 to C3). Counting distinct alerts (by internal key
family): 2 alarms, 19 warnings, 3 cautions.

## 3. Operator messages that are not alerts

### 3.1 On the radar picture (PPI)

| Text | Shown when | Source |
|---|---|---|
| `RADAR OFF` with `Press the RADAR key to switch on` | Radar switched off | `src/ui/view.ts` 113, 116 |
| `WARMING UP <m>:<ss>` with `Then STANDBY: press the RADAR key to transmit` | Radar warming up (countdown) | `src/ui/view.ts` 113, 116 |
| `STANDBY` | Radar in standby (graphics stay, no echoes) | `src/ui/view.ts` 724 |
| `NO RADAR PICTURE` with `SIGNAL LOST: <signals>` | A radar signal failed (see W16). Shown even with the ARPA off | `src/ui/view.ts` 732, 734 |
| `PICTURE FREEZE` with `The radar picture is not being updated` | Picture frozen (see W17) | `src/ui/view.ts` 732, 734 |
| `TRIAL` (top) and a large `T` (bottom), steady | Trial manoeuvre on | `src/ui/arpa-view.ts` 540, 543 |
| `ARPA TEST: PASSED` / `ARPA TEST: FAILED`, with test targets `T1`, `T2` | For 30 s of exercise time after an ARPA self-test (`testDurationSec`, placeholder) | `src/ui/arpa-view.ts` 201, 207 |
| Target label: `TGT <nnn>` (`R` added for the ground reference), `<r.r> NM`, then `<ccc>° <s> kn` (`?` added while preliminary), `ACQ` or `LOST` | The operator clicks a target | `src/ui/arpa-view.ts` 470-478 |
| AIS label: `<name>`, with `= R<n>` when associated with a radar track | AIS target labelled | `src/ui/arpa-view.ts` 321 |
| Flashing square round an echo | Unacknowledged W3 (guard zone) | `src/ui/arpa-view.ts` 177-185 |

### 3.2 RADAR key and console status chips

| Text | Meaning | Source |
|---|---|---|
| `RADAR: OFF`, `WARM UP <m>:<ss>`, `RADAR: STANDBY`, `RADAR: ON` | Radar power state on the RADAR key | `src/ui/console-ui.ts` 86 |
| `ARPA ON`, `STANDBY`, `ARPA OFF` | ARPA chip in the VRM / ARPA panel heading | `src/ui/console-ui.ts` 578 |
| `<n> / 40`, `STANDBY`, `ARPA OFF` | Targets tracked, in the TARGET DATA heading | `src/ui/console-ui.ts` 577 |
| `AIS ON`, `AIS FILT`, `AIS OFF` | AIS key. When locked in a plotting exercise its tooltip reads `AIS display locked off for this manual plotting exercise: plot the targets from the radar alone. It can be switched on after Finish.` | `src/ui/console-ui.ts` 561, 568 |
| `IR`, `ENH`, `SC/SC`, `MON` (lit when on) | Interference rejection, echo stretch, scan-to-scan correlation, performance monitor | `src/ui/console-ui.ts` 571 |
| `HDG FAIL: UNSTAB, REL BRG ONLY` | Gyro failed: picture forced to head-up relative motion, EBL relative only | `src/ui/console-ui.ts` 604 |

### 3.3 VRM / ARPA panel status lines

Built by `arpaStatusLines` (`src/ui/arpa-view.ts` 499-528). Lines marked "orange" use the warning
colour; they are indications, not alerts.

| Text | Shown when | Colour |
|---|---|---|
| `ARPA OFF DURING ROC EXERCISE` | ROC exercise running (only line shown) | orange |
| `ARPA STANDBY` | ARPA in standby | orange |
| `GND STAB (EPFS)`, `GND STAB (BT LOG)`, `GND STAB (REF TGT <n>)`, `SEA STAB (MAN SPD)`, `SEA STAB (LOG)` | Stabilisation and speed input in use (`src/arpa/tracker.ts` 187-192) | normal |
| `LOST TGT WARNING OFF` | Lost target warning for radar targets switched off | orange |
| `RADAR SIGNAL LOST: <signals>` | Radar signal failed | orange |
| `PICTURE FREEZE` | Picture frozen | orange |
| `AIS OFF FOR THIS EXERCISE` | AIS locked off in a manual plotting exercise | orange |
| `AIS LOST WARNING OFF` | Lost AIS target alarm switched off | orange |
| `AIS FILTER <criteria>` | Sleeping-target filter on | normal |
| `SAFE VECTORS OFF` | Safe-limit vector suppression on | normal |
| `ANCHOR WATCH <n>` | Anchor watch set on target `<n>` | normal |
| `ARPA DATA OFF` | ARPA graphics switched off | orange |
| `TRIAL <ccc>° <s> kn` | Trial manoeuvre on | orange |

### 3.4 Alert box, header and lists

| Text | Where | Source |
|---|---|---|
| `NO ALARM` | Alert box beside ALARM ACK, nothing waiting and no caution | `src/ui/console-ui.ts` 481 |
| `<PRIORITY>: <text>`, prefixed `<n> ALERTS: ` when more than one waits | Alert box: the alert the ALARM ACK key acknowledges next | `src/ui/console-ui.ts` 481 |
| `CAUTION: <text>` | Alert box, nothing to acknowledge but a caution is active | `src/ui/console-ui.ts` 481 |
| `No Alarms`, `ALARM`, `WARNING`, `CAUTION`, prefixed `<n> ` when more than one waits | Page header, with a coloured dot | `src/ui/console-ui.ts` 492-493 |
| `<mm:ss> <PRIORITY> <text>`, with ` (acknowledged)` added, and an `Ack` button per row | Alert list (ARPA menu, Alarms). Empty: `No alarms.` | `src/ui/arpa-ui.ts` 434-443 |
| `<mm:ss> <PRIORITY> RAISED|ACKNOWLEDGED|CLEARED: <text>` | Alert history, newest first. Empty: `No alerts yet.` | `src/ui/arpa-ui.ts` 425-432 |
| `No targets. Click an echo to acquire it.` | ARPA target list empty | `src/ui/arpa-ui.ts` 466 |
| `No AIS targets received.` / `AIS display is off.` | AIS list empty | `src/ui/arpa-ui.ts` 414 |
| Track state `ACQ`, `PRELIM`, `STEADY`, `FADE`, `LOST`, `DANGER` | ARPA target list and TARGET DATA "STATE" | `src/ui/arpa-ui.ts` 344-350 |
| `?` after a value (e.g. `0.54?`) | Preliminary data (track under 180 s old, `steadyAfterSec`). In TARGET DATA the `?` is shown in yellow | `src/ui/arpa-ui.ts` 453; `src/ui/console-ui.ts` 622-626 |
| `open`, `---` | CPA opening; no data yet | `src/ui/arpa-ui.ts` 453-463 |
| AIS state `LOST`, `DANGER`, `ACTIVE` / `active`, `SLEEP` / `sleep`; `=R<n>` when associated | AIS list and TARGET DATA | `src/ui/arpa-ui.ts` 413; `src/ui/console-ui.ts` 655 |
| `MISSING`, `STATUS MISSING` | AIS field not in the report | `src/ui/console-ui.ts` 655-658 |
| `NO TARGET SELECTED` with `Acquire or select a target, or press a row of the list` | TARGET DATA, nothing selected | `src/ui/console-ui.ts` 659 |
| Sensor tags `GYRO`, `LOG`, `EPFS` turn red | That sensor failed | `src/ui/console-ui.ts` 509-515 |
| `NO FIX` (LAT, LON); `---.-` (COG), `--.-` (SOG) | GNSS failed | `src/ui/console-ui.ts` 513-514 |
| `ANCHORED` (STEER) | Own ship at anchor | `src/ui/console-ui.ts` 519 |

### 3.5 ARPA menu messages and status texts

`arpaMsg` lines show for 20 s of exercise time (`src/ui/arpa-ui.ts` 404), in orange.

| Text | Shown when | Source |
|---|---|---|
| `Select a tracked target to use as ground reference.` | Ground chosen with a target that is not tracking | `src/arpa/tracker.ts` 242 |
| `Select a small, isolated FIXED target (buoy, rock, light) first, then choose Ground.` | Ground chosen with nothing selected (with W12), or refused | `src/ui/arpa-ui.ts` 221, 224 |
| `Target <n> is already tracked there.` | Manual acquisition on a tracked target | `src/arpa/tracker.ts` 302 |
| `No echo found where target <n> was acquired. Acquisition cancelled.` | Manual acquisition found no echo in 4 scans | `src/arpa/tracker.ts` 711 |
| `ARPA is in standby: switch it on before testing.` | Self-test pressed in standby | `src/arpa/tracker.ts` 364 |
| `Anchor watch: select a tracked target first.` | Anchor watch set with nothing selected | `src/ui/arpa-ui.ts` 332 |
| `Anchor watch: select a target that is being tracked first.` | Anchor watch set on a target with no data | `src/arpa/tracker.ts` 826 |
| `<n> of 40 targets tracked.` | ARPA status (on) | `src/ui/arpa-ui.ts` 383 |
| `ARPA is in STANDBY: no radar targets are tracked or shown. AIS targets are shown while the AIS display is on.` | ARPA status (standby) | `src/ui/arpa-ui.ts` 382 |
| `ARPA is switched off while an ROC exercise is running. Restart free practice on the Radar tab to use it.` | ARPA status (ROC) | `src/ui/arpa-ui.ts` 367 |
| `ARPA: STANDBY (press to switch on)` / `ARPA: ON (press for standby)` | Standby key label | `src/ui/arpa-ui.ts` 372 |
| `Ground stabilised on target <n>.` (with ` (reference poor: sea values shown)`), or `Sea stabilised (through the water).` | Stabilisation status | `src/ui/arpa-ui.ts` 400-403 |
| `True course and speed (CSE/SPD) are GROUND|SEA stabilised: <stab label>.` | Stabilisation note | `src/ui/arpa-ui.ts` 399 |
| `Anchor watch is off.` / `Anchor watch on target <n>: moved <d.dd> NM, warning at <d.dd> NM.` (`---` when no data) | Anchor watch status | `src/ui/arpa-ui.ts` 405-408 |
| `The AIS display is off for this manual plotting exercise: plot the targets from the radar alone. It can be switched on again after Finish.` | AIS locked | `src/ui/index.template.html` 997 |

### 3.6 ARPA self-test results

Run from the ARPA menu (`src/arpa/tracker.ts` 362-402). Results list: `PASS <name>: <detail>` or
`FAIL <name>: <detail>` (`src/ui/arpa-ui.ts` 374). Shown for 30 s of exercise time.

| Test name | Detail when good | Detail when failed |
|---|---|---|
| `Tracking and CPA/TCPA T1` | `CPA <d.dd> NM, TCPA <m.m> min (expected 0 NM, 30 min)` | same pattern, or `no result` |
| `Tracking and CPA/TCPA T2` | `CPA <d.dd> NM, TCPA <m.m> min (expected 3 NM, 30 min)` | same pattern, or `no result` |
| `Gyro heading input` | `signal present` | `NO GYRO SIGNAL` |
| `Speed log input` | `<s.s> kn` | `NO LOG SIGNAL` |
| `EPFS (GNSS) input` | `position present` | `NO POSITION SIGNAL` |
| `Radar video, sync, azimuth and heading marker` | `signals present` | `NO SIGNAL: <signals>` |
| `Target memory` | `<n> of 40 in use` | same pattern |

Event log: `ARPA self-test passed.` or `ARPA self-test FAILED: <test names>.` (line 401). The
self-test checks the ARPA's own processing against hand-worked targets and its inputs; it is not a
hardware diagnostic.

The instructor station has a separate exercise self-test (`src/ui/instructor-ui.ts` 436-443):
`Working exercise <i> of <n> ...`, then `ALL <n> EXERCISES PASSED in <s> s` or
`<k> of <n> exercises FAILED`, with a `PASS`/`FAIL` row per exercise.

### 3.7 Banner messages (top of the page)

One banner line (`src/ui/main.ts` 75). It stays until replaced or clicked.

| Text | Shown when | Source (`src/ui/main.ts`) |
|---|---|---|
| `Instructor: <text>` | The instructor sends a message to all displays | 1032 (sent from `src/ui/instructor-ui.ts` 735) |
| `Instructor: exercise <n> started. Read the briefing, then press RUN.` | Instructor starts an exercise on the display | 274 |
| `Instructor: the exercise has been taken back to <mm:ss>. The ARPA is empty: acquire the targets again.` | Instructor rewinds | 1092 |
| `Instructor: practice from <mm:ss> of "<title>". This is free practice, not marked. Acquire the targets again, then press RUN.` | Instructor starts free practice from a recorded moment (in the working tree, not yet in the 0.6.0 build) | 1100 |
| `Instructor: own ship has been moved. The ARPA is empty: acquire the targets again.` | Instructor moves own ship | 1104 |
| `Instructor: started again from the beginning. Read the briefing, then press RUN.` | Instructor restarts | 1114 |
| `Linked exercise started: <scenario>. Other own ships appear as targets.` | Linked (multi-ship) exercise starts | 366 |
| `Linked exercise could not start: <error>` | Linked scenario rejected | 349 |
| `<exam>: part <i> of <n>. [<name> takes the controls.] Read the briefing, then press RUN. Press Finish when the part is done.` | Examination part starts | 165 |
| `<exam>: part <i> of <n> finished. Click this message to start part <i+1>.` | Examination part recorded | 182 |
| `<exam>: all <n> parts finished. The results are with the assessor.` | Examination finished | 184 |
| `Change over: <name> takes the controls now (every <m> min of exercise time, set by the instructor).` | Timed change of trainee at the controls | 129 |
| `The record could not be saved: the browser's storage is full or blocked. Download it from the result instead.` | Record save failed | 171 |
| `MOB: no position from the EPFS, so no mark can be placed. Note the time, heading and speed.` | MOB key pressed with GNSS failed | 1495 |
| `The browser did not open the outline sheet. Allow pop-up windows for this page and press the key again.` | Pop-up blocked | 1506 |
| `The browser did not open the ship control window. Allow pop-up windows for this page (the icon at the right of the address bar), then press SHIP CONTROL again.` | Pop-up blocked | 1937 |
| Exercise script notice, e.g. `LOOK-OUT: MAN OVERBOARD, STARBOARD SIDE!` | An exercise's script event with a `say` text. Only one in 0.6.0 | 1890; text in `src/train/nav-exercises.ts` 193 |
| `BRIDGE: the visibility has closed to <v> NM. Rule 19 applies to vessels not in sight.` | Visibility set restricted | 1894; `src/train/lookout.ts` 45 |
| `BRIDGE: the visibility is now <v> NM.` / `BRIDGE: the visibility is good again.` | Visibility changed | `src/train/lookout.ts` 44, 46 |
| `LOOKOUT: a vessel in sight, bearing <ccc>° (<relative>), about <r.r> NM.` | A vessel comes into sight (restricted visibility) | `src/train/lookout.ts` 56 |
| `LOOKOUT: <n> vessels in sight: <list>[; and more].` | Several at once | `src/train/lookout.ts` 57 |
| `LOOKOUT: the vessel bearing <ccc>° is no longer in sight.` | A vessel goes out of sight | `src/train/lookout.ts` 66 |

`<relative>` is `right ahead`, `right astern`, `Green <n>` or `Red <n>` (`src/train/lookout.ts` 14-20).

Typed radio messages (from the instructor or another station) go to the communications log, not
the banner: `<mm:ss> <from>: <text>` (`src/ui/main.ts` 372-383).

### 3.8 Exercise pane

| Text | Shown when | Source (`src/ui/train-ui.ts`) |
|---|---|---|
| `Exercise time <mm:ss>` + ` (finished)` or ` (paused: press Run)` + `   TIME LEFT <mm:ss>` or `   TIME UP <mm:ss> ago` | Always during an exercise. There is no automatic finish when time is up | 166 |
| `Enter an answer first.` | Answer pressed with no value | 136 |
| `This cannot be answered yet (the event has not happened or the value is not defined).` | Answer given too early | 140 |
| `Recorded at <mm:ss>: <answer>` / `✓ done` | Answer or action recorded | 170-172 |
| `No pass mark has been set by the instructor.` / `Passed.` / `Not yet passed.` | Result after Finish | 47 |
| `Saved.` | Debrief notes saved | 158 |

Time limits and pass marks are placeholders until the institute sets them (`src/train/session.ts`
32; `docs/INSTITUTE-PROFILE.md`).

### 3.9 Header, licence and disclaimer texts

| Text | Shown when | Source |
|---|---|---|
| `· INSTITUTE PROFILE NOT USED ` (tooltip: `The institute profile has errors, so the placeholders are in force:` and the errors) | The institute profile has errors | `src/ui/institute-boot.ts` 19-20 |
| `· <institute short name> ` | A valid profile is loaded | `src/ui/institute-boot.ts` 19 |
| `v<build label>` | Page foot | `src/ui/institute-boot.ts` 23 |
| `NO LICENCE` (tooltip: `This classroom server has no licence. Put the licence file from the supplier in the server's data folder as licence.json.`) | Classroom server, no licence file | `server/licence.mjs` 72; `src/ui/institute-boot.ts` 42 |
| `LICENCE NOT VALID` (tooltip: `The licence file is not valid: <reason>.`; reasons `not a licence file`, `the licence's fields are wrong (<list>)`, `the signature does not match (the file was changed, or made with another key)`) | Bad licence file | `server/licence.mjs` 34-43, 74 |
| `LICENCE EXPIRED <date>` (tooltip: `The licence for <institute> ran until <date>. Ask the supplier to renew it.`) | Licence expired | `server/licence.mjs` 77 |
| `PROFILE NOT THE LICENSED INSTITUTE` (tooltip: `The licence is for <institute>, but the institute profile names another institute.`) | Profile and licence differ | `server/licence.mjs` 78 |
| `<n> DISPLAYS, LICENSED FOR <m>` (tooltip: `<n> displays are working; the licence is for <m>.`) | More displays than licensed | `server/licence.mjs` 79 |
| `Training simulator · not type approved · not for navigation` | Page foot, ship control window, robot panel | `src/ui/index.template.html` 1160; `src/ui/ship-window.ts` 82; `src/ui/robot-ui.ts` 62 |
| `Training & Study Mode` | Header | `src/ui/index.template.html` 739 |
| `Training and study use only. Not for navigation.` / `ROC / ARPA radar simulator. Training use only, not for navigation.` | Student login and instructor login screens | `src/ui/index.template.html` 731, 724 |
| `NOT A CHART. ... Training simulator, not for navigation.` | Outline sheet | `src/ui/outline-sheet.ts` 47 |

The licence state is asked from the server at start and every 60 s. A page not served by the
classroom server shows no licence badge. The licence badge is an indication only; it does not stop
the simulator.

### 3.10 Event log (exercise record and instructor replay)

ARPA events go to the exercise record (`src/train/record.ts` 130-132) and are seen by the
instructor at replay and debrief. Not shown to the trainee during the exercise.

| Text | Visible to |
|---|---|
| `ALARM: <alert text>` / `CAUTION: <alert text>` (each ARPA alert raised; see 5.4) | record |
| `Manual acquisition of target <n>.`, `Target <n> acquired automatically.`, `Target <n> cancelled.`, `Target <n> lost.`, `Lost target <n> acknowledged and removed.`, `Manual acquisition <n> failed: no echo.` | record |
| `Ground stabilisation: target <n> designated as fixed reference.`, `Ground stabilisation <why>; sea stabilisation.` (`<why>`: `released` or `cancelled (poor reference not restored)`) | record |
| `ARPA in standby: all targets cleared.` | record |
| `Anchor watch set on target <n>: warning at <d.dd> NM.`, `Anchor watch off.` | record |
| `ARPA self-test passed.`, `ARPA self-test FAILED: <names>.` | record |
| `Target <n> is <name>.`, `Guard zone: <name>.`, `TARGET SWAP: track <n> moved from <a> to <b>.` (`<name>` may be `clutter or land (no real target)`) | instructor only (reveal the truth) |
| `INSTRUCTOR (remote): <command>.` and the target/fault notes | record, instructor |

## 4. How alerts are presented

### 4.1 Colours and flashing

Colour tokens: `src/ui/index.template.html` line 11 (day) and 12 (night). Flash rate 1 Hz, half on
and half off, for both canvas symbols (`src/ui/arpa-view.ts` 93) and CSS (`cflash`, line 174).

| Element | Alarm | Warning | Caution | Source |
|---|---|---|---|---|
| Alert box beside ALARM ACK | Dark red fill, red border; steady | Dark orange fill, orange border; steady | Yellow border; steady | `index.template.html` 228-231 |
| ALARM ACK key | Red, flashing, while any alarm or warning is unacknowledged | Same (red, flashing) | Not lit | `index.template.html` 184, 540; `console-ui.ts` 480 |
| Header dot and word | Red, dot flashing | Orange, steady | Yellow, steady | `index.template.html` 410-412 |
| Alert list row | Unacknowledged rows red and bold; priority word red | Unacknowledged rows red and bold; priority word orange | Priority word yellow; no Ack button | `index.template.html` 73, 93; `arpa-ui.ts` 441 |
| Radar target symbol | Bold red circle, flashing until acknowledged, then steady (steady while trial is on) | Lost: circle with bold cross, flashing. New in guard zone: bold red broken circle, flashing until acknowledged. Guard echo: flashing square | none | `arpa-view.ts` 356-380, 438-445, 177-185 |
| AIS target symbol | Bold red triangle, flashing until acknowledged | Lost: triangle with bold cross, flashing until acknowledged | none | `arpa-view.ts` 242-249 |

Night mode dims all these colours (`index.template.html` 12, 15, 198).

### 4.2 Sound

Made with Web Audio, square wave, gain 0.06 (`src/ui/alarm-sound.ts`).

| Priority | Pattern | Tone |
|---|---|---|
| Alarm | Three 0.2 s signals 0.2 s apart, every 8 s (wall time), while any alarm is unacknowledged | 880 Hz |
| Warning | Two 0.2 s signals 0.2 s apart, once when raised, again every 300 s of exercise time while unacknowledged | 520 Hz |
| Caution | None | - |

- An alarm masks warnings: only the alarm pattern sounds while any alarm is unacknowledged
  (`alertSound`, `src/arpa/alerts.ts` 83-93).
- Browsers allow sound only after the user has clicked or pressed a key on the page. Until then
  the simulator is silent (`alarm-sound.ts` 26-30).
- "Audible alarms" check box (ARPA menu, `index.template.html` 990) turns all alert sound off. See
  5.6.

### 4.3 Acknowledgement

- One at a time (MSC.302(87) 9.9). The ALARM ACK key (VRM / ARPA panel) and "Acknowledge next"
  (ARPA menu) both acknowledge the next alert: alarms first, then the oldest warning
  (`nextToAcknowledge`, `src/arpa/alerts.ts` 96-101; `src/ui/arpa-ui.ts` 296-301;
  `src/ui/console-ui.ts` 330).
- Each row of the alert list also has its own `Ack` button, which acknowledges that alert, in any
  order (`src/ui/arpa-ui.ts` 323-328).
- Cautions cannot be acknowledged.
- What acknowledgement does depends on the alert (column "Ack" in section 2;
  `src/arpa/tracker.ts` 327-351; `src/ais/index.ts` 413-426).

### 4.4 Silence

"Silence sound 30 s" (ARPA menu, `index.template.html` 1040) stops all sound for 30 s of wall time
without acknowledging anything. An unacknowledged alarm then sounds again (MSC.302(87) 7.3.5;
`src/ui/arpa-ui.ts` 302-306, 378).

### 4.5 Alert history

`src/arpa/alert-history.ts`; shown under "Alert history" in the ARPA menu.

- One line per event: raised, acknowledged, cleared. Format in 3.4. Newest first.
- Covers ARPA and AIS alerts and cautions (a caution has no "acknowledged" line).
- An alert removed by acknowledgement logs "acknowledged" and then "cleared" at the same time.
- Kept: the last 200 lines (`ALERT_HISTORY_MAX`, line 133). **PLACEHOLDER**: no standard read for
  this project gives a number.
- Starts again when the exercise clock goes backwards (new exercise, rewind or restart).

## 5. Differences found, and points for review

> **Status in version 0.7.1.** Fixed since this list was drafted: D1 (help says two signals), D2 and D3 (the alert
> box and the header flash while an alarm or warning is unacknowledged, and an acknowledged one stays shown, steady,
> marked "(ACK)", until its cause has gone; `alertDisplay`, `src/ui/alerts-view.ts`), D4 to D6 (manual wording), D7 in
> part (the label is now "Lost AIS target warning"), D8 in part (the manual describes "Audible alarms", and a display
> whose alert sound is off shows **SOUND OFF** beside the alert box, or **NO SOUND: CLICK THE PAGE** while an alert
> waits and the browser has not yet allowed sound), 5.2 (acknowledgement holds, version 0.7.0), the event log naming
> warnings ALARM (0.7.0), and AIS alerts now written in the event log too (0.7.1). An unacknowledged warning is now
> repeated every 5 real minutes, whatever the exercise speed. 5.3 is unchanged (the comment was corrected).

### 5.1 Manual and help text against the code

| No. | Where | Says | Code does |
|---|---|---|---|
| D1 | In-app help, ARPA menu "Alarms" (`src/ui/index.template.html` 1045) | "A WARNING gives one short signal" | Two short signals (`warningToneOn`, `src/arpa/alerts.ts` 58-62). The user manual (line 270) says two, which is right |
| D2 | User manual line 270 | Warning "Orange, flashing until acknowledged" | The alert box and header for a warning are orange but steady. What flashes is the ALARM ACK key, and it is red for a warning as for an alarm. Lost and new-target symbols do flash |
| D3 | User manual line 269 | Alarm "Red, flashing until acknowledged, then steady until the danger has gone" | True for the target symbol and the alert list. But once acknowledged, the alert box shows `NO ALARM` and the header `No Alarms` (green) while the alarm is still active. Only the ARPA menu list shows it, as `(acknowledged)` |
| D4 | User manual line 358 | Anchor dragging: "the ARPA's anchor watch ... gives its alarm" | Anchor watch is a WARNING (`alertPriority`) |
| D5 | User manual line 271 | CAUTION only for "The tracker is nearly full (38 of 40 targets)" | Also two AIS cautions (C2, C3). Line 423 of the manual mentions the AIS one at 38 |
| D6 | User manual line 373 | GNSS failed: "COG and SOG are blank" | They show `---.-` and `--.-` |
| D7 | ARPA menu labels "Lost AIS target alarm", "Audible alarms", section "Alarms"; status line `AIS LOST WARNING OFF` | "alarm" | W18 is a WARNING. The words alarm and warning are mixed in labels |
| D8 | User manual | Not mentioned | The "Audible alarms" check box, the per-row `Ack` buttons, and the AIS trial warning (W20) |

### 5.2 Acknowledgement of W8, W9/W10 and W11 does not hold

For the radar trial warning (W8), anchor watch (W9, W10) and poor ground reference (W11),
`ack()` removes the alert (`src/arpa/tracker.ts` 349). But the check that raises it runs on every
update while the condition holds (`checkTrialAlarm` 790-797, `checkAnchorWatch` 851-863,
`checkGroundRef` 924-936). So the same alert is raised again at once, as a new, unacknowledged
warning with a new time, and its two signals sound again. For W8 this was confirmed by a scratch
run (not added to the repository): acknowledged at 206 s, back unacknowledged with raised time
206.5 s. W9 to W11 follow from the same code. The AIS trial warning (W20) is handled the other way
(marked acknowledged, stays) and does not have this fault.

### 5.3 Poor ground reference timing

The comment says ground stabilisation is cancelled "if the alarm is not acknowledged in time"
(`tracker.ts` 923). The code cancels after 60 s of poor reference whether acknowledged or not
(`tracker.ts` 935). 60 s is a placeholder (`poorRefCancelSec`).

### 5.4 Event log wording

`raise()` writes `ALARM: <text>` for every ARPA alert that is not a caution, warnings included
(`tracker.ts` 995). The exercise record and replay therefore call warnings "ALARM". AIS alerts are
not written to the event log at all (they are in the alert history).

### 5.5 Comments out of date

- `src/arpa/alerts.ts` 11: "Caution: ... This simulator raises none." Three cautions exist
  (C1 to C3).
- `src/arpa/tracker.ts` 759 calls TIME FOR ACTION an "alarm"; its priority is warning.

### 5.6 Points for review

- "Audible alarms" turns all alert sound off with no indication on screen (no status line).
  MSC.302(87) and IEC 62288 should be checked on whether this is allowed, or whether an indication
  is needed.
- The warning repeat (300 s) runs on exercise time, so at 10x it repeats every 30 s of real time.
  The alarm cycle and the silence run on wall time.
- AIS alert priority is decided by key prefix with a fall-back to warning (`src/ui/alerts-view.ts`
  17). W19 to W22 are warnings by that fall-back, not by an explicit rule.
- Placeholders that affect alerts, to be confirmed by the institute (`src/arpa/config.ts`):
  `lostAfterMissedScans` 6, `autoConfirmHits` 3, `courseChangeKn` 1.5, `courseChangeSec` 10,
  `poorRefCancelSec` 60, `testDurationSec` 30, `maxTracks` 40; default CPA limit 1.0 NM and TCPA
  12 min; `ANCHOR_WATCH_DEFAULT_NM` 0.1; `ALERT_HISTORY_MAX` 200. They are not pass marks or
  accuracy limits.
