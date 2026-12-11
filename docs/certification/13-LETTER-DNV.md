# Letter to DNV: request for a scope meeting and quotation, Class S (NAV) statement of compliance

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |

**Training simulator, not type approved, not for navigation.**

Notes for the sender (delete before sending): every item in square brackets must be filled in by
the institute. Attach `01-SIMULATION-PHILOSOPHY.md` and `18-EXERCISE-AREAS-CASE.md`. Check the
facts against the release that will be offered for test; this draft is written from version
0.6.0. Section and paragraph numbers below refer to DNV-ST-0033, Edition April 2025, as read for
this project (`docs/STANDARD-GAP-ANALYSIS.md`). The standard is summarised, not quoted.

---

[Institute name]
[Address]
[Telephone] · [E-mail]

Our reference: RSIM-LT-13 (proposed; replace with the QMS number)
Date: [date]

DNV
Maritime simulator certification
[Office name and address]

For the attention of: [name or "Simulator certification"]

**Subject: ROC / ARPA radar simulator, version 0.6.0. Request for a scope meeting and a quotation
for a statement of compliance, DNV-ST-0033, Class S (NAV), radar and ARPA**

Dear Sir or Madam,

We ask for a meeting to agree the scope of a statement of compliance under DNV-ST-0033
(Edition April 2025) for our radar and ARPA training simulator, and for a quotation for the work.
We have worked from the April 2025 edition; please tell us if another edition now applies.

The simulator holds no certificate, statement of compliance or approval of any kind. It has not yet
been reviewed by a qualified radar instructor. We set out below what it is, what we propose the
statement should cover, and four questions on which we need DNV's view before we plan further
work.

## 1. The product

The ROC / ARPA radar simulator is software that runs in a web browser (Chrome or Edge) on ordinary
PCs. An optional Node.js classroom server links the displays to an instructor station over the
classroom network and keeps the records. It is written in TypeScript. The version to be offered for
test will be frozen and named; every exercise record and printed report carries the version that
made it, and changes are kept in a change log (`CHANGELOG.md`).

It consists of:

- student displays, each a radar and ARPA with its own own ship, with an optional second screen for
  the ship control window (steering, engine telegraph, anchor, the exercise);
- an instructor station that monitors, controls and records every display;
- 33 marked exercises and six radar observer (ROC) exercises, with a printed exercise sheet for each;
- records with replay, an assessor's decision, and an audit log that can be checked for changes.

The simulation philosophy is attached (document 01). The learner's manual and the instructor's
operation manual exist (`docs/USER-MANUAL.md`, `docs/INSTRUCTOR-MANUAL.md`).

## 2. Proposed class and competences

We propose **Class S (NAV)** under 3.2.5, with radar and ARPA as the particular bridge equipment,
for:

- STCW Table A-II/1, competence 3: use of radar and ARPA to maintain safety of navigation; and,
  optionally,
- STCW Table A-II/2, competence 6: maintain safe navigation through the use of information from
  navigation equipment and systems to assist command decision-making, as far as radar and ARPA are
  concerned.

The product is not a full bridge simulator. ECDIS, an outside view, GMDSS and VHF voice radio, and a
magnetic compass with deviation are out of scope by decision. For that reason we do not seek Class C
or D, whose column in Table 3-2 includes those competences.

We note that 1.5.2 provides a statement of compliance for a manufacturer, and 1.5.1 a performance
certificate for a simulator as installed. We are an institute that owns the product and will also
use it. Please advise which is right for us, or whether both are needed.

## 3. Equipment simulated

- **Radar**, S band (10 cm) and X band (3 cm), with stabilised relative motion and sea- and
  ground-stabilised true motion; north-up, course-up and head-up (unstabilised).
- **ARPA**: manual and automatic acquisition, guard zones and exclusion areas, past positions,
  true and relative vectors, trial manoeuvre, CPA/TCPA and other alerts, tracking 40 targets.
- **AIS presentation** on the radar: sleeping, activated, selected and lost targets, with data;
  40 activated and 240 in all.
- **Own-ship sensors**: gyro heading, speed log (through the water, and over the ground by bottom
  track), position from an EPFS (GNSS), echo sounder, relative wind direction and force.
- **Autopilot and hand steering**, rudder indicator, and **engine telegraph**.
- **Sound signals** of COLREG rules 34 and 35, with an automatic fog signal.
- Instructor faults: gyro and log errors and failures, EPFS failure, heading marker and VRM errors,
  reduced radar performance, loss of radar video, sync, azimuth or heading marker signal, frozen
  picture, anchor dragging (`docs/INSTRUCTOR-MANUAL.md`, section 5).

## 4. Requirements we propose should apply

**Section 1 and Section 2 in full**, so far as each paragraph applies. For example, 2.1.1.8
(synthetic environment) and 2.1.1.9 (digital twins) do not apply: the product has neither.

**Table 3-3, physical realism**

| Item | Subject (summarised) | Note |
|---|---|---|
| 1.1.8 | Heading control system (autopilot) | |
| 1.1.9 | Radar/ARPA, 10 cm and 3 cm, relative and true motion modes | |
| 1.1.14 | Position, echo sounder, speed log | Without the two-axis ground log for ships over 50,000 GRT (see section 5) |
| 1.1.15 | Relative wind direction and force | |
| 1.1.16 | Sound panel to the rules of the road | |
| 1.1.20 | AIS | Presentation on the radar |

**Table 3-4, behavioural realism**

| Item | Subject (summarised) | Note |
|---|---|---|
| 2.1.1 | Own-ship model with six degrees of freedom | Surge, sway and yaw from the manoeuvring model; roll, pitch and heave as simple wave motions of estimated size. Not a coupled six-degree model |
| 2.1.2 | Open-water hydrodynamics with wind, waves, tidal stream and current | Coefficients are placeholders (`src/core/waves.ts`) |
| 2.1.4 | Own-ship models of the types relevant to the objectives | With Appendix A as agreed with DNV: see question (a) |
| 2.1.9 | Radar environment and effects | |
| 2.1.10 | ARPA facilities | |

**Table 3-5, operating environment**

| Item | Subject (summarised) | Note |
|---|---|---|
| 3.1.1 | Target ships with models that respond to current, wind or waves | 28 catalogue types; figures are placeholders |
| 3.1.4 | 100 target ships; programmed routes | See question (d) |
| 3.1.20 | Current pattern changing in time; tides | See question (c) |
| 3.1.21 | Depth with tide level | See question (c) |

Item 2.1.8 (exercise areas matching the charts) is a Class C and D item. We ask in question (c)
whether, and in what form, DNV would apply it.

Two items we believe the product meets and would add if DNV considers them relevant: 1.1.3
(propulsion controls; the engine telegraph) and 3.1.10 (the learner can operate the human-machine
interfaces).

## 5. Requirements we propose should not apply, and why

| Items | Subject (summarised) | Reason |
|---|---|---|
| 1.1.1, 1.1.2, 1.1.4, 1.1.5, 1.1.6, 1.1.12 | Ship-like consoles; full propulsion, mooring and auxiliary controls; steering console; internal communications | A PC-based radar/ARPA trainer. These serve competences outside radar and ARPA |
| 1.1.7 | Compass with deviation table; gyro speed and latitude correction | Out of scope by decision. Gyro heading is shown, with gyro error and failure injected by the instructor |
| 1.1.10, 1.1.11 | GMDSS equipment; VHF with DSC | GMDSS is a separate course. Communication with the learners is covered under 2.2.1.2; see question (b) |
| 1.1.13, 2.1.11, 2.1.15 | ECDIS; faulty GNSS feed into ECDIS | ECDIS is separate equipment with its own course (STCW A-II/1.4, IMO Model Course 1.27). The EPFS failure itself is simulated |
| 1.1.14 (part) | Two-axis ground log for ships over 50,000 GRT | One-axis speed through the water, speed over the ground and course over the ground are given. Athwartships speed is not needed for radar/ARPA training |
| 1.1.17 to 1.1.19, 1.1.21 | Navigation light indicator, morse lamp, fire and lifeboat alarms, meteorological instrument | Not part of the radar/ARPA competence |
| 1.2, 2.2, 3.2 | Ice navigation | Not intended |
| 1.3, 2.3, 3.3 | Integrated bridge and integrated navigation systems | Not intended |
| 2.4, 3.4 | Anchor handling | Not intended |
| 2.1.3, 2.1.5, 2.1.6, 2.1.12 to 2.1.14 | Restricted waters and interaction, tugs, engine sound, anchoring and mooring hydrodynamics | Class A and B items for ship handling, outside radar and ARPA |
| 2.1.7, 3.1.2, 3.1.3 (except SART), 3.1.5 to 3.1.9, 3.1.11 to 3.1.19, 3.1.22, 3.1.23 | Outside view, visual signals, visual SAR targets, physical bridge, outside sound, wave spectra and visual sea | No outside view by decision: radar and ARPA courses are taught on the radar. Visibility is told to the trainee and a look-out reports vessels in sight. SARTs and racons are simulated on the radar |

## 6. Known deviation

We wish to be open about one known deviation from the performance standard the simulator follows.
In IMO resolution A.823(19), paragraph 3.8.2, scenario 2 (a 200 m target at 1 NM), the ARPA's
relative speed after one minute is 0.75 kn (95% value over 6000 runs) against the 0.6 kn required.
The other eleven one-minute figures are met, and the three-minute figures are met in the test of
120 runs per scenario (`docs/COMPLIANCE-MATRIX.md`, 3.8.2 and 3.8.3; `tests/imo-arpa.test.ts`).
With the sensor errors the simulator uses (glint 30 m along a 200 m target) and one plot per
antenna turn, our analysis puts the best any unbiased estimator can do at about 0.76 kn with the
plots the test gives; the tracker reaches that. We have not changed the tracker to chase this one
figure, as that would risk the others (`PLAN.md`, phase 9e). The analysis is in a separate note
(`docs/certification/12-A823-SCENARIO-2-NOTE.md`), which we can send. We ask how DNV would treat this
deviation under 2.1.1.2 and 2.1.1.3.

## 7. Our questions

**(a) Own-ship models.** We have no real ship's manoeuvring booklet, wheelhouse poster or pilot
card. The simulator has six own-ship types. Three are fitted to published turning figures: a VLCC
(the sample ship of the ABS Guide for Vessel Maneuverability, 2017), a 105 m training ship (a
published sea-trial turning circle) and a 230 m container ship (KCS benchmark model tests). The
stopping distances are checked against the typical ranges of IMO MSC/Circ.644. The others are
estimates (`docs/STANDARD-GAP-ANALYSIS.md`; `src/core/shipmodel.ts`; `tests/shipmodel.test.ts`).
Is an own-ship model without a real ship's booklet acceptable for radar and ARPA training under
2.1.4 and Appendix A? If not, which data of Appendix A (A.2 to A.12) does DNV require for this
class and these competences?

**(b) Communication, 2.2.1.2 c and d.** Today the learners and the instructor exchange typed radio
messages between all stations, and the instructor can send them as any vessel or shore station.
Since version 0.7.0 every station, the instructor's included, can also send recorded voice messages
("Hold to talk", up to 30 seconds each), heard on every other station, with the radio log listing each
one (`src/ui/voice.ts`; `docs/INSTRUCTOR-MANUAL.md`, section 6). It is not a live radio channel. Would
typed radio messages plus these recorded voice messages meet 2.2.1.2 c (communicate with the learners)
and d (follow their conversations) for a radar and ARPA Class S simulator? If not, what is required?

**(c) Exercise areas, 2.1.8, 3.1.20 and 3.1.21.** Our exercise areas are not taken from official
charts. Four areas off the Indian coast have a real coastline, land heights, approximate depths
and mapped sea marks from open data; the tidal streams and heights are invented for training; the
other areas are invented. Our case is attached (document 18). Are such areas acceptable for
collision-avoidance and radar-navigation training under these items? If not, would licensed
official chart data for the exercise areas be required?

**(d) 3.1.4, "20 voyage routes for each target vessel".** The simulator runs 100 target ships at
once (scenario "Traffic: 100 ships on programmed tracks"), and the instructor can give each target
its own programmed track of up to 20 waypoints (`docs/INSTRUCTOR-MANUAL.md`, section 4). How does
DNV read 3.1.4: 20 waypoints on one route, 20 different routes to choose from for each target, or
something else? We note that 3.1.4 refers to STCW section A-I/12, paragraph 4.3, which asks for
parameters for at least 20 target ships.

## 8. What we ask

1. A meeting, in person or online, to agree the scope of the statement and the requirements that
   apply.
2. A quotation for the design assessment, document evaluation, approval of the test programme and
   witnessed tests (1.5.3.2), with an estimate of time.
3. DNV's view on the four questions above, and on the known deviation.
4. The list of documents DNV will need (Table 1-6), so we can prepare them.

We understand that a statement of compliance does not replace the approval of the course by the
maritime administration (1.3.3). We are asking the Directorate General of Shipping, India,
separately what approval it accepts for a radar simulator.

Yours faithfully,

[Signature]

[Name]
[Position]
[Institute name]

Enclosures:
1. Simulation philosophy (document 01), version 0.6.0, draft
2. The case for the exercise areas (document 18), version 0.6.0, draft
3. [Note 12 on A.823(19) 3.8.2 scenario 2, if sent]
4. [Compliance matrix and user and instructor manuals, if sent]
