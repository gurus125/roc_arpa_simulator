# DGS course application (Annexure III): working draft for the ROC and ARPA courses

| | |
|---|---|
| Title | DGS course application (Annexure III): information for the ROC course and the ARPA course |
| Institute | [Institute name] |
| Document no. | RSIM-AF-12 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

**This is a working draft, not the application form.** The project does not hold the Annexure III form
itself. The exact form, its item numbers and its wording must be taken from the Directorate General of
Shipping (DGS Order No. 05 of 2016, F.No. TR/Pol/8(5)/2015, dated 01.11.2016, and any later order or
circular that replaces it), and the information below copied into it. This draft is organised by the
items the project knows the form asks about (items 16, 17, 24, 41 and 42, as recorded in
`docs/STANDARD-GAP-ANALYSIS.md`, section "DGS Order 05 of 2016"). Everything in square brackets is for
the institute to fill in. No approval number, fee, date or DGS reference in this draft is real.

**Not a claim of approval.** The simulator is a training simulator. It is not type approved or accepted by
DG Shipping or by any classification society, and it is not for navigation. Annexure IX, item 20(f)(ii) of
the inspection report asks whether "Type Approval of Simulator" has been obtained: at the date of this draft
the answer is **No (pending)** — see section 6.

---

## 1. Before this application: what DGS requires first (from the project's reading of Order 05/2016)

These are institutional steps. They are listed here so that the enclosures are ready; the project holds none
of the documents.

| Step | Requirement (as recorded by the project, paragraph numbers of the order) | Status / reference |
|---|---|---|
| Eligibility | Applicant is a Central or State Government body, a registered non-profit public trust or society, or a section 8 company, with management support of shipping professionals (1.3.2). | [Legal form, registration no., date] |
| Eligibility for ROC and ARPA | Institute already conducts a pre-sea Diploma or B.Sc. in Nautical Science and/or a competency course for deck officers (Schedule I, 7.1), or is within the exceptions of 10.1 to 10.3. | [Course(s) already approved, DGS approval ref. [ref]] |
| In-principle approval | Annexure I application with trust deed or registration, business plan, feasibility report, layout, proposed courses, Principal's CV, faculty numbers, fee (1.4.1, 1.4.2). Lapses if no course application within two years (1.4.7). | [In-principle approval ref. and date] |
| Premises | Own premises, or a registered lease of at least 3 years renewable for 3 more (1.4.8). | [Ownership / lease deed ref.] |
| Course application | One Annexure III application per course, with the processing fee (1.5). | This draft: one form for ROC, one for ARPA. Fee: [as notified by DGS] |
| Inspection | Institute tells DGS it is ready; the jurisdictional MMD inspects with an approved external inspector (1.5.1, 1.5.2, 5.2.1). | [Date of readiness letter] |
| Approval | All approvals are provisional (1.6). Approval lapses if the course is not run for a year (5.1). | — |

## 2. Institutional particulars (placeholders)

Fill in from the institute's own records. Use the item numbers of the actual form.

| Particular | ROC course | ARPA course |
|---|---|---|
| Name of the institute | [Institute name] | [Institute name] |
| Address of the premises where the course is conducted | [Address] | [Address] |
| Legal form, registration no. and date; trust deed / memorandum | [details; enclose copy] | [details; enclose copy] |
| DGS in-principle approval ref. and date | [ref] | [ref] |
| DGS approval refs. of courses already conducted | [list] | [list] |
| Principal: name, CoC, contact | [details] | [details] |
| Course in-charge: name, CoC | [details] | [details] |
| Faculty and instructors | See `docs/course/15-FACULTY-LIST-TEMPLATE.md` (enclose filled list and documents) | Same |
| Premises: ownership or lease | [details; enclose deed] | [details; enclose deed] |
| Simulator room: area (m²) and number of cubicles | [area]; [number] cubicles of at least 4 m² each | [area]; [number] cubicles of at least 4 m² each, or "shared with ROC course" (see item 17) |
| Batch size requested | [number, not more than 24 per class and not more than 3 trainees per display] | [number, not more than 24 per class and not more than 3 trainees per display] |
| Batches per year requested | [number] | [number] |
| Course fee charged to trainees | [amount] | [amount] |
| Processing fee paid to DGS | [amount, receipt no., date] | [amount, receipt no., date] |
| Quality system (ISO standard and certification body) | [details, or "to be in place within six months of the first course" (1.8)]; procedures: `docs/course/16-QUALITY-PROCEDURES.md` | Same |
| e-Samudra registration | [ID] | [ID] |
| Alternate power for computers, UPS, simulators and their air-conditioning (2.12.3) | [generator / UPS details] | [generator / UPS details] |
| Air-conditioning of the simulator room (2.8.2) | [details] | [details] |

## 3. Item 16: list of equipment and publications

### 3.1 Simulator equipment

The simulator software is supplied by [Institute name / supplier]. The hardware below is taken from the
institute's Hardware Requirement Specification (`docs/procurement/HARDWARE-REQUIREMENT-SPECIFICATION.pdf`,
version 1.0, 4 December 2026, generated by `docs/procurement/make-hardware-spec.py`). Two configurations are
specified there; the full room (Configuration B: 8 own-ship stations, one instructor station, one classroom
server) is shown. **Replace the quantities with those actually installed, and add makes, models and serial
numbers from the supplier's delivery.**

| No. | Item | Specification (minimum, from the hardware specification) | Per own-ship station | Instructor station | Server | Total (Config. B) | Make / model / serial nos. |
|---|---|---|---|---|---|---|---|
| 1 | Desktop computer | Current-generation desktop processor, 6 cores or more; 16 GB RAM; 512 GB NVMe SSD; graphics able to drive one 2560 × 1440 and one 1920 × 1080 display at 60 Hz; at least 4 USB ports; gigabit Ethernet; Windows 11 Pro, licensed | 1 | 1 | 1 | 10 | [ ] |
| 2 | Radar display monitor | 32 inch, 2560 × 1440, matte (anti-glare), IPS or VA, dims for night use; height and tilt adjustable. Chosen so that the radar picture is larger than the 320 mm diameter of MSC.192(79) Table 2 | 1 | – | – | 8 | [ ] |
| 3 | Ship control monitor | 15–22 inch, 1920 × 1080, touch preferred (USB, no special driver) | 1 | – | – | 8 | [ ] |
| 4 | Instructor monitors | 27 inch, 2560 × 1440, matte | – | 2 | – | 2 | [ ] |
| 5 | Radar control panel with trackball | Desktop panel, USB, no driver (acts as keyboard / game controller; trackball as mouse); backlit keys dimmable to off; analogue GAIN, SEA (STC), RAIN (FTC), BRILL; EBL and VRM encoders; RANGE +/–; ACQ, SEL, CNCL, ENTER; ALARM ACK; STBY/TX; X BAND, S BAND; RINGS; DAY/NIGHT; HL OFF; spare keys. Generic labels, not a maker's | 1 | 1 | – | 9 | [ ] |
| 6 | Ship control unit | USB game controller, no driver: steering wheel or tiller (±35° rudder); autopilot course encoder; AUTO/HAND selector; engine telegraph with 10 positions; whistle button; second steering pump key; guarded emergency stop key | 1 | – | – | 8 | [ ] |
| 7 | Speakers | Desktop pair, alarm and whistle audible in the cubicle | 1 pair | 1 pair | – | 9 pairs | [ ] |
| 8 | Headset with microphone | USB, noise-cancelling microphone, for voice messages | 1 | 1 | – | 9 | [ ] |
| 9 | UPS | Line-interactive; at least 10 minutes at full load for computer and monitors (server and switch: at least 20 minutes) | 1 | 1 | 1 | 10 | [ ] |
| 10 | Network switch | Gigabit Ethernet, managed, all computers and printer plus 4 spare ports | – | – | – | 1 | [ ] |
| 11 | Network cabling | Cat 6, one tested and labelled point per station; private classroom network | 1 point | 1 point | 1 point | 10 | [ ] |
| 12 | Laser printer | A4, network, for reports, marking sheets and examination results | – | 1 | – | 1 | [ ] |
| 13 | External backup drive | 2 TB USB, for the institute's copies of the records | – | – | 1 | 1 | [ ] |
| 14 | Keyboard and mouse | Spare, for set-up | 1 | 1 | 1 | 10 | [ ] |
| 15 | Rack | Small wall-mounted lockable cabinet for switch and server | – | – | – | 1 | [ ] |
| 16 | Spares | One complete radar control panel, one ship control unit, one trackball | – | – | – | 1 set | [ ] |

Status of the hardware support in the software (state this honestly in the application): the radar control
panel is supported by the simulator as a USB keyboard or game controller with keys that can be re-assigned;
**no real panel has yet been tried**. Support for the ship control unit's wheel, telegraph, autopilot knob and
whistle is to be added before delivery (hardware specification, section 9). The Windows installation scripts
have not yet been tried on Windows (`docs/certification/19-WINDOWS-TEST-SHEET.md`).

### 3.2 Simulator room, cubicles and furniture

From the hardware specification, section 7, which follows Training Circular 5 of 2004 and Order 05/2016 as the
institute reads them:

| Item | Requirement | Installed |
|---|---|---|
| Own-ship cubicles | One per own-ship station, at least 4 m², sound-insulated from the others, entry visible to the instructor | [number, size of each] |
| Chart table | In every cubicle, at least A1 (A0 preferred), with a lamp, for manual plotting | [ ] |
| Lighting | Dimmable in every cubicle (night palette) | [ ] |
| Seating | For 3 trainees per display (at most 3 per display) | [ ] |
| Instructor desk | Placed to reach every cubicle quickly | [ ] |
| Air-conditioning | For the room (required where it would exceed 30 °C) | [ ] |
| Electrical points | For every station, on a circuit the UPS units can carry | [ ] |
| Area of the simulator centre | For Annexure IX item 20(f)(iii) | [m²] |

### 3.3 Software

| Item | Details |
|---|---|
| Simulator software | ROC / ARPA radar simulator, version 0.7.0 (the version, build date and commit are shown at the foot of every screen and stored in every exercise record and report) |
| Classroom server | Node.js 18 or later on Windows 11; records kept on the institute's own server |
| Browser | Google Chrome or Microsoft Edge (current) |
| Licence | Signed licence file for [Institute name], [number] displays, valid to [date] (`docs/LICENSING.md`) |
| Change log | Supplier's `CHANGELOG.md`; the institute's own change log under `docs/certification/09-ANNUAL-TEST-PROCEDURE.md`, section 10 |

### 3.4 Plotting equipment (per cubicle; institute to confirm)

[Plotting sheets / radar plotting charts; parallel rulers or plotting triangles; dividers; pencils; erasers;
calculator — institute to list what is supplied.]

### 3.5 Publications

The project has worked from the publications below. The institute must list only what it actually holds in
its library, with editions and numbers of copies.

| Publication | Edition used by the project | Copies held |
|---|---|---|
| STCW Convention and Code (including Table A-II/1, section A-I/12, section B-I/12) | 2017 consolidated edition | [ ] |
| COLREG, International Regulations for Preventing Collisions at Sea, 1972, as amended | [edition] | [ ] |
| IMO Model Course 1.07, Radar navigation at operational level | 2017 edition | [ ] |
| IMO Model Course 1.08, Radar navigation at management level | Draft HTW 5/3/11/Add.1 (`docs/COMPLIANCE-MATRIX.md`) | [ ] |
| IMO Model Course 6.10, Train the simulator trainer and assessor | [edition] | [ ] |
| IMO Resolution A.823(19), performance standards for ARPA | — | [ ] |
| IMO Resolution MSC.192(79), performance standards for radar equipment | — | [ ] |
| DG Shipping Training Circular No. 5 of 2004 | — | [ ] |
| DGS Order No. 05 of 2016 and its corrigendum of 02.12.2016 | — | [ ] |
| Radar and ARPA Manual (Bole, Dineley and later co-authors) | 1st edition 1990 and 3rd edition | [ ] |
| Radar/ARPA textbook (Subramaniam) | [edition] | [ ] |
| Radar Navigation and Maneuvering Board Manual (Pub. 1310) | 7th edition, 2001 | [ ] |
| Operator manual of at least one shipboard radar/ARPA | [maker, model] | [ ] |
| Simulator documentation: user manual, instructor manual, installation guide | v0.7.0 (`docs/USER-MANUAL.md`, `docs/INSTRUCTOR-MANUAL.md`, `docs/INSTALL.md`) | [ ] |
| Others required by the DGS course guideline | [list] | [ ] |

## 4. Item 17: whether the equipment and publications are shared with other courses

The order says that classrooms, labs and simulators of DGS courses must not be shared with non-DGS courses
(1.7.4).

| Equipment or publication | Shared with | Declaration |
|---|---|---|
| Radar simulator room, own-ship stations, instructor station, classroom server | [ROC and ARPA courses only / other DGS courses: list] | [Not shared with any non-DGS course] |
| Classroom for lectures | [list] | [ ] |
| Library and publications | [list] | [ ] |

How the simulator supports a declaration of separation: batches are kept separately on the classroom server,
and every record names its batch, trainee, exercise, date and software version. [Institute to state its
timetable arrangement if the ROC and ARPA courses use the same room, so that the total does not exceed the
simulator hours available.]

## 5. Faculty and instructors (with documents)

Use `docs/course/15-FACULTY-LIST-TEMPLATE.md`. Enclose for each person the documents listed there. The
template also records the staffing rules the project has noted (one Master Mariner per three own ships; at
least half of teaching by full-time faculty; at most 26 simulator teaching hours a week; age limits).

## 6. Simulator description (for the application and for the inspection, Annexure IX item 20(f))

### 6.1 What the simulator is

The ROC / ARPA radar simulator is a software simulator of a ship's radar and ARPA, for training in the use of
radar and ARPA to maintain safety of navigation (STCW Table A-II/1). It runs in a web browser on ordinary
Windows PCs. One page is every station: a trainee display (one own ship with radar, ARPA, AIS targets and ship
controls) or the instructor station. A classroom server on the institute's own network serves the page, relays
messages between stations and keeps the records. No internet connection is needed in use. Optional USB radar
control panels and ship control units give hardware knobs, keys and a trackball.

### 6.2 What it simulates (summary; full lists in the certification set)

- Radar: X and S band; range scales and rings; EBL and VRM; gain, sea clutter (STC), rain clutter (FTC),
  tuning and brilliance that change the picture; head-up (unstabilised), north-up and course-up; relative and
  true motion; sea and ground stabilisation; trails; parallel index lines and navigation lines; echoes painted
  from beamwidth and pulse length; shadow sectors; false, multiple, side-lobe, second-trace and indirect
  echoes; racon and SART; propagation effects.
- ARPA: manual and automatic acquisition; guard zones and exclusion areas; track build-up and preliminary and
  steady vectors; fading, lost target, target swap and processing delay; true and relative vectors; vector
  time; past positions; PPC and PAD graphics; CPA/TCPA alarms; trial manoeuvre; operational warnings;
  instructor-injected gyro and speed errors; self-test against known solutions.
- Alerts and symbols: following MSC.302(87) and SN.1/Circ.243/Rev.2, checked against IEC 62288 and IEC 62388
  (`docs/IEC-CHECK.md`).
- Own ship: six ship types on a manoeuvring model with rudder and engine orders, autopilot, wind, current,
  tidal stream and ship motion in a seaway. Three types are fitted to published turning figures; the others
  are estimates.
- Targets: 28 types with size- and aspect-dependent echo, gradual manoeuvres, programmed tracks.
- Exercise areas: invented areas and four real areas (approaches to Mumbai, Goa, Kochi, Gulf of Kutch) with
  real coastlines, land heights and approximate depths. These are **not charts** (see
  `docs/certification/18-EXERCISE-AREAS-CASE.md`).
- Exercises: 33 marked exercises (ARPA, radar and manual plotting) and six ROC exercises on the ROC tab, mapped
  to STCW A-II/1, Model Course 1.07 and Circular 5/2004 in `docs/SYLLABUS-MATRIX.md` (not yet reviewed by an
  instructor).
- Instructor station: start, halt, reset and restart; change of environment; event and fault injection;
  monitoring of every display; voice and typed messages; replay at 0.25× to 60×; records, reports, marking
  sheets and examination results.
- Records: kept on the classroom server with replays, tamper-evident audit log and a record-check command
  (`npm run verify`), daily backups, export as CSV, JSON and printable report.

### 6.3 Known limitations (state them; the inspector will ask)

- Not type approved; no statement of compliance held (section 6.4).
- All tolerances, points and pass marks in the software are **placeholders** until the institute enters its
  own marking scheme (`docs/certification/17-MARKING-SCHEME-FORM.md`).
- Not yet run on separate PCs on a real network, or on Windows (`docs/certification/19-WINDOWS-TEST-SHEET.md`).
- No instructor has yet signed the realism review (`docs/certification/16-INSTRUCTOR-REVIEW-WORKBOOK.md`).
- The full list: `docs/certification/05-CAPABILITIES-AND-LIMITATIONS.md` and `docs/STANDARD-GAP-ANALYSIS.md`.

### 6.4 Type approval (Annexure IX item 20(f)(ii))

| Question | Answer at the date of this draft |
|---|---|
| Type approval of the simulator obtained? | **No — pending.** [Update if obtained: body, certificate no., date, scope, version covered.] |
| Which approval DGS accepts | Not settled from the documents read. Circular 5 of 2004 says "approved or accepted by the DGS"; the order does not say who issues the type approval. Written guidance has been requested: `docs/certification/14-LETTER-DGS.md`, ref. RSIM-LT-14 (proposed), dated [date]. |
| Class society route | A DNV-ST-0033 Class S (NAV) statement of compliance for radar and ARPA is being prepared: `docs/certification/13-LETTER-DNV.md`, ref. RSIM-LT-13 (proposed), dated [date]. |
| Certification document set | `docs/certification/README.md` (documents 01 to 19, drafts for review) |

**Do not submit the application as if approval were held.** Whether DGS will accept an application or
inspection before the simulator's approval is obtained is a question for the DGS Training Branch.

## 7. Item 24: course manual with syllabus, timetable, evaluation procedure and criteria for passing

The course manual is a separate document. This section records what the project knows to go into it.

| Part of the course manual | ROC course | ARPA course | Where |
|---|---|---|---|
| Course guideline followed | [DGS guideline for the ROC (Radar Observer Simulator) course: state circular and date] | DGS Training Circular No. 5 of 2004 [or the later circular that replaces it] | The May 2020 draft circulars for ROC and ARPA have not been read by the project; check which applies |
| Syllabus | STCW Table A-II/1, "use of radar and ARPA to maintain safety of navigation" (radar items); Model Course 1.07; [DGS ROC syllabus] | STCW Table A-II/1 (ARPA items); Circular 5/2004 ARPA topics | `docs/course/01-ROC-COURSE-MANUAL.md`; `docs/course/02-ARPA-COURSE-MANUAL.md`; `docs/course/05-LESSON-PLANS.md`; `docs/SYLLABUS-MATRIX.md` sections 1 to 3 |
| Hours | 34 hours proposed: 6 h lectures + 24 h simulator + 4 h review and assessment, to be confirmed against the DGS course guideline | 33 hours: 7 lecture, 23 simulator, 3 review and assessment, as recorded by the project from Circular 5/2004. The circular's two annexures do not add up the same way (about 41 hours in the topic list): **institute to confirm from DGS** | Order 05/2016 (4.4, 4.5): syllabus and hours "must be strictly adhered to" |
| Timetable | Proposed day-by-day timetable, to be fitted to the DGS hours | Same | `docs/course/01-ROC-COURSE-MANUAL.md` section 6; `docs/course/02-ARPA-COURSE-MANUAL.md` |
| Exercises used, mapped to the syllabus | Manual plotting exercises 12–21; radar exercises 10, 11, 22–25; ROC tab exercises | ARPA exercises 1–9 and others mapped in the matrix | `docs/SYLLABUS-MATRIX.md` section 5 |
| Evaluation procedure | `docs/course/03-ASSESSMENT-PROCEDURE.md` (RSIM-AP-03, proposed), section 3.2: practicals and an oral, as the project records Circular 5/2004 for the ROSC; objective test and manual plotting test if the institute confirms | Per Circular 5/2004 as recorded: objective test; manual plotting test; simulator demonstration (display set-up, plotting own ship's position, parallel indexing, target information from the ARPA); oral on ARPA operation and the collision regulations | `docs/course/03-ASSESSMENT-PROCEDURE.md`; `docs/ASSESSMENT-CHECK.md` |
| Criteria for passing | [Institute's approved criteria] | [Institute's approved criteria] | `docs/course/13-EVALUATION-CRITERIA.md`; `docs/certification/17-MARKING-SCHEME-FORM.md`. **The project has no pass marks; the software's values are placeholders.** |
| Assessor | The assessor's decision is the prime criterion (STCW Code A-I/12); scores are a guide | Same | `docs/INSTRUCTOR-MANUAL.md` |
| Records | Assessment records kept at least twelve months (4.10) | Same | `docs/course/16-QUALITY-PROCEDURES.md`, procedure QP-03 |

## 8. Items 41 and 42: certificate sample and examination process

| Item | ROC course | ARPA course | Where |
|---|---|---|---|
| 41. Sample certificate | Template | Template | `docs/course/14-SAMPLE-COURSE-CERTIFICATE.md` (format must follow DGS requirements) |
| 42. Examination process | Final examination by the institute (4.10). [Describe: who sets, invigilates and marks; theory test; plotting test; simulator assessment; oral; re-examination rules] | Same, with the four assessment parts of Circular 5/2004 | `docs/course/03-ASSESSMENT-PROCEDURE.md`; `docs/course/13-EVALUATION-CRITERIA.md`; `docs/course/16-QUALITY-PROCEDURES.md` QP-03 and QP-07 |
| How the simulator supports the examination | An examination can be made of several exercises with one result sheet; time limits; every record names the software version, trainee, assessor and the assessor's decision; printable result sheet with the institute's letterhead; records checked for tampering with `npm run verify` | Same | `docs/INSTRUCTOR-MANUAL.md` |

## 9. Checklist of enclosures

Tick when the enclosure is ready. Documents 02, 03 and 13 of `docs/course/` were still being drafted when this
checklist was written; confirm their titles when the set is complete.

| # | Enclosure | ROC | ARPA | Source in the project / institute | Ready |
|---|---|---|---|---|---|
| 1 | Annexure III form, filled and signed (exact form from DGS) | ✔ | ✔ | DGS | [ ] |
| 2 | Processing fee receipt | ✔ | ✔ | Institute | [ ] |
| 3 | Registration / trust deed / section 8 certificate | ✔ | ✔ | Institute | [ ] |
| 4 | In-principle approval letter | ✔ | ✔ | Institute | [ ] |
| 5 | Approval of pre-sea or competency course (eligibility, Schedule I 7.1) | ✔ | ✔ | Institute | [ ] |
| 6 | Ownership or registered lease of the premises | ✔ | ✔ | Institute | [ ] |
| 7 | Layout drawing of the premises and simulator room with cubicle sizes | ✔ | ✔ | Institute; `docs/course/06-ROOM-LAYOUT.md`; hardware specification section 7 | [ ] |
| 8 | Course manual: syllabus, hours, methods, lesson plans | ✔ | ✔ | ROC: `docs/course/01-ROC-COURSE-MANUAL.md`; ARPA: `docs/course/02-ARPA-COURSE-MANUAL.md`; both: `docs/course/05-LESSON-PLANS.md` | [ ] |
| 9 | Timetable | ✔ | ✔ | In the course manuals 01 (section 6) and 02 | [ ] |
| 10 | Evaluation procedure and criteria for passing | ✔ | ✔ | `docs/course/03-ASSESSMENT-PROCEDURE.md`; `docs/course/13-EVALUATION-CRITERIA.md`; `docs/certification/17-MARKING-SCHEME-FORM.md` (filled with the institute's values) | [ ] |
| 11 | Examination process (item 42) | ✔ | ✔ | `docs/course/03-ASSESSMENT-PROCEDURE.md`; this draft section 8 | [ ] |
| 12 | Sample certificate (item 41) | ✔ | ✔ | `docs/course/14-SAMPLE-COURSE-CERTIFICATE.md` | [ ] |
| 13 | Faculty and instructor list with documents | ✔ | ✔ | `docs/course/15-FACULTY-LIST-TEMPLATE.md` | [ ] |
| 14 | Simulator instructor training records | ✔ | ✔ | `docs/course/07-INSTRUCTOR-TRAINING-COURSE.md` | [ ] |
| 14a | Simulator operating procedures | ✔ | ✔ | `docs/course/08-SIMULATOR-OPERATING-PROCEDURES.md` | [ ] |
| 15 | Quality procedures / ISO certificate or plan (within six months, 1.8) | ✔ | ✔ | `docs/course/16-QUALITY-PROCEDURES.md` | [ ] |
| 16 | Equipment list with makes, models, serial numbers (item 16) | ✔ | ✔ | This draft section 3; supplier's delivery note | [ ] |
| 17 | Publications list (item 16) | ✔ | ✔ | This draft section 3.5 | [ ] |
| 18 | Declaration on sharing (item 17) | ✔ | ✔ | This draft section 4 | [ ] |
| 19 | Syllabus matrix (exercises against STCW, MC 1.07, Circular 5/2004) | ✔ | ✔ | `docs/SYLLABUS-MATRIX.md` (after instructor review) | [ ] |
| 20 | Simulator description | ✔ | ✔ | This draft section 6; `docs/certification/04-TECHNICAL-DESCRIPTION.md` | [ ] |
| 21 | Simulator type approval or acceptance (Annexure IX 20(f)(ii)) | ✔ | ✔ | **Not held.** `docs/certification/14-LETTER-DGS.md`, `13-LETTER-DNV.md` | [ ] |
| 22 | Certification document set (philosophy, equipment, alarms, technical description, capabilities and limitations, variety of conditions, link protocol, test programme, annual test, own-ship models, instructor review, marking scheme, exercise areas, Windows test) | ✔ | ✔ | `docs/certification/01` to `19`, index `docs/certification/README.md` | [ ] |
| 23 | Completed Windows test sheet on the installed PCs | ✔ | ✔ | `docs/certification/19-WINDOWS-TEST-SHEET.md` | [ ] |
| 24 | Signed instructor review workbook | ✔ | ✔ | `docs/certification/16-INSTRUCTOR-REVIEW-WORKBOOK.md` | [ ] |
| 25 | First annual test sign-off (on installation) | ✔ | ✔ | `docs/certification/09-ANNUAL-TEST-PROCEDURE.md` | [ ] |
| 26 | Licence for chart data, if licensed charts are imported | if used | if used | `docs/certification/18-CHART-IMPORT.md` | [ ] |
| 27 | Simulator licence (software) | ✔ | ✔ | `docs/legal/09-SOFTWARE-LICENCE-AGREEMENT.md` (when signed), licence file | [ ] |
| 28 | Alternate power and air-conditioning details | ✔ | ✔ | Institute | [ ] |
| 29 | Trainee feedback form (Annexure VIII) | ✔ | ✔ | DGS form; `docs/course/16-QUALITY-PROCEDURES.md` QP-06 | [ ] |
| 30 | Anything else the actual form asks for | | | DGS | [ ] |

## 10. Open questions for the institute

1. Obtain the current Annexure III form and course guidelines from DGS, and check whether the May 2020 draft
   circulars for ROC and ARPA (unread by the project) have been issued in final form.
2. Ask DGS in writing which simulator approval it accepts, and whether it will inspect before the approval is
   obtained (`docs/certification/14-LETTER-DGS.md`).
3. Confirm the ROC and ARPA course hours.
4. Set and approve the marking scheme and pass criteria.
5. Decide whether ROC and ARPA courses share the simulator room, and timetable accordingly.
