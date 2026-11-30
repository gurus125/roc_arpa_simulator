# Simulation philosophy

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.8.2.2 and Table 1-6 |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held. This document describes how the simulator is meant to
be used; it is not evidence that any requirement is met.

## 1. Purpose

The simulator trains and assesses deck officers in the use of radar and ARPA. It serves the
radar observer (ROC) and ARPA courses of an Indian maritime training institute. It simulates the
operational capabilities, limitations and possible errors of a ship's radar and ARPA, so that a
trainee learns them in a controlled setting before meeting them at sea (`docs/COMPLIANCE-MATRIX.md`,
section 4a, A-I/12 1.1 to 1.4).

It is a radar and ARPA trainer only. It has no ECDIS, no outside view, no live voice radio (recorded voice messages only, since version 0.7.0), no GMDSS
equipment and no magnetic compass with deviation. These are out of scope by decision
(`docs/STANDARD-GAP-ANALYSIS.md`, DNV section; `docs/INSTRUCTOR-MANUAL.md`, section 13).

## 2. Competences served

- STCW Table A-II/1, "use of radar and ARPA to maintain safety of navigation" (operational level).
- Optionally STCW Table A-II/2, the use of information from navigation equipment to assist command
  decision-making (management level), as far as radar and ARPA are concerned.

How the exercises map to these competences, to IMO Model Course 1.07 and to DG Shipping Training
Circular 5 of 2004 is in `docs/SYLLABUS-MATRIX.md`. That table is a draft: no instructor has
reviewed it.

## 3. How a class is run

- **Instructor station.** The instructor works at a station of his or her own
  (`radar-simulator.html#instructor`). It watches every display, starts, pauses, resets and takes
  back exercises, changes the weather, injects faults and targets, sends typed messages, and
  receives every display's records (`docs/INSTRUCTOR-MANUAL.md`, sections 1 to 6).
- **Student displays.** Each display is a radar and ARPA with its own own ship. The trainee
  displays have no instructor pages. A display may have a second screen for the ship control
  window: steering, engine telegraph, anchor and the exercise (section 11a).
- **Trainees per display.** The institute sets the number of trainees per display (1 to 4,
  default 2; `src/train/store.ts`, `src/ui/instructor-ui.ts`). The login screen offers that many
  names. DG Shipping Circular 5 of 2004 allows at most three per display
  (`docs/STANDARD-GAP-ANALYSIS.md`); the institute sets its own figure within that.
- **Groups.** When two or more trainees share a display, they name who is at the controls. The
  controls can change over by the clock so each gets a like share (section 6a).
- **Linked exercises.** All displays can run one scenario together, each own ship a radar and AIS
  target on the others' radar (section 7). This has been proved with separate browsers on one
  computer, not yet on separate PCs.
- **Locking the PC.** Displays run in browser kiosk mode (section 12). Not yet tried on the
  institute's PCs.

## 4. How training is done

1. **Briefing.** Each exercise opens with its objective, briefing and "How you will be assessed",
   and starts paused so the trainee can plan (`docs/USER-MANUAL.md`, section 9). A printed exercise
   sheet of fixed form, made from the same data that does the marking, is given out
   (`docs/INSTRUCTOR-MANUAL.md`, section 8a).
2. **Familiarisation.** Free practice scenarios let trainees learn the controls first.
3. **Exercise.** The trainee works the radar and ARPA and answers in the exercise box. The
   instructor follows every display from the station. Each display flags what the instructor
   should look at, ranked for the whole class (section 6a). The instructor can inject faults
   (gyro, log, EPFS, radar signals, frozen picture), alter or add targets and change the weather
   during the exercise (sections 3 to 5).
4. **Debrief.** A guided debrief in five fixed steps is laid out from the record: the trainees'
   view, the key moments, the facts against the criteria, questions written from what happened,
   and goals agreed. A debrief pack can be printed (section 8a).
5. **Replay.** The full exercise replays from 0.25x to 60x, with the tracks, events, alarms and the
   trainee's radar picture recorded every 15 seconds (section 8). Bookmarks take the replay to each
   flagged moment.

## 5. How assessment is done

- **Automatic marking.** The simulator marks answers and actions against the true values. The
  tolerances, points and pass mark are the institute's own marking scheme, set in the institute
  profile (`docs/INSTITUTE-PROFILE.md`) or on the station. Until the institute enters its scheme,
  every figure is a **placeholder** and the score is marked provisional (`docs/INSTRUCTOR-MANUAL.md`,
  section 9; `docs/COMPLIANCE-MATRIX.md`, A-I/12 8.2 and 8.5). No pass mark is set by default.
- **Instructor observation.** An observation checklist covers what the simulator cannot judge.
  Each item has a written standard and, for eight of twelve items, the measured facts beside it
  (section 6a). The items and standards are a proposal, not from a syllabus.
- **The assessor decides.** The assessor records "Competent" or "Not yet competent", with name and
  remarks, for the group and for each trainee. The score is a guide only. The assessor's judgement
  that the task was done safely and effectively is the prime criterion, as STCW Code section
  A-I/12, paragraph 8 requires (`docs/INSTRUCTOR-MANUAL.md`, section 8). A decision that goes
  against the record needs a written reason, but is never refused (section 8a).
- **Examinations.** Several exercises can be worked as one practical examination with one result
  sheet (section 9c). The parts proposed are a proposal only.
- **Records kept and checkable.** Every record names the simulator version and keeps the criteria
  in force on the day. The classroom server keeps records and replays as files, with a daily
  backup and an audit log. Since version 0.3.0 the log is a hash chain and each record is sealed
  with a digest; "Check the records" or `npm run verify` finds a changed or removed record
  (`CHANGELOG.md`; `docs/INSTRUCTOR-MANUAL.md`, section 8). DG Shipping Order 05 of 2016 asks the
  institute to keep assessment records for at least twelve months; keeping the files safe is the
  institute's job.

## 6. Limits the user must know

Many figures are estimates or placeholders: own-ship and target handling (three of six own-ship
types are fitted to published turning figures), the response to the sea, echo shapes and the
scoring limits. The ARPA meets eleven of the twelve A.823(19) one-minute and three-minute accuracy
figures; scenario 2, one-minute relative speed, gives about 0.75 kn against 0.6 kn
(`docs/COMPLIANCE-MATRIX.md`, 3.8.2). The real exercise areas are not charts. No radar instructor
has yet reviewed the simulator (`docs/INSTRUCTOR-MANUAL.md`, section 13).
