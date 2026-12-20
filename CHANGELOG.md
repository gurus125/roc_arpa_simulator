# Change log

Every release that leaves the academy gets a version number here (package.json), and every exercise record
and printed report names the version that made it. Training and study use only; not for navigation.

## 0.9.0 (20 Dec 2026): a protected classroom link, faster imported charts

Classroom link (docs/certification/07-LINK-PROTOCOL.md 6.1.1)
- Every display has an identity on the link that no other display can use; the server writes it into
  every message it passes on.
- Once the instructor station has used the station key or a login, the link is protected: only the
  instructor station can pause, run or start the class's exercises and send the class settings (pass
  marks included); records, live pictures and requests for results go to the instructor station only;
  results go back only to the display that asked.
- A record can be replaced only by the display that sent it; the station says so when another tries.
- Every display and the instructor station drop a message that is not of the right shape (a made-up
  record or status could stop a page).
- Still not done: no encryption; the trainees' PIN digests still go to every display.

Radar picture
- Imported chart areas with very long coastlines draw many times faster (about 30 ms a frame with 40,000
  edges before, 2.4 ms now; the picture is the same).

Instructor station
- Each display's card shows its collision alarm limits, and in red when that display gives no collision
  alarm (a limit of 0, the radar not transmitting, the ARPA on standby).

## 0.8.1 (20 Dec 2026): fixes from a review of the whole program

Radar plotting (ARPA) and AIS
- The trial manoeuvre is worked out with the set and drift: a trial of "no change" now gives the live CPA
  and TCPA over the ground and for AIS targets (before, a collision course could show as a clear pass in a
  current). The trial course and speed are a heading and speed through the water; a stopped ship's trial
  turns from her heading.
- "Target has changed course or speed" is no longer raised for every steady target when own ship alters.
- AIS lost targets: the alarm goes when reports come back, is not raised twice, and acknowledging an old one
  no longer puts a live target to sleep. A lost target with no lost alarm is taken off after 600 s
  (placeholder).
- The alert history shows "acknowledged" for an alert that the acknowledgement removes.
- Cancelling the ground reference target returns to sea stabilisation at once.

Classroom server, records and marking
- A very large message to the server could stop it; it is now refused.
- Restoring the oldest backup works; a changed password ends that account's other logins; error messages no
  longer show the server's folders.
- Scores are shown rounded down, so a score below the pass mark never shows as reaching it (69.5% shows as
  69%). Pass or fail is judged on the exact score, as before.
- Two displays started at the same moment can no longer give their records the same id.
- An archived record sent again keeps the assessor's decision.
- ROC set and drift: the true values are no longer shown before an answer is given.
- The correct value of a number answer is shown to 0.1 where the tolerance is tight.
- Multiple-choice options are shown in a shuffled order for each exercise.

Radar picture and traffic
- Sea stabilisation follows a current that changes (set by the instructor, tidal streams) without jumps.
- Buoys and beacons of a real area are no longer removed or renamed when displays are linked.
- Chart import: unclosed areas, files in metres and very large areas are handled.
- Random traffic is never put on land; ships keeping the rules do not turn onto land and slow down instead.
- Going back in time uses much less memory in a real area.

Screen
- Push to talk no longer records and sends a message after a short press.
- Headings and bearings never show 360.0; the course-up bearing scale is at whole bearings.
- The VRM reaches 96 NM. An empty CPA or TCPA limit box keeps the limit (it set 0, which silenced the alarm).
- Panel keys work while the ship control window has the keyboard; held keys are let go when it is lost;
  Enter and Space press a focused button. The picture stays sharp on a screen of another scale.
- TCPA of an opening target shows "---" in every table.

Known limit, not changed: the classroom link has no logins for trainees, so a display on the classroom
network can read or send any message. Keep the network private (hardware specification, section 6).

## 0.8.0 (14 Dec 2026): the ship control unit

Ship control unit (hardware specification, section 9)
- A box that acts as a USB game controller can work the ship: steering wheel, engine telegraph (a lever on one
  axis, or one button per position), autopilot course knob with push, AUTO / HAND selector, whistle, steering
  pump 2 and an emergency stop of the exercise. Each control is learnt on the display (SETTINGS, "Ship control
  unit", LEARN), so the maker's numbering of axes and buttons does not matter; "Now" shows what each control
  reads, for checking at commissioning. What is learnt is kept in that browser.
- The wheel steers in hand steering (35° each way, whole degrees, without flicker at a step) and takes over from
  the screen keys when it is turned; on a change to hand steering the rudder order goes at once to the wheel. The
  telegraph lever takes over when it is moved. With the knob's push learnt the knob sets a course that the push
  then steers ("Course knob: 047° set" under SET COURSE); without it each click changes the course at once.
- The whistle sounds while its button is held. Three seconds after the last blast the blasts are read as a signal
  of rules 34 and 35, shown under VHF/SIGNAL, written in the record and marked where an exercise marks a signal
  (exercise 32). Blast lengths (short up to 2 s, prolonged 4 to 6 s) are placeholders: marking form M137.
- The emergency stop stops the exercise on that display, as PAUSE does, and the record says so.
- A box that acts as a keyboard gets "Ship:" keys under SETTINGS, Control panel (knob, push, AUTO, HAND, whistle
  held, pump 2, emergency stop).
- When the radar's knob box and the ship controls are one box, a tick box says so; otherwise the box with ship
  controls no longer works the radar's knobs as well.
- The boxes are read through the ship control window while it is in front (a browser may give a box's readings
  only to the window with the focus).
- Tried with simulated boxes only (`npm run test:boxes`): the real unit is checked at commissioning (Windows test
  sheet, Part H).

Control panel
- The radar control panel's knobs and buttons are read about every 10 ms; before, every 0.15 s, so a quick press
  of a panel button could be missed.

Documents
- User manual 7c and instructor manual 11b (the ship control unit); operating procedures 4.11 and a fault line;
  Windows test sheet Part H (the real unit and panel); equipment list; marking form M137; hardware specification
  1.1 (section 9: the unit is supported; course knob clicks of at least 50 ms).
- The PDF copies of the documents (`npm run docs:pdf`) left out placeholders written in the text as `<name>`,
  `<server>` and the like, and the PDF of document 18 (chart import) stopped at a `<title>`, three pages short.
  Fixed; the PDFs of documents 03, 07, 09, 18 and 19 are complete again.

## 0.7.1 (11 Dec 2026): bug fixes and faster drawing

Alerts (MSC.302(87) 7.3, 7.4; IEC 62288 Table 2)
- The alert box and the header flash while an alarm or warning waits to be acknowledged; an acknowledged one stays
  shown, steady, marked "(ACK)", until its cause has gone. Before, an acknowledged alarm read "NO ALARM" and the
  header "No Alarms" while the danger was still there.
- A display whose alert sounds are off shows SOUND OFF beside the alert box (and, until the page has been clicked,
  NO SOUND: CLICK THE PAGE while an alert waits).
- An unacknowledged warning repeats every 5 real minutes; before, every 5 minutes of exercise time (every 30 s at 10x).
- AIS alerts are written in the exercise record, so the replay and the debrief show them.

Classroom link and server
- A display ignored the commands sent in its first two seconds (taken for an old backlog): the server now stamps each
  message with its time and the display keeps the commands sent after it opened. This was the intermittent failure of
  the linked-exercise test.
- Records, new trainee accounts and the station's class settings sent while the server was out of reach were lost;
  they are now kept and sent when the server answers again.
- "Check the records" showed a head of the chain that was already stale; it now shows the head after its own log line.
- A forgotten administrator password can be reset on the server's computer: `node scripts/reset-password.mjs`.
- The unused "fault" command was removed.

Marking (every value still a placeholder for the institute)
- The ROC exercises' tolerances can be set at the station and in the institute profile (`scoring.roc`), like the others.
- Exercise 27's course to steer uses the same tolerance as every other course to steer (bearing / course to steer).
- The ROC heavy-traffic record carries its own time allowed (40 min), as its sheet does.
- Each exercise's passing distance is written once; the marking, the prompt and the briefing take it from there.
- The proposed examinations cover the DG Shipping demonstration items: ARPA 22, 23, 24, 1, 5; ROC 22, ROC plotting,
  13, 15, ROC position fixing, 10.

Faster
- Echoes are drawn in batches (one fill per colour and brightness): a full redraw of the radar picture takes about
  10.5 ms instead of 19 ms, measured without graphics hardware; the picture looks the same.
- The side panels are refitted when a panel changes size, not on every change of text on the page.

## 0.7.0 (30 Nov 2026): Phase 10, toward DNV-ST-0033 Class S

- Instructor station: move own ship by a distance on a bearing, with a new heading and speed (2.2.1.2 a);
  start a display from any moment of a recorded exercise's replay, as unmarked practice (2.2.1.6).
- Voice messages on the simulated VHF: "Hold to talk", heard on every station including the instructor's
  (2.2.1.2 c, d). The display shortcuts use their own browser profile that allows the microphone.
- Fix: acknowledged trial, anchor-watch and poor-ground-reference warnings came back unacknowledged at the
  next update; they now stay acknowledged until the cause has gone (MSC.302(87) 7.4). The event log names
  warnings WARNING, not ALARM.
- Fix: the instructor station judged a display gone by the display's own clock; it now uses its own.
- Own-ship models: Appendix A data sheets with sources, simulated manoeuvring trials, printable manoeuvring
  booklet and wheelhouse poster (`scripts/ship-booklet.mjs`), comparison with a real booklet.
- Chart importer for licensed ENC data converted to GeoJSON (`scripts/import-chart-area.mjs`); refuses to run
  without the source, edition and licence. No chart data is included.
- A.823(19) scenario 2: shown to be at the theoretical limit (about 0.76 kn); note for DNV.
- Screen: the data panels beside the picture are scaled to fill the window's height (no empty gaps, larger text)
  and shrink until nothing is cut off at the side, whatever the computer's fonts (`src/ui/fit-columns.ts`).
- Screen: the echoes of ships and buoys are drawn at least a display spot in size, and drawn again over the AIS
  and ARPA symbols so that a symbol never hides its echo (A.823(19) 3.4.7). The radar physics are unchanged.
- Screen: ALARM ACK is a plain key until an alert waits: amber and flashing for a warning, red for an alarm.
- The classroom server reports its version. Windows scripts stop the server process on update and removal.
- Certification document set, drafts for review: `docs/certification/README.md`. Compliance matrix, gap
  analysis and manuals brought in line with the code.

## 0.6.0 (30 Nov 2026): Phase 9e, remaining standard items

- A.823(19) 3.2.1: tests that a target at 100 kn relative speed is acquired (by hand and by a guard zone) and
  tracked to a steady vector. Compliance matrix: Partly to Yes.
- A.823(19) 3.8.2 scenario 2 (one-minute relative speed at 1 NM): left as the known deviation; see PLAN.md.
- Own-ship models from a manoeuvring booklet: not done, waiting for a real ship's booklet.

## 0.5.0 (30 Nov 2026): Phase 9d, installation

- `npm run package`: the release folder and zip for an institute (page, server, install scripts, manuals,
  change log, SHA256SUMS.txt); refuses a page built from another version; never packs data or private keys.
- Windows scripts: `install-server.ps1` (start-up task, firewall for private networks, data folder for
  Administrators only, updates in place), `uninstall-server.ps1`, `install-display.ps1` (kiosk shortcut, or the
  instructor station). NOT YET TRIED ON A WINDOWS PC.
- `docs/INSTALL.md`: installing, updating, removing, and making a release.

## 0.4.0 (30 Nov 2026): Phase 9c, licences

- Signed licence files (Ed25519, checked offline) for the classroom server: institute, number of displays,
  last day. The seller's tool `scripts/licence.mjs` makes the key pair, issues and checks licences.
- The page header shows, in red, a missing, invalid or expired licence, a profile naming another institute,
  or more displays working than licensed. Nothing is switched off (`docs/LICENSING.md`).
- Licensing is off in a build without `server/licence-public.pem`; this build has none.

## 0.3.0 (30 Nov 2026): Phase 9b, records that can be trusted

- The classroom server's audit log is a hash chain: each line carries the SHA-256 of the line before it.
- Every record saved is logged with a digest of its list entry and its replay file; restores and imports
  seal the records again (a restore checks and logs the state first).
- "Check the records" on the instructor station and `npm run verify` on the server's computer check the
  chain and every record, and show the head of the chain to write in the record register.

## 0.2.0 (30 Nov 2026): Phase 9a, ready for other institutes

- Institute profile (`docs/INSTITUTE-PROFILE.md`): name, address, logo, report footer and the institute's own
  marking scheme, set once in `institute.json` (on the classroom server, or built into the page). A profile
  with any error is refused as a whole and the header says so.
- Every printed document has the institute's letterhead and, at its foot, the simulator version.
- Version stamp: version, build date and git commit at the foot of the screen and in every exercise record.
- Alert history list (ARPA menu, Alarms): every alert of the exercise, newest first, with the times it was
  raised, acknowledged and cleared. Closes gap 4 of `docs/STANDARD-GAP-ANALYSIS.md`.

## 0.1.0 (before 30 Nov 2026)

Phases 1 to 8 as described in `PLAN.md`: maths core, radar engine and display, ROC module, ARPA module,
scenarios, instructor station, scoring and replay, classroom server. No release numbers were kept.
