# Evaluation criteria and pass marks: ROC and ARPA courses

| | |
|---|---|
| Title | Procedure for evaluation and criteria for passing: Radar Observer (ROC) and ARPA courses |
| Institute | [Institute name] |
| Document no. | RSIM-EC-13 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT — for review and approval by the institute |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

**Read this first.** This is the "procedure for evaluation, criteria for passing" section of the
course application (DGS Order 05/2016, Annexure III, item 24), in draft. It is written around the
marking scheme form, `docs/certification/17-MARKING-SCHEME-FORM.md`. The row numbers M1 to M153
refer to that form.

- **Every pass mark, tolerance and time limit is the institute's to set.** Each one is shown as a
  box: **[institute to set]**.
- Where the simulator holds a value now, it is shown as "program placeholder, not a
  recommendation". It is not from any syllabus, circular or approved marking scheme. Nobody has
  reviewed it. It must not be copied into this document as the institute's value without the
  institute deciding so.
- The project read no pass mark or accuracy limit for these courses in any document. Model Course
  1.07, Part E, appendix 6, has a sample checklist scored 3, 2 or 1 per task with a sample pass of
  21 out of 30. It is a sample. The institute may use it or not.
- The simulator is a training tool. It is not certified and not fit for navigation.

How the parts are run: `03-ASSESSMENT-PROCEDURE.md`. Questions: `04-QUESTION-BANK.md`.

## 1. The rule above all others

**The assessor's decision is the prime criterion.** STCW Code A-I/12, paragraph 8: the assessor
must be satisfied that the task was done safely and effectively. Scores from the simulator, and the
marks of the written test, are evidence for that decision. They do not make it.

- A candidate may reach every pass mark and still be found not yet competent, for example for an
  unsafe action the marking did not catch. The assessor writes the reason.
- A candidate may fall short of a pass mark in the simulator's score and still be found competent,
  for example when a fault or a placeholder tolerance, not the candidate, caused the shortfall. The
  assessor writes the reason. The simulator asks for a reason whenever a decision goes against the
  evidence in the record (M135).
- Scoring is used with caution until the institute has validated it (STCW A-I/12, 8.5).

## 2. How the simulator scores, and what the institute sets

| Form row | What | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|
| M1 | Pass mark of a simulator exercise, and of an examination total (percentage of the points) | [institute to set] % | none: no pass or fail shown |
| M11 | Points for each number or choice answered right | [institute to set] | 10 |
| M12 | Points for each action seen done | [institute to set] | 10 |
| M13 | Points for each safety outcome, and for "Finished within the time allowed" | [institute to set] | 20 |
| M21 to M53 | Time allowed for each exercise | [institute to set] min, for each exercise used | none, except exercise 31: 8 min |

An examination counts as passed on the score only when every part is finished and the pass mark is
reached over all parts (M1; `src/train/marking.ts`, `examTotal`).

Values in part 1 of the form (M1 to M66) are entered at the station or in the institute profile.
This includes every tolerance and limit of the six ROC exercises (M54 to M66). Values in part 2
(M67 to M136) are fixed in the program. A different figure needs a software change and a new
version.

## 3. ARPA course

### 3.1 Part A1: objective (theory) test

| What is assessed | Criterion | Institute's value |
|---|---|---|
| Knowledge of radar principles, picture interpretation, plotting, ARPA acquisition, tracking, vectors, trial manoeuvre, alarms, AIS on radar, errors and over-reliance, and the collision regulations with radar (Circular 5/2004 topics; STCW A-II/1, column 2) | Answers right against the key | Number of questions: [institute to set]; time: [institute to set] min; pass mark: [institute to set] % |

Program placeholder: none (the test is outside the simulator).

### 3.2 Part A2: manual plotting test

Exercises 12 to 21 (the institute chooses which; `02-ARPA-COURSE-MANUAL.md` section 10 proposes one of 13, 15, 17, 19, 20, 21).

| What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| Target's CPA from the plot | Within tolerance of the true value | M2 | [institute to set] NM | 0.5 NM |
| Target's TCPA | Within tolerance | M3 | [institute to set] min | 2 min |
| Target's true course | Within tolerance | M4 | [institute to set] ° | 7° |
| Target's true speed | Within tolerance | M5 | [institute to set] kn | 1.5 kn |
| Passing distance required of every target | Required CPA | M76 | [institute to set] NM | 1 NM |
| Time of the first manoeuvre | Not before this time | M77 | [institute to set] min | 12 min |
| Result of the manoeuvre | Achieved CPA as a percentage of the required CPA reaches this, and every target is past | M78 | [institute to set] % | 80% |
| No turn to port | A turn to port of this much or more fails the item | M81 | [institute to set] ° | 5° |
| First manoeuvre detected | Course change or speed change of this much | M128 | [institute to set] ° / kn | 5° / 1 kn |
| Pass mark of each plotting exercise | Percentage of points | M1 | [institute to set] % | none |

Assessed by the assessor, not by the simulator: the plot itself (neat, observations at regular
intervals, lines drawn correctly), aspect, the effect of own ship's manoeuvre on the CPA.

Note: M76 to M81 are the figures of the reference plotting trainer the institute supplied, used by
the program. They are not the institute's marking scheme.

### 3.3 Part A3: simulator demonstration

Each item is assessed on the exercises the institute places in the ARPA practical examination
(`03-ASSESSMENT-PROCEDURE.md`, section 8). Rows show the criteria of the exercises that cover each
Circular 5/2004 item.

#### Display set-up (exercise 22)

| What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| Range scale used to judge the picture | Picture judged on this scale | M111 | [institute to set] NM | 12 NM |
| Gain | Noise speckle between the lightest and heaviest that count as light and even | M16, M17 | [institute to set] / [institute to set] | 0.02 / 0.25 |
| Tuning | Within this of the best tuning (0 to 100 scale) | M18 | [institute to set] | 6 |
| Brilliance | At or above this (10 to 100) | M19 | [institute to set] | 40 |
| Sea and rain clutter at zero when not needed | At or below this counts as zero | M20 | [institute to set] | 5 |
| Use of the controls in the right order; performance monitor | Assessor's judgement, with the observation checklist | M137 | Yes / No | — |

#### Plotting own ship's position (exercise 23; ROC position fixing as in 4.3)

The syllabus matrix also lists exercises 27 (route kept, M116: program placeholder 0.25 NM, not a recommendation) and 33 (tidal track kept, M125: program placeholder 0.4 NM, not a recommendation). Institute's values: [institute to set].

| What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| Range of the reference point | Within tolerance | M6 | [institute to set] NM | 0.5 NM |
| Bearing of the reference point | Within tolerance | M10 | [institute to set] ° | 3° |
| Own latitude and longitude | Latitude within M6 in minutes of arc; longitude within M6 ÷ cos 18.9° | M6 | [institute to set] | 0.5' / 0.53' |
| Distance off the land | At least this off all the time | M112 | [institute to set] NM | 1 NM |

#### Parallel indexing (exercises 10 and 24)

| What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| Index line set | Within this of the planned line | M109 | [institute to set] ° / NM | 2° / 0.1 NM |
| Course to steer | Within tolerance | M10 | [institute to set] ° | 3° |
| Track kept (10) | Not more than this off the track until past the light | M108 | [institute to set] NM | 0.25 NM |
| Track kept on the approach (24) | Not more than this off the track | M114 | [institute to set] NM | 0.25 NM |
| VRM range from the anchor position (24) | Within tolerance | M113 | [institute to set] NM | 0.1 NM |
| Anchor position (24) | Let go within this of the planned position | M115 | [institute to set] NM | 0.3 NM |
| Anchor watch set, its alarm acknowledged (24) | Action seen done | M12 | points: [institute to set] | 10 |

#### Target information from the ARPA (exercises 1, 2, 5, 26, 31)

| What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| CPA | Within tolerance | M2 | [institute to set] NM | 0.5 NM |
| TCPA | Within tolerance | M3 | [institute to set] min | 2 min |
| Target's course | Within tolerance | M4 | [institute to set] ° | 7° |
| Target's speed | Within tolerance | M5 | [institute to set] kn | 1.5 kn |
| Bow crossing range (5) | Within tolerance | M6 | [institute to set] NM | 0.5 NM |
| CPA and TCPA limits set (5) | Exactly these limits | M105 | [institute to set] NM / min | 2.0 NM / 20 min |
| Set and rate of the stream (26) | Within tolerance | M9, M8 | [institute to set] ° / kn | 15° / 0.7 kn |
| Targets tracked; both vector modes used; ground reference chosen (1, 2, 26) | Action seen done | M12 | points: [institute to set] | 10 |
| Every vessel passed at a safe distance (26) | At this or more | M97 | [institute to set] NM | 1 NM |
| All six ships tracked, CPA, TCPA, bearing and range reported within the time (31) | As above, and finished within the time allowed | M2, M3, M6, M51 | as above; time [institute to set] min | as above; 8 min |

#### Further ARPA parts, if the institute includes them

| What is assessed | Exercises | Form rows | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| Rule 8: a turn large enough to be readily apparent | 6, 9, 25, 26, 32 | M14 | [institute to set] ° | 30° |
| Rule 8: a speed reduction large enough | as above | M15 | [institute to set] (share of starting speed) | 0.5 (to 50%) |
| Rule 19(d) checked when the turn is at least | 9, 25 | M129 | [institute to set] ° | 5° |
| Every ship passed at a safe distance | 6; 9; 25 | M87; M90; M96 | [institute to set] NM each | 2 NM; 2 NM; 1 NM |
| Smallest alteration that clears every ship (trial manoeuvre) | 6 | M106 | [institute to set] ° | ±10° |
| Gyro error found; wrong input named | 8 | M7; M107 | [institute to set] °; [institute to set] ° / kn | 1°; 0.5° / 0.3 kn |

Assessed by the assessor, not by the simulator: the timing of avoiding action (outside the plotting
exercises), resuming course and speed after the danger has passed, communication, manoeuvring
signals, AIS use (no exercise marks AIS), PPC and PAD (built, not marked).

### 3.4 Part A4: oral on ARPA operation and the collision regulations

| What is assessed | Criterion | Institute's value |
|---|---|---|
| ARPA operation: set-up, acquisition, tracking and its delays, vectors, trial manoeuvre, alarms, system tests, errors, over-reliance | The answer gives the substance of the model answer points (`04-QUESTION-BANK.md`, part 2), and follow-up answers show understanding, not recall only | Number of questions: [institute to set]; scale: [institute to set]; pass: [institute to set] |
| The collision regulations, Rules 5 to 8 and 13 to 19, with radar | As above. Any answer that would lead to an unsafe action (for example a turn to port for a vessel forward of the beam detected by radar alone in restricted visibility) is [institute to decide: a fail of the oral] | As above |

Program placeholder: none (the oral is outside the simulator).

## 4. ROC course

### 4.1 Part R1: objective (theory) test [institute to confirm that the ROC course has one]

| What is assessed | Criterion | Institute's value |
|---|---|---|
| Radar principles and controls, picture interpretation and false echoes, plotting and relative motion, radar navigation (fixing, parallel indexing, set and drift), the collision regulations with radar | Answers right against the key | Number of questions: [institute to set]; time: [institute to set] min; pass mark: [institute to set] % |

### 4.2 Part R2: manual plotting test (ROC plotting exercise; exercises 12 to 21 as in 3.2)

| What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|
| Relative and true course | Within tolerance | M54 | [institute to set] ° | 3° |
| Relative and true speed | Within tolerance | M55 | [institute to set] kn | 0.5 kn |
| CPA | Within tolerance | M56 | [institute to set] NM | 0.2 NM |
| TCPA | Within tolerance | M57 | [institute to set] min | 1.5 min |
| Aspect | Within tolerance | M58 | [institute to set] ° | 5° |
| Risk of collision | Risk exists when the CPA is under this and the range closes | M68 | [institute to set] NM | 1.0 NM |
| Situation (Rules 13 to 15) | Head-on sector; overtaking sector | M132, M133 | [institute to set] ° / ° | 6° / 22.5° |
| Plot straight | Warning when points lie further than this off a line (no points) | M67 | [institute to set] NM | 0.1 NM |
| Which answers count | The first check of the answers | — | [keep / change] | first check |
| Pass mark | Percentage of points (the ROC plotting exercise is worth 90 points with the program's points) | M1 | [institute to set] % | none |

Note: the ROC tolerances differ from the ARPA ones (for example CPA 0.2 NM against 0.5 NM, course 3°
against 7°). Both are placeholders, and the institute sets both, at the station or in the institute
profile.

### 4.3 Part R3: practical demonstration

| Exercise | What is assessed | Criterion | Form row | Institute's value | Program placeholder, not a recommendation |
|---|---|---|---|---|---|
| 22 | Display set-up | As in 3.3, display set-up | M16 to M20, M111 | [institute to set] | as in 3.3 |
| ROC position fixing | Radar fix | Within this of the true position | M59 | [institute to set] NM | 0.15 NM |
| ROC position fixing | Angle of cut | At least this | M60 | [institute to set] ° | 30° |
| ROC set and drift | Both fixes | Within this of the true position | M59 | [institute to set] NM | 0.15 NM |
| ROC set and drift | Set; drift | Within tolerance | M61; M62 | [institute to set] °; [institute to set] kn | 10°; 0.3 kn |
| ROC clearing range | Clearing range found and kept outside; clear of the shoal | Distance from the object to the shoal + shoal radius + margin | M69 | [institute to set] NM | 0.3 NM |
| ROC blind pilotage | Kept near the planned track | Not more than this off the track | M63 | [institute to set] NM | 0.4 NM |
| ROC blind pilotage | End of the channel reached | Within this of the last waypoint | M71 | [institute to set] NM | 0.3 NM |
| 10 or 24 | Parallel indexing | As in 3.3, parallel indexing | M10, M108, M109, M113 to M115 | [institute to set] | as in 3.3 |
| ROC heavy traffic | Every ship passed at a safe distance | At this or more | M68 | [institute to set] NM | 1.0 NM |
| ROC heavy traffic | First action large enough | A turn of this or more, or any change of speed | M64 | [institute to set] ° | 30° |
| ROC heavy traffic | Action in ample time | "Late" only when the critical ship is closer than the range **and** the TCPA is less than the time | M65, M66 | [institute to set] NM / min | 4 NM / 12 min |
| ROC heavy traffic | First action detected | Course change or speed change of this much | M73 | [institute to set] ° / kn | 5° / 2 kn |
| ROC heavy traffic | Duration (printed as time allowed; not marked) | Ends after this time | M72 | [institute to set] min | 40 min |
| All | Echo matched to an EBL and VRM reading | Within this of bearing or range | M70 | [institute to set] ° / NM | 3° / 0.15 NM |
| Each exercise | Pass mark | Percentage of points | M1 | [institute to set] % | none |

With the program's points per item (M11 to M13), the ROC exercises are worth: plotting 90, position
fixing 30, set and drift 40, clearing range 50, blind pilotage 50, heavy traffic 60. These totals
change when the institute sets its own points.

Note: "large enough" differs in the program between the ROC heavy traffic exercise (any change of
speed counts, M64) and the other exercises (speed to 50%, M15). The institute should decide one
rule.

### 4.4 Part R4: oral

| What is assessed | Criterion | Institute's value |
|---|---|---|
| Radar principles, controls and set-up; picture interpretation and false echoes; plotting; radar navigation; the collision regulations with radar; radar installation on board and safety (radiation, magnetic safe distance), which the simulator does not cover | As in 3.4 | Number of questions: [institute to set]; scale: [institute to set]; pass: [institute to set] |

## 5. Overall pass rule

The institute writes its rule here. **[Institute to set.]** Points the rule should settle:

| Point | The institute's rule |
|---|---|
| Must each part be passed on its own, or is there a total over parts? | [institute to set] |
| Pass mark of the objective test | [institute to set] % |
| Pass mark of the manual plotting test | [institute to set] % (each exercise, or the total) |
| Pass mark of the practical examination (examination total, M1) | [institute to set] % |
| Oral | [institute to set] |
| Safety outcomes: does a single safety outcome not met (for example a vessel passed closer than the safe distance, an alteration to port contrary to Rule 19(d)) fail the part whatever the score? | [institute to set] |
| Observation checklist (M137 to M148): how many No ticks, or which items, prevent a pass? | [institute to set] |
| Must every examination part be finished? (The program requires it for a pass on the score.) | [keep / change] |
| Attempts and re-assessment | See `03-ASSESSMENT-PROCEDURE.md`, section 14 |

And in every case: **the assessor's decision, with reasons where it goes against the evidence, is
the prime criterion** (section 1).

## 6. The observation checklist

The assessor ticks Yes or No against a written standard for each item. The items carry no points in
the program. How they count towards the result is part of the overall pass rule (section 5).

| Form row | Item now (a proposal, not from a syllabus) | Institute's item |
|---|---|---|
| M137 | Radar set up before use: range scale, gain, clutter and tuning checked | [keep / replace / delete] |
| M138 | Range scale changed to suit the situation, with a look at long range at intervals | [ ] |
| M139 | Targets plotted or acquired in good time | [ ] |
| M140 | ARPA data checked against the radar picture before it was used | [ ] |
| M141 | Risk of collision judged from the information available | [ ] |
| M142 | Action taken early, large enough to be seen, and in line with the collision regulations | [ ] |
| M143 | Effect of the action checked until the other vessel was past and clear | [ ] |
| M144 | Position monitored by radar | [ ] |
| M145 | Alerts understood and dealt with, not only acknowledged | [ ] |
| M146 | Reports to the master or the bridge team clear and in time | [ ] |
| M147 | Worked as a team: tasks shared and cross-checked | [ ] |
| M148 | Limits of the radar and the ARPA kept in mind: delays, errors, lost targets | [ ] |

## 7. Examination parts

| Form row | Examination | Institute's parts | Program placeholder, not a recommendation |
|---|---|---|---|
| M149 | ROC practical examination | [institute to set] | 22, ROC plotting, 13, 15, ROC position fixing, 10 |
| M150 | ARPA practical examination | [institute to set] | 22, 23, 24, 1, 5 |

The program's ARPA parts cover each Circular 5/2004 demonstration item: display set-up (22), own
ship's position (23), parallel indexing (24) and target information from the ARPA (1, 5). They are
still a placeholder, not from any syllabus. See `03-ASSESSMENT-PROCEDURE.md`, section 8.2.

## 8. Approval

The evaluation criteria and pass marks above are the institute's own. They are not set or
recommended by the supplier of the simulator.

| | Prepared by | Approved by (head of department) | Approved by (principal) |
|---|---|---|---|
| Name | | | |
| Position | | | |
| Signature | | | |
| Date | | | |

Marking scheme form (`17-MARKING-SCHEME-FORM.md`) completed and entered into the simulator on
______________ by ______________. Version shown at the foot of the screen: ______________.
