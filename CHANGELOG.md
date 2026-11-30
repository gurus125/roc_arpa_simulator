# Change log

Every release that leaves the academy gets a version number here (package.json), and every exercise record
and printed report names the version that made it. Training and study use only; not for navigation.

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
