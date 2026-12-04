# Change log

Every release that leaves the academy gets a version number here (package.json), and every exercise record
and printed report names the version that made it. Training and study use only; not for navigation.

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
