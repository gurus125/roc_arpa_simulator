# Quality procedures for the radar simulator courses (ROC and ARPA)

| | |
|---|---|
| Title | Quality procedures for the ROC and ARPA simulator courses |
| Institute | [Institute name] |
| Document no. | RSIM-QP-16 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

## 0. Purpose and how these procedures fit

DGS Order No. 05 of 2016 asks an approved institute to have a quality system to the applicable ISO standard
within six months of its first course (1.8), to keep assessment records for at least twelve months (4.10), and
to collect trainee feedback (Annexure VIII, which includes a score for "Simulator arrangement / Computer
programs"). DNV-ST-0033 assumes that a user of a certified simulator has a quality system (1.3.3), and asks for
an annual test (1.9.3) and a change log (1.9.1.5). These procedures cover what is particular to the radar
simulator courses. They are written in the style of ISO 9001 and are meant to be **inserted into the
institute's own quality management system (QMS)**, not to replace it. Where the institute's QMS already has a
procedure (for example document control or internal audit), use that one and keep only the simulator-specific
steps here.

These are drafts. The roles, document numbers, frequencies marked [ ] and forms must be set by the institute.
No pass mark, tolerance or accuracy limit is set here: those come from the institute's approved marking scheme
(`docs/certification/17-MARKING-SCHEME-FORM.md`).

### 0.1 Procedures in this document

| No. | Procedure | Institute QMS no. | ISO 9001:2015 clause (for orientation only; QM to confirm against the standard) |
|---|---|---|---|
| QP-01 | Document control | RSIM-QP-16/QP-01 (proposed) | 7.5 |
| QP-02 | Course delivery and course records | RSIM-QP-16/QP-02 (proposed) | 8.5.1, 8.5.2 |
| QP-03 | Assessment and records retention | RSIM-QP-16/QP-03 (proposed) | 8.6, 7.5.3 |
| QP-04 | Simulator maintenance and annual test | RSIM-QP-16/QP-04 (proposed) | 7.1.3, 7.1.5 |
| QP-05 | Change control of the simulator software | RSIM-QP-16/QP-05 (proposed) | 8.5.6, 6.3 |
| QP-06 | Trainee feedback | RSIM-QP-16/QP-06 (proposed) | 9.1.2 |
| QP-07 | Complaints and appeals | RSIM-QP-16/QP-07 (proposed) | 9.1.2, 10.2 |
| QP-08 | Nonconformity and corrective action | RSIM-QP-16/QP-08 (proposed) | 10.2 |
| QP-09 | Internal audit | RSIM-QP-16/QP-09 (proposed) | 9.2 |
| QP-10 | Management review | RSIM-QP-16/QP-10 (proposed) | 9.3 |

### 0.2 Roles (placeholders)

| Role in these procedures | Held by (post in the institute) |
|---|---|
| Principal | [ ] |
| Management Representative / Quality Manager (QM) | [ ] |
| Course In-charge (CI), ROC and ARPA | [ ] |
| Simulator Instructor / Assessor (SI) | [ ] |
| Simulator Administrator (SA): administrator account on the classroom server; Windows administrator on the server PC | [ ] |
| Records Officer (RO) | [ ] |
| Internal Auditor (IA): independent of the work audited | [ ] |
| Supplier contact for the simulator software | [Supplier name, contact] |

### 0.3 Records named in these procedures

| Record | Kept by | Where | Minimum retention |
|---|---|---|---|
| Master list of controlled documents | QM | [ ] | Current + [ ] |
| Batch file: attendance, timetable as run, instructor log | CI | [ ] | [ ] |
| Simulator exercise records with replays, assessor's decisions, examination result sheets | RO / SA | Classroom server `data` folder and institute backups | **12 months minimum** (Order 05/2016 4.10); [institute period] |
| Record register (weekly head of the audit chain, verify results) | SA | [ ] | As the exercise records |
| Annual test sign-off sheets and the institute's change log | SA | With the simulator (DNV-ST-0033 1.9.1.4) | Life of the simulator + [ ] |
| Feedback forms and analysis | CI / QM | [ ] | [ ] |
| Complaints and appeals register | QM | [ ] | [ ] |
| Nonconformity and corrective action reports | QM | [ ] | [ ] |
| Internal audit plans and reports | QM | [ ] | [ ] |
| Management review minutes | QM | [ ] | [ ] |

---

## QP-01 Document control

**Purpose.** Ensure that everyone uses the current approved version of the course documents, the simulator
documents and the marking scheme, and that obsolete versions are withdrawn.

**Scope.** Course manuals, timetables, evaluation procedures and marking schemes, exercise sheets and marking
sheets printed from the simulator, the institute profile (`data/institute.json`), these procedures, the
simulator's user and instructor manuals and installation guide, the certification document set
(`docs/certification/`), and forms.

**Responsibility.** QM owns the procedure; CI approves course documents; Principal approves the marking scheme
and course manual before submission to DGS; SA controls the institute profile and scoring settings on the
server.

**Procedure.**

1. Every controlled document carries: title, document no., version, date, status (DRAFT / APPROVED /
   WITHDRAWN), approver, and page numbering. Simulator documents also state the simulator version they
   describe.
2. Drafts are reviewed by [role] and approved by [role]. Approval is recorded on the document or in the
   master list.
3. QM keeps a master list: document, version, date, approver, where it is held, copy holders.
4. Distribution: controlled copies to [instructor station, simulator room file, library, CI]. Uncontrolled
   copies are marked "UNCONTROLLED COPY".
5. **Marking scheme.** The approved tolerances, points, pass marks and time limits are entered in the
   institute profile (`scoring`) so that every new station and every "reset" uses them
   (`docs/INSTITUTE-PROFILE.md`). After entering, SA runs the exercise self-test
   (`docs/certification/09-ANNUAL-TEST-PROCEDURE.md` section 7) and records the result. A profile with any error
   is refused as a whole and the header shows "INSTITUTE PROFILE NOT USED": SA checks the header after every
   change.
6. Changes follow the same review and approval; the version number is raised and the change is described.
   A change to the marking scheme of an approved course is checked against the DGS approval before use [and
   notified to DGS if required].
7. Obsolete versions are withdrawn from use, marked WITHDRAWN, and one copy archived.
8. External documents (STCW, Model Courses, DGS orders and circulars, IMO resolutions, operator manuals,
   supplier's `CHANGELOG.md`) are listed with edition; QM checks for new editions and DGS circulars
   every 6 months (proposed).

**Records.** Master list; approved documents; withdrawn archive copies; profile change entries in the change
log (QP-05).

---

## QP-02 Course delivery and course records

**Purpose.** Deliver each batch of the ROC and ARPA courses as approved, and keep evidence that it was.

**Responsibility.** CI plans and supervises; SI delivers; SA prepares the simulator; RO keeps the batch file.

**Procedure.**

1. **Before the batch.** CI confirms: course approval current; batch size within the limit (at most 24, at most
   3 trainees per display); faculty available and qualified, with the staffing rules met
   (`docs/course/15-FACULTY-LIST-TEMPLATE.md`); timetable follows the approved syllabus and hours (Order
   05/2016 4.4, 4.5).
2. SA checks the simulator: version at the foot of the screen matches the approved version in the change log;
   licence header shows no warning; institute profile in use (no "INSTITUTE PROFILE NOT USED"); every display
   linked to the instructor station; the operational check list of `docs/certification/09-ANNUAL-TEST-PROCEDURE.md`
   section 8 done at the start of each batch (proposed).
3. SA creates the batch on the instructor station and the trainees' accounts. Trainees' personal data are
   entered only as needed (QP-03 step 9).
4. **Each session.** SI briefs, runs the exercises assigned, monitors displays, and debriefs using the replay.
   SI notes in the instructor log any fault, interruption, or deviation from the timetable.
5. Attendance is taken per session and signed by SI.
6. Any simulator fault that affects training is raised as a nonconformity (QP-08); lost time is made up and
   recorded.
7. **After the batch.** CI checks that the full syllabus and hours were delivered; RO closes the batch file;
   feedback is collected (QP-06).

**Records.** Batch file: timetable as run, attendance, instructor log, list of exercises run per trainee, faults
and make-up sessions.

---

## QP-03 Assessment and records retention

**Purpose.** Assess trainees fairly to the approved scheme, issue certificates only to those found competent,
and keep assessment records safe and unaltered for at least twelve months.

**Responsibility.** SI / assessor assesses and decides; CI reviews results; Principal signs certificates; RO and
SA keep the records.

**Procedure.**

1. Assessment follows the approved evaluation procedure and criteria for passing (course manual, item 24 of the
   application). The simulator's scores are a guide; **the assessor's decision is the prime criterion** (STCW
   Code A-I/12). The assessor records the decision on each simulator record.
2. Before each examination SA confirms that the scoring settings in use are the approved ones (QP-01 step 5)
   and that the software version is the approved one.
3. Theory test, plotting test and oral are marked on the institute's forms; simulator assessments on the
   simulator's records and printed result sheets.
4. CI reviews and signs the result sheet for the batch. Certificates are issued only on the signed result,
   using the approved format (`docs/course/14-SAMPLE-COURSE-CERTIFICATE.md`), entered in the certificate
   register, and [uploaded to the DGS system as required].
5. **Retention.** All assessment records — simulator records with replays, result sheets, written papers,
   oral records, assessors' decisions — are kept for **at least 12 months** after the examination (Order
   05/2016 4.10), or [institute period] if longer.
6. **Backups.** The classroom server keeps daily backups for the last 14 days only (`data/backups`). This is
   **not** enough for 12-month retention. SA therefore weekly (proposed) copies a backup, or
   the whole `data` folder, to the institute's external backup drive and to [a second location], labelled by
   date. The copies are kept for the retention period.
7. **Integrity check.** SA runs the record check (`npm run verify`, or
   `node scripts\verify-store.mjs C:\RadarSim\data`) weekly and before every inspection (proposed), and writes the head
   of the audit chain and the result in the record register. A failed check (a log line changed, removed or
   added, or a record changed outside the simulator) is a nonconformity (QP-08) and is reported to the
   Principal at once.
8. **Security.** The records and backups are not encrypted. The server PC and backup drives are kept in a
   locked place; the `data` folder is never put on a shared or public drive; access is by named accounts only.
9. **Personal data.** Only the personal data needed for the course and certificate are entered. Access is
   limited to staff who need it. The supplier has no access unless the institute invites it for support.
10. **Disposal.** After the retention period, records are disposed of by [method], recorded in the register,
    and approved by [role].
11. **Inspection.** For a DGS / MMD inspection or audit, RO exports the requested records (CSV, JSON or
    printable report) and SA runs the record check in the inspector's presence if asked.

**Records.** Result sheets; simulator records; certificate register; record register (verify results, chain
heads, backup copies made); disposal records.

---

## QP-04 Simulator maintenance and annual test

**Purpose.** Keep the simulator in order, and show at least once a year that it still works as installed (and,
if certified, as certified).

**Responsibility.** SA carries out; SI who is a qualified radar instructor assists with the operational checks;
QM reviews the sign-off.

**Procedure.**

1. **Daily / per session:** operational check of each display before use (picture, controls, panel keys,
   sound, link to the instructor station). Faults are written in the instructor log and the maintenance log.
2. **Weekly:** record check and chain head (QP-03 step 7); backup copy (QP-03 step 6).
3. **Annually, and after every new release, restore from backup, or server PC replacement:** run
   `docs/certification/09-ANNUAL-TEST-PROCEDURE.md` (version and licence check with file checksums, record
   check, ARPA self-test with test targets, exercise self-test, operational check list, backup and restore
   check, change log), as its section 2 says for each case.
4. Complete and sign the sign-off sheet (its section 11). Keep it with the simulator, with the test programme
   (`docs/certification/08-TEST-PROGRAMME.md`).
5. Any item that fails is a nonconformity (QP-08). The simulator is not used for examinations until the
   failure is corrected or the CI and QM decide in writing that it does not affect the assessment.
6. Hardware: maintenance under the supplier's warranty and annual maintenance contract; UPS batteries checked
   every 6 months (proposed); spare panel and trackball kept.
7. Every maintenance action is entered in the institute's change log (QP-05 step 6).

**Records.** Instructor and maintenance logs; annual test sign-off sheets; change log.

---

## QP-05 Change control of the simulator software

**Purpose.** Ensure that only approved, tested versions of the simulator are used for courses, that every
change is traceable, and that the certifying body (if any) is told of changes as required.

**Background.** The simulator's version, build date and commit are shown at the foot of every screen and
stored in every exercise record and printed report, so a result can always be traced to the program that
marked it. The supplier's `CHANGELOG.md` records what changed in each release; it is **not** the institute's
change log. DNV-ST-0033, as the project describes it, requires a change log of every change and maintenance
(1.9.1.5), says that a change that substantially alters performance needs DNV approval (1.5.3.3) and that changes
are reported to DNV without undue delay (1.9.3.2); the version that is tested is the version that is certified.
At the date of this document the simulator holds no certificate; these steps apply as soon as one is held, and
are good practice before.

**Responsibility.** SA installs; CI and QM approve the change for course use; QM notifies DNV / DGS as needed.

**Procedure.**

1. **Request.** A change (new release, scoring settings, institute profile, licence file, PC, screen, network or
   Windows change) is requested on [form] with the reason.
2. **Review.** For a new release, SA and CI read the supplier's `CHANGELOG.md` entry and decide: does it change
   the radar or ARPA behaviour, the exercises, or the marking? The supplier's statement on whether the release
   alters performance is recorded.
3. **Substantial change.** If the simulator is certified and the change may substantially alter performance
   (DNV-ST-0033 1.5.3.3), QM notifies DNV **before** using the new version for certified training and waits for
   DNV's view. If DGS approval of the course or simulator names a version, QM checks whether DGS must be told.
4. **Install and test.** SA keeps the previous release zip and its `SHA256SUMS.txt`, installs the new one by the
   update procedure (`docs/INSTALL.md`), and runs the whole annual test procedure (QP-04 step 3).
5. **Release for use.** CI and QM sign that the version may be used for courses. Until then, the previous
   version stays in use.
6. **Log.** SA enters the change in the institute's change log (`docs/certification/09-ANNUAL-TEST-PROCEDURE.md`
   section 10): date, action, alteration achieved, version before and after, by whom, date reported to DNV.
   The server's audit log records settings, backups and restores but not installations or Windows changes, so
   those must be written in by hand.
7. **Scoring settings.** Any change of the scoring settings outside the approved marking scheme is not allowed
   for examinations. Values fixed in the program can only be changed by a new release from the supplier
   (`docs/certification/17-MARKING-SCHEME-FORM.md`, part 2), which then goes through this procedure.
8. **Unauthorised change.** Program files that do not match `SHA256SUMS.txt` are a nonconformity (QP-08).

**Records.** Change requests; change log; release approvals; notifications to DNV / DGS; kept release zips and
checksums.

---

## QP-06 Trainee feedback

**Purpose.** Collect and act on trainees' views of each batch, including the simulator.

**Responsibility.** CI collects and analyses; QM reviews trends; Principal acts on them at management review.

**Procedure.**

1. At the end of each batch, every trainee fills in the DGS feedback form (Order 05/2016 Annexure VIII), which
   includes a score for "Simulator arrangement / Computer programs", plus [any institute questions, for example
   on realism of the radar picture, controls, exercises, debrief].
2. Forms are collected anonymously [or as DGS requires] and [submitted on e-Samudra / to DGS as required].
3. CI tabulates the scores per item and per batch and lists the comments.
4. A score below [threshold set by the institute] for any item, or a repeated comment, is raised as a
   nonconformity or an improvement action (QP-08).
5. Simulator-related comments are passed to SA and, where they concern the software, to the supplier.
6. Trends are reported to management review (QP-10).

**Records.** Completed forms; batch analysis; actions raised.

---

## QP-07 Complaints and appeals

**Purpose.** Handle complaints about courses and appeals against assessment results fairly and on time.

**Responsibility.** QM registers and tracks; an appeal is decided by [Principal / appeal panel] who did not make
the original decision.

**Procedure.**

1. A complaint or appeal is received in writing [within [ ] days of the result, for appeals] and entered in the
   register with a number and date; acknowledged within [ ] days.
2. **Appeal against a simulator assessment.** The appeal panel reviews the simulator record with its replay,
   the assessor's decision and the approved criteria. SA runs the record check on that record first, to show
   that it is unaltered. The panel may replay the exercise at any speed.
3. The panel decides: result stands, re-assessment, or result changed. The decision and reasons are given in
   writing within [ ] days.
4. A complaint about the simulator (fault, unfair exercise) is investigated with SA and, if needed, the supplier.
5. Where the complaint or appeal shows a nonconformity, raise it under QP-08.
6. [Information to the complainant on further recourse to DGS, if any.]

**Records.** Register; investigation notes; decisions; corrective actions.

---

## QP-08 Nonconformity and corrective action

**Purpose.** Correct problems and remove their causes so that they do not recur.

**Sources.** Simulator faults; failed integrity check; failed annual test item; files not matching checksums;
profile not used; course delivered outside the approved syllabus or hours; staffing rule not met; feedback,
complaints and appeals; internal and external audits; DGS / MMD inspection deficiencies (major and minor).

**Responsibility.** Anyone may raise; QM registers and tracks; the owner named takes action; QM verifies.

**Procedure.**

1. Record the nonconformity on [form]: what, where, when, evidence, who found it.
2. Immediate correction (containment): for example, stop using an affected display or version for examinations;
   re-assess affected trainees if a result may be wrong; restore records from a verified backup.
3. Find the cause.
4. Decide corrective action, owner and due date.
5. QM checks that the action was done and was effective; closes the report.
6. Assess whether the nonconformity affected certificates already issued, and act.
7. Inspection deficiencies are closed and reported to DGS / MMD within the time they set.

**Records.** Nonconformity and corrective action reports; register.

---

## QP-09 Internal audit

**Purpose.** Check that these procedures are followed and effective.

**Responsibility.** QM plans; IA audits (not auditing their own work); auditee's head corrects.

**Procedure.**

1. Annual audit plan covering every procedure here at least once a year (proposed), and more often where problems were
   found.
2. Audit checklist includes at least: current versions in use (QP-01); batch files complete (QP-02); records for
   the last 12 months present, backed up, and passing the record check (QP-03); annual test done and signed
   (QP-04); software version in use matches the approved one and the change log (QP-05); feedback analysed
   (QP-06); complaints closed (QP-07); actions closed (QP-08); staffing rules met.
3. IA reports findings; nonconformities go to QP-08.
4. QM reports the audit results to management review.

**Records.** Audit plan; checklists; reports.

---

## QP-10 Management review

**Purpose.** Top management reviews the simulator courses and decides on improvements and resources.

**Responsibility.** Principal chairs; QM prepares; CI and SA attend.

**Procedure.**

1. Held at least once a year (proposed) and after any major change (new release, inspection).
2. Inputs: status of previous actions; DGS / MMD inspection results and approval status; simulator approval
   status (type approval / DNV); results of internal audits; feedback trends including the simulator score;
   complaints and appeals; nonconformities; pass and fail rates [as information, not targets]; annual test
   results; changes to DGS requirements, STCW or IMO documents; supplier support and licence renewal;
   resources (faculty, hardware, room).
3. Outputs: decisions and actions with owners and dates; resources; changes to procedures or the marking scheme.

**Records.** Minutes with decisions and actions.
