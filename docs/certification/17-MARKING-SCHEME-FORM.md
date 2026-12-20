# Marking scheme form

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.8.1 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026; M137 (whistle key) added 14 Dec 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025) 2.2.1.5 (a scoring method can be set up); `PLAN.md`, open question 1 |

**Training simulator, not type approved, not for navigation.**

**Why this form exists.** Every tolerance, points value, pass mark and limit in the simulator is a
**placeholder**. The course handouts give no pass marks or accuracy limits, and the project must not
invent them (`CLAUDE.md`; `PLAN.md`, "Decisions made"). This form lists every one the program uses,
with the value it uses now, so that the institute can write in its own approved marking scheme.

**How to fill it in.**

- Write the institute's figure in the box "Institute's value", with its unit.
- To keep the program's value, write "keep". To leave an item unmarked, write "not marked".
- "Program now" is the placeholder in version 0.6.0. It is **not a recommendation**.
- Part 1 values are entered without changing the program (see part 5). Part 2 values are fixed in the
  program: a different figure needs a software change, a new version, and new tests. Part 3 lists are
  edited at the instructor station.
- The source file of each value is given so that the supplier can check it.

Model Course 1.07 Part E, appendix 6, has a sample checklist scored 3, 2 or 1 per task with a sample
pass of 21 out of 30 (`docs/SYLLABUS-MATRIX.md`, section 4). It is a sample: the simulator does not
apply it.

---

## Part 1. Values the institute can set without a software change

Source: `src/train/session.ts`, `PLACEHOLDER_SCORING` and `SETUP_LIMITS`; for the six ROC exercises
(1d), `src/roc/evaluate.ts`, `ROC_PLACEHOLDERS`. Station: EXERCISES, "Scoring settings
(placeholders)". Profile: the `scoring` block (part 5).

### 1a. Pass mark, answer tolerances and points

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M1 | Pass mark | Percentage of the points needed to pass. With none, results show no pass or fail | Every marked exercise 1 to 33; the six ROC exercises; an examination total (a pass needs every part finished and the pass mark over all parts: `src/train/marking.ts`, `examTotal`) | none (no pass or fail shown) | |
| M2 | CPA tolerance | Largest error of a CPA answer | 1, 3, 25 (two answers), 26, 28, 31; manual plotting 12 to 21 | 0.5 NM | |
| M3 | TCPA tolerance | Largest error of a TCPA answer | 1, 25, 26, 31; 12 to 21 | 2 min | |
| M4 | Course tolerance | Largest error of a target's course | 1, 2, 3, 7 (two answers); 12 to 21 | 7° | |
| M5 | Speed tolerance | Largest error of a target's speed | 2; 12 to 21 | 1.5 kn | |
| M6 | Range tolerance | Largest error of a range answer. Also used, in minutes of arc, for own latitude in exercise 23, and for longitude as M6 ÷ cos 18.9° (0.53' now) | 5 (bow crossing range), 11, 23 (range, latitude, longitude), 31 | 0.5 NM | |
| M7 | Gyro error tolerance | Largest error of the gyro error answer | 8 | 1° | |
| M8 | Drift / log tolerance | Largest error of a drift or tidal rate answer | 7 (drift), 26 (rate), 33 (two rates) | 0.7 kn | |
| M9 | Set tolerance | Largest error of a set answer | 7, 26, 33 (two sets) | 15° | |
| M10 | Radar bearing / course to steer tolerance | Largest error of a radar bearing or a course to steer | 10, 11, 23, 24, 27, 31, 33 (every course to steer: 10, 24, 27, 33) | 3° | |
| M11 | Points per question | Points for each number or choice item answered right | Every number and choice item in 1 to 33; ROC number and choice items | 10 | |
| M12 | Points per action | Points for each action seen done | Every action item in 1 to 33; ROC blind pilotage "reached the last waypoint" | 10 | |
| M13 | Points per safety outcome | Points for each outcome judged at the end, and for "Finished within the time allowed" | Every outcome item in 1 to 33; every timed exercise; ROC outcome items | 20 | |
| M14 | Substantial turn | Rule 8(b): smallest turn that counts as readily apparent | 6, 9, 25, 26, 32 (`judgeAction`). Not the ROC exercises (see M64) | 30° | |
| M15 | Substantial speed cut | Rule 8(b): speed brought to this share or less of the starting speed counts as readily apparent. Entered as a fraction cut: 0.5 means speed to 50% | As M14 | 0.5 (speed to 50%) | |

### 1b. Exercise 22, switching on and setting up

Source: `src/train/session.ts`, `SETUP_LIMITS`; used in `src/train/radar-exercises.ts`.

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M16 | Lightest speckle | Least noise speckle (0 none to 1 the whole picture) that counts as "a light, even speckle" | 22 | 0.02 | |
| M17 | Heaviest speckle | Most noise speckle that still counts as light | 22 | 0.25 | |
| M18 | Tuning tolerance | Largest difference from the best tuning, 0 to 100 scale | 22 | 6 | |
| M19 | Least brilliance | Brilliance at or above which the picture counts as visible (10 to 100) | 22 | 40 | |
| M20 | Sea / rain at zero up to | SEA and RAIN settings at or below this count as zero | 22 | 5 | |

### 1c. Time allowed for each exercise

Source: `src/train/session.ts`, `timeLimitMin`. A time limit adds one marked item, "Finished within
the time allowed", worth M13. It is exercise time and stops while paused. Blank: no limit, or the
exercise's own. Time limits are **not offered for the six ROC exercises** (`docs/INSTRUCTOR-MANUAL.md`,
section 9c). The ROC heavy traffic exercise ends by itself after its own duration (M72), which its
sheet and its record give as the time allowed.

| No. | Exercise (id) | Program now | Institute's value (min) |
|---|---|---|---|
| M21 | 1 Setting up and manual acquisition (`arpa-1`) | none | |
| M22 | 2 True and relative vectors, vector time (`arpa-2`) | none | |
| M23 | 3 Past positions and a target's manoeuvre (`arpa-3`) | none | |
| M24 | 4 Automatic acquisition, guard zones and exclusion areas (`arpa-4`) | none | |
| M25 | 5 CPA/TCPA limits, alarms and bow crossing (`arpa-5`) | none | |
| M26 | 6 Trial manoeuvre (`arpa-6`) | none | |
| M27 | 7 Sea and ground stabilisation in a current (`arpa-7`) | none | |
| M28 | 8 Sensor errors and ARPA limitations (`arpa-8`) | none | |
| M29 | 9 Collision avoidance in restricted visibility (`arpa-9`) | none | |
| M30 | 10 Parallel index navigation and radar map (`radar-10`) | none | |
| M31 | 11 Search and rescue: homing on a SART (`radar-11`) | none | |
| M32 | 12 Manual plotting 01 (`plot-01`) | none | |
| M33 | 13 Manual plotting 02 (`plot-02`) | none | |
| M34 | 14 Manual plotting 03 (`plot-03`) | none | |
| M35 | 15 Manual plotting 04 (`plot-04`) | none | |
| M36 | 16 Manual plotting 05 (`plot-05`) | none | |
| M37 | 17 Manual plotting 06 (`plot-06`) | none | |
| M38 | 18 Manual plotting 07 (`plot-07`) | none | |
| M39 | 19 Manual plotting 08 (`plot-08`) | none | |
| M40 | 20 Manual plotting 09 (`plot-09`) | none | |
| M41 | 21 Manual plotting 10 (`plot-10`) | none | |
| M42 | 22 Switching on and setting up the radar (`radar-22`) | none | |
| M43 | 23 Mumbai: radar fix with the GNSS failed (`radar-23`) | none | |
| M44 | 24 Goa: parallel index approach, anchoring and anchor watch (`radar-24`) | none | |
| M45 | 25 Kochi: collision avoidance in restricted visibility (`radar-25`) | none | |
| M46 | 26 Gulf of Kutch: tidal stream, ground stabilisation, meeting ship (`radar-26`) | none | |
| M47 | 27 Monitoring a planned route on the radar (`radar-27`) | none | |
| M48 | 28 Traffic separation scheme with dense traffic (`radar-28`) | none | |
| M49 | 29 Man overboard, MOB mark, turn back, search pattern (`radar-29`) | none | |
| M50 | 30 Safe speed in restricted visibility (`radar-30`) | none | |
| M51 | 31 Timed test: acquire, assess and report (`arpa-31`) | 8 min (its own: `NAV_LIMITS.timedAcqMin`, `src/train/nav-exercises.ts`) | |
| M52 | 32 A ship that keeps coming (`arpa-32`) | none | |
| M53 | 33 Tidal streams: course to steer from the tidal diamonds (`radar-33`) | none | |

### 1d. The six ROC exercises

Source: `src/roc/evaluate.ts`, `ROC_PLACEHOLDERS` (the starting values, `ROC_LIMITS`);
`src/core/assess.ts`, `PLACEHOLDER_TOLERANCES`; marked in `src/train/roc-score.ts`. Station: the
fields of the scoring settings that begin "ROC". Profile: `scoring.roc` (part 5). The points per item
use M11 to M13. What counts is the **first** check of the answers. An ROC exercise is marked with the
values in force when it starts. Note that these tolerances differ from the ARPA ones above (for
example CPA 0.2 NM here, 0.5 NM in M2).

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M54 | Plot course tolerance | Error of relative and true course | ROC plotting | 3° | |
| M55 | Plot speed tolerance | Error of relative and true speed | ROC plotting | 0.5 kn | |
| M56 | Plot CPA tolerance | Error of the CPA | ROC plotting | 0.2 NM | |
| M57 | Plot TCPA tolerance | Error of the TCPA | ROC plotting | 1.5 min | |
| M58 | Aspect tolerance | Error of the reported aspect | ROC plotting | 5° | |
| M59 | Fix error | Largest distance of a radar fix from the true position | ROC position fixing; ROC set and drift (both fixes) | 0.15 NM | |
| M60 | Least angle of cut | Position lines must cross at this angle or more | ROC position fixing | 30° | |
| M61 | Set tolerance | Error of the set | ROC set and drift | 10° | |
| M62 | Drift tolerance | Error of the drift | ROC set and drift | 0.3 kn | |
| M63 | Pilotage cross-track limit | Largest distance off the planned track | ROC blind pilotage | 0.4 NM | |
| M64 | Least alteration | First alteration counts as large enough at this turn or more. Any change of speed counts too (unlike M15) | ROC heavy traffic | 30° | |
| M65 | Early action: range | The first action is "late" only when the critical ship is closer than this **and** M66 | ROC heavy traffic | 4 NM | |
| M66 | Early action: TCPA | See M65 | ROC heavy traffic | 12 min | |

---

## Part 2. Values fixed in the program (a software change is needed)

These values are not in the scoring settings and not in the institute profile. To use a different
figure, send this form to the supplier. The change makes a new version, which needs new tests and,
for a certified simulator, DNV's view on whether it alters performance (DNV-ST-0033 1.5.3.3).

### 2a. The six ROC exercises: what stays fixed

Sources: `src/roc/evaluate.ts`, `ROC_PLACEHOLDERS`; `src/roc/exercises.ts`; `src/roc/session.ts`;
`src/core/plot.ts`. The tolerances and limits of these exercises, M54 to M66, are in part 1 (1d).

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M67 | Plot straight-line check | Points further than this off a straight line give a warning (no points) | ROC plotting | 0.1 NM | |
| M68 | Safe passing distance | Risk of collision exists when the CPA is under this and the range closes; every ship must pass at this or more | All six ROC exercises (plotting: risk answer; heavy traffic: "every ship passed at a safe distance" and the critical ship) | 1.0 NM | |
| M69 | Clearing range margin | Clearing range needed = distance from the object to the shoal + shoal radius + this | ROC clearing range | 0.3 NM | |
| M70 | Echo matching | An EBL and VRM reading is matched to an echo within 3° of bearing or 0.15 NM, whichever is larger | Every ROC observation | 3° / 0.15 NM | |
| M71 | End of the channel | The last waypoint counts as reached within this distance | ROC blind pilotage | 0.3 NM | |
| M72 | Heavy traffic duration | The exercise ends by itself after this time. The ROC sheet prints it, and the record keeps it, as the time allowed; it is not a marked item | ROC heavy traffic | 40 min | |
| M73 | Significant first action | The first action is the first course change of this much or more, or speed change of this much or more | ROC heavy traffic | 5° / 2 kn | |
| M74 | Observation interval (guidance) | Suggested time between observations; not marked | ROC plotting 6, fixing 1, set and drift 15, clearing 1, pilotage 1, traffic 6 | as listed (min) | |
| M75 | Steady bearing | Bearing change at or below this gives "constant bearing, decreasing range" (advice only) | ROC plotting (`src/core/plot.ts`) | 1.0° | |

### 2b. Manual plotting exercises 12 to 21 (the 80% rule)

Source: `src/train/plotting-exercises.ts`, `PLOT_RULES`; `src/core/assess.ts`, `requiredCpaScore`.
The form follows the Learnmarine radar plotting trainer that the academy supplied as a reference.
These are that trainer's figures, not the academy's marking scheme.

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M76 | Required CPA | Passing distance every target must achieve | 12 to 21 | 1 NM | |
| M77 | Manoeuvre time | The first change of course or speed must not come before this | 12 to 21 | 12 min | |
| M78 | Least result | Result = achieved CPA to the closest vessel as a percentage of M76. Closer than required scores the fraction achieved (0.87 NM: 87%); wider loses half as much (1.3 NM: 85%); rounded down. The result must reach this, and every target must be past | 12 to 21 | 80% | |
| M79 | Own ship rate of turn | Fixed turn rate of own ship in these exercises | 12 to 21 | 30°/min | |
| M80 | Own ship speed change | Fixed rate of speed change | 12 to 21 | 3 kn/min | |
| M81 | Turn to port | A turn of this much or more to port fails "No turn to port" | 12 to 21 | 5° | |

### 2c. Passing distance of each exercise

Source: `safeNm` of each exercise in `src/train/arpa-exercises.ts`, `radar-exercises.ts`,
`port-exercises.ts`, `nav-exercises.ts`. Marked: used by an outcome "every vessel passed at ... or
more", and it decides which vessels Rule 19(d) is checked against. Sheet only: printed on the exercise
sheet as "safe passing distance", used in the instructor's attention flags and evidence, not marked.
Each figure is written once: the marked outcome judges with the exercise's own `safeNm`
(`src/train/session.ts`, `safePassingTask`), and its wording and the briefing take the same figure
from where it is written (the name in brackets where it is not in the exercise itself).

| No. | Exercise | Use | Program now | Institute's value |
|---|---|---|---|---|
| M82 | 1 | Sheet only | 1 NM | |
| M83 | 2 | Sheet only | 1 NM | |
| M84 | 3 | Sheet only | 1 NM | |
| M85 | 4 | Sheet only | 0.5 NM | |
| M86 | 5 | Sheet only | 2 NM | |
| M87 | 6 | Marked (every ship at 2 NM; Rule 8 threats; the smallest alteration asked for clears every ship by it; `TRIAL_SAFE_NM`) | 2 NM | |
| M88 | 7 | Sheet only | 1 NM | |
| M89 | 8 | Sheet only | 0.5 NM | |
| M90 | 9 | Marked (every ship at 2 NM; Rule 19(d) threats; `FOG_SAFE_NM`) | 2 NM | |
| M91 | 10 | Sheet only | 0.5 NM | |
| M92 | 11 | Sheet only | 0.2 NM | |
| M93 | 22 | Sheet only | 1 NM | |
| M94 | 23 | Sheet only | 1 NM | |
| M95 | 24 | Sheet only | 0.5 NM | |
| M96 | 25 | Marked (every vessel at 1 NM; Rule 19(d) threats; `KOCHI_SAFE_NM`) | 1 NM | |
| M97 | 26 | Marked (every vessel at 1 NM; Rule 8 threats; `KUTCH_SAFE_NM`) | 1 NM | |
| M98 | 27 | Sheet only | 0.5 NM | |
| M99 | 28 | Marked (every vessel at 0.5 NM; `NAV_LIMITS.tssSafeNm`) | 0.5 NM | |
| M100 | 29 | Sheet only | 0.2 NM | |
| M101 | 30 | Marked (every vessel at 0.5 NM; `NAV_LIMITS.fogSafeNm`) | 0.5 NM | |
| M102 | 31 | Sheet only | 1 NM | |
| M103 | 32 | Marked (every vessel at 1 NM; `NAV_LIMITS.keepsComingSafeNm`) | 1 NM | |
| M104 | 33 | Marked (every vessel at 0.5 NM; `NAV_LIMITS.tideSafeNm`) | 0.5 NM | |

Exercises 12 to 21 use M76.

### 2d. Limits inside single exercises

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M105 | Limits to be set | The action "Limits set to CPA 2.0 NM and TCPA 20 min" needs exactly these | 5 | 2.0 NM / 20 min | |
| M106 | Smallest alteration answer | Worked in 10° steps; answer accepted within this | 6 | ±10° | |
| M107 | Wrong-input thresholds | The answer "which input is wrong" counts the gyro as wrong above this, the log above this | 8 | 0.5° / 0.3 kn | |
| M108 | Track kept | Largest distance off the track until past the light | 10 | 0.25 NM | |
| M109 | Index line accepted | The parallel index line counts as set within this of the planned line | 10, 24 | 2° / 0.1 NM | |
| M110 | SART closed | Closest approach to the survival craft, at this speed or less | 11 | 0.5 NM at 6 kn | |
| M111 | Range scale for set-up | The picture must be judged on this scale | 22 | 12 NM | |
| M112 | Distance off the land | Own ship must stay this far off the land all the time | 23 | 1 NM | |
| M113 | VRM range answer | Tolerance of the range of Mormugao Point from the anchor position | 24 | ±0.1 NM | |
| M114 | Approach track | Largest distance off the planned track while under way | 24 | 0.25 NM | |
| M115 | Anchor position | The anchor must be let go within this of the planned position | 24 | 0.3 NM | |
| M116 | Route kept | Largest distance off the leg being sailed (`NAV_LIMITS.routeXteNm`) | 27 | 0.25 NM | |
| M117 | Separation zone / against the flow | Most time in all in the zone or against the flow (`tssGraceSec`); with the flow for more than 60 s is also needed | 28 | 30 s | |
| M118 | With / against the flow | Course within this of the flow counts as with it; this much or more counts as against it (`src/core/tss.ts`, `TSS_LIMITS`) | 28 | 45° / 135° | |
| M119 | MOB key | Pressed not more than this after the report (`mobKeySec`) | 29 | 30 s | |
| M120 | Back at the person | Closest approach after the turn back, at this speed or less (`mobCloseNm`, `mobSpeedKn`) | 29 | 0.1 NM at 5 kn | |
| M121 | Reciprocal course answer | Tolerance of the course to steady on | 29 | ±2° | |
| M122 | Search pattern laid | A route or pattern with at least this many waypoints | 29 | 5 | |
| M123 | Safe speed | Speed over the ground to come down to, within this time of the visibility closing at 3 min (`safeSpeedKn`, `safeSpeedByMin`) | 30 | 8 kn within 8 min | |
| M124 | Acting again | After Ship K first comes back: a further alteration of this much, or speed to this share or less, within this time; not needed if she never comes within twice M103 (`againTurnDeg`, `againSpeedShare`, `againWithinMin`) | 32 | 20° / 60% / 6 min | |
| M125 | Tidal track kept | Largest distance off the track to the buoy (`tideXteNm`) | 33 | 0.4 NM | |
| M126 | Height of tide answer | Tolerance (`tideHeightTolM`) | 33 | ±0.3 m | |
| M127 | Stream check time | The stream "now" is asked after this much of the passage (`streamCheckSec`) | 33 | 25 min | |

### 2e. Rules that apply to every exercise

| No. | Value | What it measures | Exercises that use it | Program now | Institute's value |
|---|---|---|---|---|---|
| M128 | First manoeuvre | Own ship's first manoeuvre is the first ordered course change of this much, or speed change of this much (`src/train/session.ts`). It sets the time of action (M77) and the moment Rule 19(d) threats are taken | 1 to 33 | 5° / 1 kn | |
| M129 | Rule 19(d) check | Applied only when the turn is this much or more | 9, 25 (and any exercise with a visibility set: 6, 26, 32) | 5° | |
| M130 | No relative motion | A ship with less relative speed than this is left out when "the closest ship" is asked (`src/train/arpa-exercises.ts`, `NO_RELATIVE_MOTION_KN`) | 1, 2, 9 | 0.5 kn | |
| M131 | Left behind | A target counts as left behind once more than this away, for "coming back" (`RETURN_OPEN_NM`) | 29 | 0.25 NM | |
| M132 | Head-on sector | Rule 14 "end-on or nearly end-on": this either side of the bow (`src/core/colreg.ts`) | ROC plotting (situation answer); ROC heavy traffic notes | 6° | |
| M133 | Overtaking sector | Rule 13: more than this abaft the beam | As M132 | 22.5° | |
| M134 | No aspect | A target slower than this has no aspect (`src/core/plot.ts`, `ASPECT_MIN_SPEED_KN`) | ROC plotting | 0.3 kn | |
| M135 | Decision against the record | The station asks for a written reason when "Competent" is given with a safety outcome failed, a NOW flag, a score below the pass mark, or more No than Yes ticks; or "Not yet competent" with nothing against (`src/train/assess.ts`). Rules, not figures | Every recorded exercise | the four tests | |
| M136 | Records kept on a station | Newest records with replay, then older ones in short (`src/train/store.ts`, `MAX_RECORDS`, `MAX_ARCHIVE`) | All | 60 / 300 | |
| M137 | Whistle key: blast lengths | How the blasts of a ship control unit's whistle button are read as a signal of rules 34 and 35: a short blast lasts up to the first figure, a prolonged one between the second and third, a press shorter than the fourth is ignored, and the signal ends after the fifth of silence (`src/core/signals.ts`, `BLAST_TIMING`). Rule 32 gives "about one second" for a short blast and "from four to six seconds" for a prolonged one; the 2 s, 0.15 s and 3 s are the program's own. The signal read counts where an exercise marks one | 32 (five short blasts); written in the record in every exercise | short ≤ 2 s; prolonged 4–6 s; ignored < 0.15 s; ends after 3 s | |

---

## Part 3. Lists the institute edits at the instructor station

These are not points or tolerances, but they set what is assessed. They are kept on the station, not
in the institute profile.

### 3a. Observation checklist

Station, CLASSROOM, "Observe", "Checklist items": one item a line; a standard may follow as
`item :: what Yes looks like :: what No looks like`. Ticked Yes or No by the instructor; no points.
The twelve items are a proposal, not from a syllabus (`src/train/marking.ts`,
`DEFAULT_OBSERVATION_ITEMS`; standards in `src/train/assess.ts`, `OBSERVATION_STANDARDS`).

| No. | Item now | Institute's item (or "keep", "delete") |
|---|---|---|
| M137 | Radar set up before use: range scale, gain, clutter and tuning checked | |
| M138 | Range scale changed to suit the situation, with a look at long range at intervals | |
| M139 | Targets plotted or acquired in good time | |
| M140 | ARPA data checked against the radar picture before it was used | |
| M141 | Risk of collision judged from the information available | |
| M142 | Action taken early, large enough to be seen, and in line with the collision regulations | |
| M143 | Effect of the action checked until the other vessel was past and clear | |
| M144 | Position monitored by radar | |
| M145 | Alerts understood and dealt with, not only acknowledged | |
| M146 | Reports to the master or the bridge team clear and in time | |
| M147 | Worked as a team: tasks shared and cross-checked | |
| M148 | Limits of the radar and the ARPA kept in mind: delays, errors, lost targets | |
| | Further items of the institute | |

### 3b. Examinations and class limits

| No. | Value | Where | Program now | Institute's value |
|---|---|---|---|---|
| M149 | Parts of the ROC practical examination | Station, EXERCISES, Examinations (`DEFAULT_EXAMS`) | 22, ROC plotting, 13, 15, ROC position fixing, 10 (a proposal) | |
| M150 | Parts of the ARPA practical examination | As M149 | 22, 23, 24, 1, 5 (a proposal: one or more parts for each demonstration item of DGS Circular 5/2004) | |
| M151 | Students per display | Station, BATCHES | 2 (1 to 4 allowed) | |
| M152 | Hours per pair at a display | Station, BATCHES | not set | |
| M153 | Changeover at the controls | Station, BATCHES, "Change over at the controls every ... minutes" | not set (by hand) | |

---

## Part 4. Placeholders that are not marking values

For completeness only; not counted above. They affect what the trainee sees, not the marks, and are
for the instructor review (`16-INSTRUCTOR-REVIEW-WORKBOOK.md`) or the supplier.

- Instructor attention flags: `src/train/attention.ts`, `ATTENTION_LIMITS` (safe distance 0.5 NM when
  none given, urgent 6 min, tracked by 12 min, land 0.3 NM, alarm 60 s, route 0.3 NM, idle 180 s,
  paused 180 s, time left 120 s, gain 15, clutter 85). "They take no part in the marking."
- ARPA behaviour: `src/arpa/config.ts`, `ARPA_PLACEHOLDERS` (workbook section D).
- Ship and sea models: `src/core/seaway.ts`, `src/core/waves.ts`, `src/core/shipmodel.ts`.
- Classroom server accounts: `server/server.mjs`, `ACCOUNT_RULES` (login 12 h, 5 failures, 15 min).

---

## Part 5. How the filled values are entered

### 5a. Through the institute profile (recommended)

The profile is a JSON file set once at installation (`docs/INSTITUTE-PROFILE.md`;
`src/train/institute.ts`). Put it on the classroom server as `data/institute.json`, or build the
single page with `INSTITUTE=path/to/institute.json npm run build`. Its `scoring` block becomes the
starting scoring settings of a new station, and the values that the station's reset button returns to.

| Form rows | JSON key in `scoring` | Rule |
|---|---|---|
| M1 | `passPercent` | 0 to 100, or `null` for no pass or fail |
| M2 | `tol.cpaNm` | number, 0 or more |
| M3 | `tol.tcpaMin` | as above |
| M4 | `tol.courseDeg` | as above |
| M5 | `tol.speedKn` | as above |
| M6 | `tol.rangeNm` | as above |
| M7 | `tol.errorDeg` | as above |
| M8 | `tol.errorKn` | as above |
| M9 | `tol.setDeg` | as above |
| M10 | `tol.bearingDeg` | as above |
| M11 | `points.question` | as above |
| M12 | `points.action` | as above |
| M13 | `points.safety` | as above |
| M14 | `substantialTurnDeg` | as above |
| M15 | `substantialSpeedCut` | as above; 0.5 means speed to 50% |
| M16 | `setup.speckleMin` | as above |
| M17 | `setup.speckleMax` | as above |
| M18 | `setup.tuningTol` | as above |
| M19 | `setup.minBrilliance` | as above |
| M20 | `setup.clutterZero` | as above |
| M21 to M53 | `timeLimits."<exercise id>"` (the id in brackets in 1c) | minutes, more than 0, or `null` |
| M54 | `roc.plotCourseDeg` | number, 0 or more |
| M55 | `roc.plotSpeedKn` | as above |
| M56 | `roc.plotCpaNm` | as above |
| M57 | `roc.plotTcpaMin` | as above |
| M58 | `roc.aspectToleranceDeg` | as above |
| M59 | `roc.fixErrorNm` | as above |
| M60 | `roc.minAngleOfCut` | as above |
| M61 | `roc.setToleranceDeg` | as above |
| M62 | `roc.driftToleranceKn` | as above |
| M63 | `roc.pilotageXteLimitNm` | as above |
| M64 | `roc.minAlterationDeg` | as above |
| M65 | `roc.minActionRangeNm` | as above |
| M66 | `roc.minActionTcpaMin` | as above |

The shape of the block (the names in angle brackets are the form rows; write the institute's numbers
in their place):

```
"scoring": {
  "passPercent": <M1>,
  "tol":    { "cpaNm": <M2>, "tcpaMin": <M3>, "courseDeg": <M4>, "speedKn": <M5>, "rangeNm": <M6>,
              "errorDeg": <M7>, "errorKn": <M8>, "setDeg": <M9>, "bearingDeg": <M10> },
  "points": { "question": <M11>, "action": <M12>, "safety": <M13> },
  "substantialTurnDeg": <M14>,
  "substantialSpeedCut": <M15>,
  "setup":  { "speckleMin": <M16>, "speckleMax": <M17>, "tuningTol": <M18>, "minBrilliance": <M19>, "clutterZero": <M20> },
  "roc":    { "plotCourseDeg": <M54>, "plotSpeedKn": <M55>, "plotCpaNm": <M56>, "plotTcpaMin": <M57>,
              "aspectToleranceDeg": <M58>, "fixErrorNm": <M59>, "minAngleOfCut": <M60>, "setToleranceDeg": <M61>,
              "driftToleranceKn": <M62>, "pilotageXteLimitNm": <M63>, "minAlterationDeg": <M64>,
              "minActionRangeNm": <M65>, "minActionTcpaMin": <M66> },
  "timeLimits": { "arpa-31": <M51> }
}
```

- Any part left out keeps the placeholder.
- A profile with any error (unknown key, negative number, pass mark over 100) is refused **as a
  whole**. The header then shows "INSTITUTE PROFILE NOT USED"; holding the mouse over it lists the
  errors. Check the header after installing.
- A station that already has saved scoring settings keeps them. After installing the profile, press
  "Reset to the starting values" (called "Reset to placeholders" before version 0.7.0) under Scoring settings: it loads the profile's values (`defaultScoring`,
  `src/train/institute.ts`). Settings saved before the ROC limits (M54 to M66) could be set take
  those from the profile without a reset.
- The station sends its scoring settings to every display every few seconds
  (`docs/INSTRUCTOR-MANUAL.md`, section 1).
- Each record keeps the criteria in force on its day, so a later change does not alter old results
  (`docs/INSTRUCTOR-MANUAL.md`, section 8a).

### 5b. At the instructor station

Station, EXERCISES, "Scoring settings (placeholders)"; press "Save scoring". It applies to exercises
started from then on. Field labels: M1 "Pass mark % (blank = none)"; M2 "CPA tolerance (NM)"; M3
"TCPA tolerance (min)"; M4 "Course tolerance (°)"; M5 "Speed tolerance (kn)"; M6 "Range tolerance
(NM)"; M7 "Gyro error tolerance (°)"; M8 "Drift / log tolerance (kn)"; M9 "Set tolerance (°)"; M10
"Radar bearing / course to steer tolerance (°)"; M11 to M13 "Points per question / action / safety
outcome"; M14 "Substantial turn (°)"; M15 "Substantial speed cut (0-1)"; M16 to M20 "Set-up: ...".
Time limits (M21 to M53): "Time limit for the exercise", "Minutes allowed", "Set this time limit".
ROC (M54 to M66): "ROC plot: course tolerance (°)", "ROC plot: speed tolerance (kn)", "ROC plot: CPA
tolerance (NM)", "ROC plot: TCPA tolerance (min)", "ROC plot: aspect tolerance (°)", "ROC fix:
largest error (NM)", "ROC fix: least angle of cut (°)", "ROC set and drift: set tolerance (°)", "ROC
set and drift: drift tolerance (kn)", "ROC pilotage: cross-track limit (NM)", "ROC traffic: least
alteration (°)", "ROC traffic: early action, range (NM)", "ROC traffic: early action, TCPA (min)".
Part 3 lists: see each row.

### 5c. Only by a software change

All of part 2 (M67 to M137). The profile has no keys for them and the station has no fields for them.
The six ROC exercises' fixed values (M67 to M75) are among these; their tolerances and limits (M54
to M66) are not.

---

## Part 6. Points to settle with the supplier (found while preparing this form)

1. Settled on 11 Dec 2026: the ROC tolerances and limits (M54 to M66) are now set by the institute at
   the station or in the profile (`scoring.roc`), like the ARPA ones. The ROC plotting and ARPA
   tolerances still start at different placeholders (CPA 0.2 NM against 0.5 NM, course 3° against
   7°): the institute sets both.
2. "Large enough" differs: ROC heavy traffic counts any change of speed (M64); the other exercises
   need the speed brought to 50% (M15). The first action is also detected differently (5° or 2 kn
   in ROC, M73; 5° or 1 kn elsewhere, M128).
3. Settled on 11 Dec 2026: every course to steer (exercises 10, 24, 27 and 33) uses M10, and the
   instructor manual (section 9) lists every exercise that uses M10: 10, 11, 23, 24, 27, 31 and 33.
4. Settled on 11 Dec 2026: the record of the ROC heavy traffic exercise keeps its 40 min as the time
   allowed, as its sheet prints it (`src/train/roc-score.ts`, `rocCriteriaSnapshot`). The 40 min is
   still not a marked item.
5. The station's button "Reset to the starting values" (called "Reset to placeholders" before version 0.7.0) loads the institute profile's values when one is
   installed, not the placeholders.
6. Settled on 11 Dec 2026: the passing distance of each exercise is written once (part 2c).

---

## Approval

The institute's marking scheme above was set by the institute. It is not set or recommended by the
supplier of the simulator. It is the institute's own scheme for its approved course.

| | Prepared by | Approved by (head of department) | Approved by (principal) |
|---|---|---|---|
| Name | | | |
| Position | | | |
| Signature | | | |
| Date | | | |

Course approval reference (the institute's own): ______________________________________

Entered into the simulator on ______________ by ______________, by: [ ] institute profile
[ ] station scoring settings. Version shown at the foot of the screen: ______________.

Software change requested for part 2 rows: ______________________________________
