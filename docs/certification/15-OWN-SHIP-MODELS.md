# Own-ship models: data, trials and verification (DNV-ST-0033 Appendix A)

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Document | 15, Own-ship models |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | **DRAFT FOR REVIEW** |
| Note | **Training simulator, not type approved, not for navigation.** |

This document describes how the simulator documents and checks its own-ship hydrodynamic models against
DNV-ST-0033 (edition April 2025), Appendix A, *Hydrodynamic vessel models*. The standard is a licensed copy:
this document summarises its requirements and does not quote it.

**Summary.** The framework is complete. The data is not. All six ship types run the full set of standard
trials, and every figure in the booklets is marked with its source. Most Appendix A particulars of the six
types are missing, and the rest are estimates or placeholders. One model (the 105 m training ship) can be checked against a
full-scale sea trial, but only on two turning figures. **No model can be called verified until a real ship's
manoeuvring booklet is supplied and compared** (section 6).

## 1. What Appendix A asks

For each own-ship hydrodynamic model, Appendix A asks that a list of data be *modelled, documented and verified*:

| Clause | Content (summary) |
|---|---|
| A.2 | General data: vessel type, loading condition, call sign, year built, displacement, deadweight, LOA, LWL, LBP, breadth, draughts fore and aft, water plane coefficient, centres of flotation and gravity, transverse and longitudinal GM, radar antenna position, over-water (windage) areas, heel and pitch periods |
| A.3 | Speed data: full ahead, full astern, telegraph table, tactical diameter at maximum rudder, crash stop distance |
| A.4 | Engine data: number, type, reversible, power, full and lowest rpm ahead and astern |
| A.5 | Propeller data: number, type, CPP, nozzle, diameter, blades, area ratio, rpm, rotation, pitch, positions (as relevant) |
| A.6 | Rudder data: number, type, area, height, maximum angle, hard-over time, maximum acceleration (as relevant) |
| A.7 | Autopilot data: rudder gain, counter rudder time and gain, helm time, course ramp rate, maximum rudder (as relevant) |
| A.8 to A.11 | Thrusters, anchors, model effects (squat, shallow water, bank, ship-to-ship, ice, tugs, grounding), winches (as relevant) |
| A.12 | Documentation: model test documentation (A.12.2), manoeuvring booklet including the wheelhouse poster information (A.12.3, IMO A.601(15) appendix 3), wheelhouse poster (A.12.4, A.601(15) appendix 2), pilot card (A.12.5, A.601(15) appendix 1) |

## 2. How the framework meets it

| Requirement | Where | What it does |
|---|---|---|
| A.2 to A.7 *documented* | `src/core/ship-data.ts` | `ShipDataSheet`: a typed field for every A.2 to A.7 item, plus the booklet's manoeuvring figures. Every value is `{value, source, note}`, with source one of **measured, trial, model test, published, estimate, placeholder**. Only `type` and `name` are required. `fieldStatus` / `missingFields` list every Appendix A field as missing or with its source. |
| Data of the existing types | `SHIP_DATA_SHEETS` in `ship-data.ts` | One sheet per ship type, filled **only** with what `src/core/shipmodel.ts` already holds. "Published", "model test" and "trial" appear only where `shipmodel.ts` cites the source (see section 4). |
| A.3 and A.12.3 figures *modelled* | `src/core/manoeuvre-trials.ts` | Runs standard trials on the existing model, which is unchanged. Turning circles port and starboard at full speed and maximum rudder (advance, transfer, tactical diameter, steady diameter, times to 90°, 180° and 360°). Crash stop full ahead to full astern (track reach, head reach, lateral deviation, time). Zig-zag 10/10 and 20/20 (overshoots, initial turning). Telegraph table (steady speed from rest, time to 90% of it). Coasting with the engine stopped (time and distance to half speed, quarter speed and 2 kn). |
| *Verified* | `compareWithBooklet` in `manoeuvre-trials.ts` | Takes a ship's figures in the data-sheet format, runs each trial at the booklet's approach speed and rudder angle, and reports booklet against model figures with the difference (absolute and %). A row counts as *verifying* only when its source is trial, measured or model test. |
| A.12.3 manoeuvring booklet, A.12.4 wheelhouse poster | `scripts/ship-booklet.mjs` | Printable HTML. The booklet has particulars, turning circle drawing and table, zig-zag, stopping, telegraph, comparison with published figures, Appendix A field status and the full data sheet. The poster has particulars, steering, propulsion, turning circle drawing, stopping and telegraph. Every figure carries a source tag, and trial results are tagged *simulated*. When any value is an estimate or a placeholder, the page carries the banner **"Simulator model data — not a real ship's data; not for navigation"**. At present that is every type. |
| Template for a real ship | `docs/certification/15-SHIP-DATA-TEMPLATE.json` | Every field blank (`value: null`), with `$comment` notes explaining each one. |

**Tolerance (PLACEHOLDER).** `VERIFICATION_TOLERANCE_PERCENT` is `null`: no accuracy limit has been set,
and none is given in this document. The comparison reports the differences and judges a figure only when the
caller supplies a tolerance. **The academy or the class surveyor must decide the limit.**

**How the measuring code is tested** (`tests/manoeuvre-trials.test.ts`). The expected values come from
hand calculation, not from the code under test:

- Turning. A synthetic track has a 100 m straight run, then a circle of radius 400 m at 5 m/s. By hand: advance
  500 m, transfer 400 m, tactical and steady diameter 800 m, 145.66 s to 90° and 271.33 s to 180°. The same
  track is also checked to port on a first heading of 045°.
- Stopping on a curve. The speed falls linearly from 10 m/s at 0.02 m/s² on a radius of 1000 m. By hand:
  track reach 2500 m, head reach 1000 sin 2.5 = 598.47 m, lateral deviation 1000 (1 − cos 2.5) = 1801.14 m,
  500 s.
- Zig-zag. The heading is 15 sin(2πt/100), checked at 10°: every overshoot is 5°, and the first check comes at
  (100/2π) asin(2/3) s. A second case starts to port with unequal swings: overshoots 3° and 7°.
- Coasting. The speed is u0/(1 + at): it reaches half speed at 1/a and has run (u0/a) ln 2 by then.
- Steady turning diameter on the model. The Nomoto steady state of the model's own equations, worked by hand,
  gives 2 (L / K′δ) √(1 + (drift·K′δ)²). The trial agrees within 1% for all six types (container: 796.7 m).

## 3. Trial results the model gives now

Calm deep water, no wind. The ship is steady at the stated speed when the order is given. Rudder 35°.
Engine order is unchanged in turns and zig-zags. Crash stop orders FULL ASTERN (0.45 × full speed) and ends
when the ship is stopped in the water. All figures were produced by `runAllTrials` on 30 Nov 2026 and are
**simulated** from the model. The full telegraph and coasting tables are in the generated booklets.

| Ship type (id) | L m | Full kn | Advance m (L) | Transfer m | Tactical diam. m (L) | Steady diam. m | To 90° / 180° s | Speed in turn kn | Crash stop: track reach m (L), time s | Zig-zag 10/10 overshoots ° | Zig-zag 20/20 overshoots ° | Coast to half speed: s, m |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Container (container) | 230 | 24 | 728 (3.16) | 316 | 727 (3.16) | 797 | 82 / 165 | 12.5 | 1376 (5.98), 221 | 3.9, 4.7 | 11.6, 12.4 | 213, 1867 |
| Bulk carrier (bulk) | 225 | 14.5 | 812 (3.61) | 393 | 811 (3.60) | 716 | 138 / 230 | 9.1 | 2138 (9.50), 632 | 4.6, 6.6 | 11.5, 15.8 | 520, 2731 |
| Product tanker (tanker) | 180 | 15 | 646 (3.59) | 314 | 656 (3.65) | 599 | 107 / 179 | 9.7 | 1592 (8.85), 434 | 4.4, 6.0 | 12.1, 15.4 | 416, 2265 |
| Coaster (coaster) | 90 | 13 | 290 (3.22) | 134 | 298 (3.31) | 300 | 56 / 101 | 8.4 | 605 (6.72), 194 | 4.8, 5.4 | 14.2, 15.7 | 158, 748 |
| VLCC (vlcc) | 349.8 | 15 | 933 (2.67) | 421 | 934 (2.67) | 1063 | 170 / 353 | 5.5 | 5063 (14.47), 1544 | 3.3, 4.0 | 8.4, 9.7 | 1183, 6371 |
| Training ship (yukun) | 105 | 16 | 333 (3.17) | 145 | 313 (2.98) | 304 | 52 / 89 | 9.4 | 745 (7.09), 194 | 5.6, 7.1 | 15.9, 19.2 | 158, 920 |

The model is symmetric: it has no propeller side force. Port turns are therefore mirror images of
starboard turns, and in a crash stop the ship runs straight with no lateral deviation and no swing. A
real single-screw ship does swing.

**Telegraph table.** Every setting settles at its fraction of full sea speed: SEA FULL 1.0, FULL 0.8,
HALF 0.6, SLOW 0.4, D.SLOW 0.25, and astern 0.15 to 0.45. These fractions are PLACEHOLDERS in `shipmodel.ts`.
The model has no rpm.

### 3.1 Sources of the figures, per type

Particulars common to all six types:

- Beam and draught: **placeholder** (`shipmodel.ts` says so; for the ship particulars only).
- Telegraph fractions and full astern: **placeholder**.
- Rudder rate 2.5°/s, 28 s hard over to hard over with one steering gear unit and 18 s with two: **estimate**
  (figures given by the academy). The exception is the training ship.
- Autopilot gain 2°/° and limit 20°: **estimate** (the simulator's autopilot, not a ship's setting).
- Engine stop-to-full time: **estimate**.

| Type | Fitted to (source in `shipmodel.ts`) | Model compared with that source | Can it verify the model? |
|---|---|---|---|
| Container | LBP 230 m and block coefficient 0.651, **published** (KCS benchmark). Turning at 14.5 kn, 35°: advance 699 m, transfer 313 m, tactical diameter 727 m, 136 s and 265 s, **model test** (free-running KCS model, Yasukawa and others 2021). Stopping set inside the IMO MSC/Circ.644 typical range. Full speed 24 kn **estimate**. | Advance −0.2%, transfer +0.2%, tactical diameter −0.3%, time to 90° −2.4%, time to 180° +1.5% | No. These are the figures the model was fitted to (calibration). They are model tests of a benchmark hull, not a ship's trials. |
| Bulk carrier | Nothing. All handling figures are **estimates** chosen to pass IMO MSC.137(76). | None | No |
| Product tanker | Nothing. **Estimates**, with stopping inside the MSC/Circ.644 typical range. | None | No |
| Coaster | Nothing. **Estimates**, with stopping inside the MSC/Circ.644 typical range. | None | No |
| VLCC | LBP 349.8 m and 15 kn, **published** (ABS Guide for Vessel Maneuverability 2017, Appendix 1 sample VLCC). Turning advance 969 m, tactical diameter 976 m, steady diameter 955 m, 5.33 kn in the turn, 173 s and 409 s. Initial turning 567 m. Track reach 4792 to 6401 m. | Advance −3.7%, tactical diameter −4.3%, steady diameter +11.3%, speed in turn +2.5%, 90° −1.5%, 180° −13.7%, initial turning +7.5%, track reach inside the range | No. This is a classification society's worked example by numerical simulation, not trials, and the model was fitted to it. |
| Training ship | LBP 105 m, 35° rudder at 2.8°/s, **published**. Turning advance 337 m (3.21 L) and tactical diameter 313 m (2.98 L), **trial** (full-scale sea trial of MV Yukun, 2012; Mei, Sun and Shi, Sensors 20 (2020) 3963). Full speed 16 kn and stopping are **estimates**. The trial's approach speed is not held in the code, so the model is run at 16 kn. | Advance −1.2%, tactical diameter −0.1% | Partly. These are real sea-trial figures, but the model's turning was fitted to these same two figures, and nothing else of this ship is held. |

### 3.2 What is missing, per type

Every type has 59 Appendix A (A.2 to A.7) fields:

| Type | Missing | Estimate | Placeholder | Published / model test / trial |
|---|---|---|---|---|
| Container | 49 | 6 | 3 | 1 (LBP) |
| Bulk carrier | 48 | 8 | 3 | 0 |
| Product tanker | 49 | 7 | 3 | 0 |
| Coaster | 49 | 7 | 3 | 0 |
| VLCC | 48 | 6 | 3 | 2 (LBP, full speed) |
| Training ship | 49 | 4 | 3 | 3 (LBP, max rudder, hard-over time) |

The same fields are missing for **all** types:

- **A.2:** displacement, deadweight, LOA, LWL, draughts fore and aft, water plane coefficient, LCF, LCG, KG,
  transverse and longitudinal GM, radar antenna position, windage areas, roll and pitch periods.
- **A.3:** a real telegraph table, and full astern speed from trials.
- **A.4:** all engine data (power, rpm).
- **A.5:** all propeller data.
- **A.6:** rudder type, area and height, and rudder acceleration.
- **A.7:** helm time, counter rudder gain and course ramp rate.

The model has no parameters for these, so they cannot be modelled yet:

- A.8 thrusters, A.9 anchors and A.11 winches.
- A.10 model effects: squat, shallow water, bank effect and ship-to-ship interaction.
- Propeller side force.
- More than one loading condition.

Documentation not built:

- **A.12.2:** no model test report exists for any type. The KCS and VLCC figures are taken from the cited papers.
- **A.12.5:** no pilot card is produced.

**A real manoeuvring booklet is needed to verify at least one model.** That means a ship's sea-trial figures
(turning circles, crash stop, zig-zag, telegraph table) together with her particulars. Until one is supplied
and compared, the simulator can show only that its models are internally consistent and that they meet the
IMO MSC.137(76) criteria (`tests/shipmodel.test.ts`). It cannot show that any model behaves like a real ship.

## 4. Producing the booklet and poster

```
node scripts/ship-booklet.mjs                       # all types, into release/ship-booklets/ (git-ignored)
node scripts/ship-booklet.mjs --ship vlcc --out <folder>
```

For each type the script writes `<id>-booklet.html` and `<id>-poster.html`. Print them from a browser
(the layout is A4). The figures are computed by the simulator's own code at run time, so they cannot
drift from the model.

## 5. Checking the model against a real ship

`compareWithBooklet(sheet, type, tolerancePercent?)` and `--compare` take a ship's figures and compare
them with the model's simulated trials:

```
node scripts/ship-booklet.mjs --compare my-ship.json          # modelId in the JSON names the model
node scripts/ship-booklet.mjs --ship bulk --compare my-ship.json
```

This writes `<id>-verification.html`. For each figure it shows the booklet value with its source, the model
value, the difference and whether that row can verify the model. It also gives warnings, for example when the
lengths differ by more than 1% (the model may not be this ship) or when the booklet gives no approach speed.

## 6. How to add a real ship

1. Get the ship's manoeuvring booklet, wheelhouse poster and pilot card, and if possible the sea-trial report.
   The academy should supply these.
2. Copy `docs/certification/15-SHIP-DATA-TEMPLATE.json`. Fill in `type`, `name` and `documentSource`, and every
   figure the documents give, with `source` set to `"trial"` for trial figures and `"measured"` for particulars,
   plus a `note` giving the page. Leave unknown values `null`, and delete manoeuvring blocks the booklet does not
   give. Set `modelId` to the closest simulator type.
3. Run `--compare` against that type and keep the verification page as the model test documentation (A.12.2).
4. If a new model is needed for the ship, add a `ShipType` to `SHIP_TYPES` in `src/core/shipmodel.ts`.
   Use the booklet's L, full speed and rudder rate. Fit K′, T′, the drift factor and the turn loss to the turning
   circle, `speedTimeS` to the acceleration and coasting, and `asternPower` to the crash stop. Fit on **some**
   trials and keep **others** (for example the zig-zag, the port turn and the half-speed turn) aside for
   verification, so that verification is not merely calibration. Add a test that copies the booklet figures
   from the document, as `tests/shipmodel.test.ts` does for the published ships.
5. Add the ship's data sheet. Either extend `modelDataSheet` or load the filled-in JSON with `sheetFromJson`,
   so that the booklet and poster show the real particulars with source *trial* or *measured*. The "not a real
   ship's data" banner disappears only when no value is an estimate or a placeholder.
6. Have the academy or the class surveyor set the tolerance (`VERIFICATION_TOLERANCE_PERCENT`). Until then,
   differences are reported but not judged.

*Training simulator, not type approved, not for navigation. Figures in this document are simulator model data,
not a real ship's data.*
