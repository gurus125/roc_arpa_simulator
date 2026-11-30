# ROC + ARPA radar simulator: build plan

Study and training use only. Not for navigation. Source material: the academy's ROC and ARPA
course handouts and the original development plan PDF.

## Decisions made

- **One language, TypeScript.** The maths core runs unchanged in the browser (radar display,
  trial manoeuvre preview) and on a Node server (scoring, replay). This replaces the Python
  FastAPI backend in the original plan so the CPA/TCPA and vector code exists once, not twice.
  The later phases were built without PostgreSQL, WebSockets or Docker: everything runs in the
  browser, with an optional dependency-free Node relay (`npm run serve`) for classroom monitoring.
- **Units and frame (everywhere):** NM, knots, hours inside the core, degrees true clockwise
  from north, local flat east/north frame with own ship at the origin.
- **Scoring tolerances are placeholders.** The handouts give no pass marks or accuracy limits.
  They live in one config object until the instructor supplies the real marking scheme.
- **Everything the handouts call a limitation is simulated**, not hidden: clutter, false and
  multiple echoes, shadow sectors, ARPA track build-up, fading, loss, swap, processing delay,
  heading and speed input errors.

## Phases

| # | Phase | Status |
|---|-------|--------|
| 1 | Maths core and tests: vectors, relative and true motion, CPA/TCPA, trial manoeuvre, COLREG hints (Rules 13-17), set/drift/course-to-steer/leeway, manual-plot analysis, answer checking | **Done, 31 tests passing** |
| 2 | Radar engine and PPI display: own ship and target motion, N-up / H-up / C-up, relative and true motion, sea and ground stabilisation, EBL/VRM, range rings, trails, controls (tuning, gain, STC, FTC, brilliance) that change the picture, shadow sectors, false and multiple echoes | **Done, 67 tests passing.** Open `dist/radar-simulator.html`. Not done: see `docs/PHASE2-INSTRUCTOR-CHECK.md` |
| 3 | ROC module: plotting board, student plots and vector triangle checked against truth, constant-bearing warning, Module E exercises (blind pilotage, coastal navigation, clearing lines, position fixing by ranges and bearings, set/drift from fixed objects, heavy-traffic avoidance) | **Done, 116 tests passing.** Six exercises in the ROC tab. Simplifications: see `docs/PHASE3-INSTRUCTOR-CHECK.md` |
| 4 | ARPA module: manual and automatic acquisition, exclusion areas, guard zones, track build-up, fading, lost target, target swap, processing delay, true and relative vectors, vector time, trial manoeuvre screen, alarms, instructor-injected gyro and speed errors | **Done, revised against the textbook (fixed ARPA receiver, ground reference stabilisation, trial delay/bend, extra alarms, BCR/BCT), 160 tests passing.** ARPA tab. Placeholders and simplifications: see `docs/PHASE4-INSTRUCTOR-CHECK.md` |
| 5 | Scenarios: the nine ARPA exercises plus ROC drills as the standard library, scenario editor, JSON schema | **Built.** Exercises written from the usual course sequence, to be matched to the academy sheets. See `docs/PHASE5-8-INSTRUCTOR-CHECK.md` |
| 6 | Instructor and admin: login and roles, batches, assignment, live monitoring, event injection, two students per display | **Built in the browser** (PIN, local records, `npm run serve` relay for monitoring). No server database or real accounts |
| 7 | Scoring, replay and reports: configurable scoring, debrief replay with the handout debrief questions, PDF and CSV export | **Built.** Placeholder scoring, replay, CSV, printable report (save as PDF) |
| 8 | ECDIS on the same engine, then performance testing (20+ targets at 1 Hz), hardening, documentation | **ECDIS removed** (separate course; trial code set aside in `archive/ecdis-trainer/`). Speed test with 25 targets. 354 tests passing. Checked against IMO A.823(19), MSC.192(79) and Model Courses 1.07/1.08: see `docs/COMPLIANCE-MATRIX.md` |

### Phase 9: making it a product other institutes can buy (started 30 Nov 2026)

Decided 30 Nov 2026: build the product side before more simulation features. One phase at a time, stopping
after each for testing.

| # | Phase | Status |
|---|-------|--------|
| 9a | Institute profile (name, letterhead, own marking scheme), version stamp on screen, records and reports, change log, alert history list | **Done.** `docs/INSTITUTE-PROFILE.md`, `CHANGELOG.md` |
| 9b | Records that can be trusted: tamper-evident audit log and record digests on the classroom server, a check command | **Done.** `server/integrity.mjs`, `npm run verify`, station "Check the records" (export for an inspection already existed) |
| 9c | Licence keys: signed licence file per institute (stations, expiry), checked offline; a tool for the seller to issue them | **Done.** `docs/LICENSING.md`. Off until the seller makes a key pair. Warns only; whether to stop the simulator is a commercial decision still open |
| 9d | Installation: Windows install script for the classroom server as a service, kiosk shortcuts for displays, update procedure | **Built, not tried on Windows.** `npm run package`, `install/windows/`, `docs/INSTALL.md` |
| 9e | Remaining standard items: acquisition test at 100 kn relative speed; A.823 3.8.2 scenario 2 (one-minute relative speed); own-ship models from a real manoeuvring booklet (needs the booklet) | **Partly.** 100 kn: done and tested. Scenario 2: left as the known deviation (about 0.75 kn against 0.6 kn): the compliance matrix explains that with the glint of appendix 3 and one plot per scan a one-minute fit cannot do better, and changing the tracker to chase one figure risks the other eleven; to be raised with whoever certifies. Booklet models: waiting for a real ship's manoeuvring booklet from the academy |

### Phase 10: toward a DNV-ST-0033 Class S statement (30 Nov 2026)

| # | Item | Status |
|---|------|--------|
| 10a | Document set of Table 1-6 and the test programme | **Drafted** (`docs/certification/`), for review |
| 10b | Instructor facilities: move own ship, practice from a replay moment, voice messages | **Done**, version 0.7.0 |
| 10c | Own-ship models to Appendix A: data sheets, trials, booklet and poster | **Framework done**; needs a real ship's manoeuvring booklet to verify a model |
| 10d | Charted exercise areas: importer for licensed ENC data | **Done**; needs licensed chart data, or DNV's agreement to the case for invented areas |
| 10e | A.823(19) scenario 2 | **Investigated**: at the theoretical limit, note for DNV |
| 10f | Letters to DNV and DG Shipping | **Drafted**; to be signed and sent by the institute |

Not code, and needed before a sale (see the gap analysis): the DG Shipping answer on what approval it accepts,
instructor sign-off of the checkpoint sheets, the institute's marking scheme, a trial on separate PCs, and the
rights to sell (ownership of the code, the plotting-trainer form, quoted textbook material).

## Instructor checkpoints

After phases 1, 3 and 4 a qualified radar instructor must check the behaviour against real
practice. The code can be correct and still teach something different from the course.
For phase 1, use `docs/PHASE1-INSTRUCTOR-CHECK.md`. For the radar display (phase 2), use `docs/PHASE2-INSTRUCTOR-CHECK.md`. For the ROC exercises (phase 3), use `docs/PHASE3-INSTRUCTOR-CHECK.md`. For ARPA (phase 4), use `docs/PHASE4-INSTRUCTOR-CHECK.md`.

## Open questions for the academy

1. Marking scheme: accuracy tolerances and pass marks for plotting exercises.
2. Should the console imitate a particular radar make, or stay generic?
3. Is the "no more than two students per display, nine hours per pair" rule to be enforced?
4. Which coast or port areas should the Module E exercises use?
5. Is DG Shipping approval of the simulator intended? If yes, ask them for the technical
   requirements before phase 6.
