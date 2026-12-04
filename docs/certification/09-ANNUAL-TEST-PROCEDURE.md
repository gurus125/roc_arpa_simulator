# Annual test procedure

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.9.3 (annual tests by the organisation), 1.9.1.4 and 1.9.1.5 (programme kept with the simulator; change log) |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held.

## 1. Purpose

DNV-ST-0033 1.9.3.1 asks the organisation that runs a certified simulator to test it at least once a
year, by its own procedure, to show that it is kept in order and still works as certified. 1.9.1.5
asks for a change log, and 1.9.3.2 asks for changes to be reported to DNV without undue delay. This
is that procedure for an institute running this simulator. It is a short version of the full
programme, `08-TEST-PROGRAMME.md`, plus the record, backup, licence and version checks that only the
institute can do.

Keep a copy of this procedure, the approved `08-TEST-PROGRAMME.md` and every completed sign-off sheet
with the simulator (1.9.1.4).

## 2. When, and who

| When | What |
|------|------|
| Once a year at least | The whole procedure, sections 4 to 10, and the sign-off sheet |
| After installing a new release | The whole procedure. A new release is a change to the certified system (section 10) |
| After a restore from backup, or a server PC replaced | Sections 4, 5, 6 and 9 |
| After changing the scoring settings or the institute profile | Section 7 (`docs/INSTRUCTOR-MANUAL.md` section 10 asks for the self-test after any change of scoring settings) |
| Every week (suggested in `docs/INSTRUCTOR-MANUAL.md` section 8) | Section 5.1: write the head of the chain in the record register |

Who: an instructor with an administrator's account on the classroom server, and someone who may
log on to the server PC as a Windows administrator. The person signs section 11.

## 3. What is needed

- The server PC, the instructor station and every display, switched on and linked.
- The supplier's release zip of the installed version, kept apart from the server PC (for the
  checksums).
- The institute's record register (paper or a file that is not on the server PC).
- The completed sign-off sheet of the last annual test, and the change log (section 10).
- About two hours for a classroom of four displays (an estimate, not measured).

Windows commands below are for PowerShell **as Administrator**: the data folder can be read only by
Administrators and SYSTEM (`install/windows/install-server.ps1`). They have not yet been tried on a
Windows PC; see `19-WINDOWS-TEST-SHEET.md`.

## 4. Version and licence check

| # | Do | Expected | Source |
|---|----|----------|--------|
| 4.1 | On the server PC: `Get-Content C:\RadarSim\package.json` | `"version": "0.7.0"` (or the version last recorded in the change log) | `scripts/package.mjs` |
| 4.2 | Read the top entry of `C:\RadarSim\CHANGELOG.md` | The same version | `CHANGELOG.md` |
| 4.3 | On each display and on the station, read the foot of the page | `v` followed by the same version, the build date and commit; and "not type approved", "not for navigation" | `src/ui/institute-boot.ts`, `src/train/institute.ts` |
| 4.4 | `node --version` on the server PC | v18 or later | `docs/INSTALL.md` |
| 4.5 | Compare the program files in `C:\RadarSim` with the supplier's `SHA256SUMS.txt` from the kept zip, for example `Get-FileHash C:\RadarSim\server\server.mjs -Algorithm SHA256` for each file listed | Every hash matches. A difference means a program file was changed after installation | `scripts/package.mjs` |
| 4.6 | Open `http://localhost:8080/api/licence` on the server PC | This build: `{"state":"off","text":""}` (no licence key in the build). A licensed build: state `ok` | `docs/LICENSING.md`, `server/licence.mjs` |
| 4.7 | Look at the header of each page | No red licence text. With licensing on: the expiry date is after the date of the next annual test | `docs/LICENSING.md` |
| 4.8 | Read the latest start block in `C:\RadarSim\data\server-console.txt` | "Licensing: off (this build has no licence key)." or "Licensed to <institute> for <n> displays, until <date>." | `server/server.mjs` |

A one-line check of all files, not yet tried on Windows (run in `C:\RadarSim` with the supplier's
`SHA256SUMS.txt` there):

```
Get-Content SHA256SUMS.txt | ForEach-Object { $h, $f = $_ -split '  ', 2; if ((Get-FileHash -LiteralPath $f -Algorithm SHA256).Hash.ToLower() -eq $h) { "ok   $f" } else { "DIFF $f" } }
```

On Linux the same check is `sha256sum -c SHA256SUMS.txt` (tried on the repository's copy of the
0.6.0 release on 30 Nov 2026: 17 files, all OK).

## 5. Record check

### 5.1 On the server PC

```
cd C:\RadarSim
node scripts\verify-store.mjs C:\RadarSim\data
```

Expected (format as printed by `scripts/verify-store.mjs`):

```
Checked <date and time>
Audit log: chain unbroken, <n> chained lines.
Head of the chain: <64 hexadecimal characters>
Records: <n> checked against their digests.
Result: everything matches.
```

and exit code 0 (`$LASTEXITCODE` in PowerShell). Anything else ("CHAIN BROKEN", a "RECORD" line,
"Result: FAILED"): stop, do not use the records as evidence, and find the cause
(`docs/INSTRUCTOR-MANUAL.md` section 8, "Check the records").

Write the head of the chain, the date, the number of chained lines and of records, and your name in
the record register.

### 5.2 The heads written down before

For each head written in the register since the last annual test:

```
Select-String -Path C:\RadarSim\data\audit.log -SimpleMatch "<head written down>"
```

Expected: at least one line is found (the line with that hash, and the next line, which carries it
as "prev"). No line found means the log no longer passes through that head: it has been rewritten.
Stop and find the cause. (The empty log's head is 64 zeros and is never found in the file.)

There is no tool that does this check: it is a text search. **Gap:** the product could check a
list of written heads itself.

### 5.3 On the instructor station

RECORDS, "Keeping the records", "Check the records". Expected: "Everything matches.", the same
record count as 5.1. The head shown may differ from 5.1 by the station's own check: every check
from the station writes a "verify" line to the log (`server/server.mjs`), the script's check does
not.

## 6. ARPA self-test with test targets

On every display, and on the station's OWN RADAR:

1. Open free practice (not an ROC exercise: the ARPA is off during those). The ARPA must be ON.
2. ARPA tab, ARPA key, "ARPA operation", "Self-test".
3. Read the list under the key and the words on the picture (shown for 30 s of exercise time).

Expected (`src/arpa/tracker.ts`, `runSelfTest`):

| Line | Expected |
|------|----------|
| Tracking and CPA/TCPA T1 | PASS, CPA 0.00 NM, TCPA 30.0 min (expected 0 NM, 30 min) |
| Tracking and CPA/TCPA T2 | PASS, CPA 3.00 NM, TCPA 30.0 min (expected 3 NM, 30 min) |
| Gyro heading input | PASS, signal present |
| Speed log input | PASS, the log speed in kn |
| EPFS (GNSS) input | PASS, position present |
| Radar video, sync, azimuth and heading marker | PASS, signals present |
| Target memory | PASS, n of 40 in use |
| On the picture | ARPA TEST: PASSED, with the test targets T1 and T2 and their vectors |

The two test targets' answers are worked by hand: T1 is 5 NM ahead and closes at 10 kn on a steady
bearing, so it hits in 30 minutes; T2 is 4 NM east and 3 NM north of own ship and moves west at
8 kn, so it passes 3 NM north of own ship in 4/8 hour, 30 minutes.

Then on one display, to show that the test can fail: from the station send "Gyro compass FAILED" to
it, run the self-test, and expect "FAIL Gyro heading input: NO GYRO SIGNAL" and "ARPA TEST:
FAILED". Clear the faults. (The gyro failure also drops every track; acquire again.)

Source: A.823(19) 3.10 (`docs/COMPLIANCE-MATRIX.md`); `docs/USER-MANUAL.md` section 6 (ARPA key).
Automated: `tests/arpa.test.ts` ("self-test passes with good inputs and fails on a gyro failure").
The self-test checks the simulator's own arithmetic and simulated inputs, not the PC's hardware.

## 7. Self-test of the exercises

1. Station, EXERCISES, "Self-test of the exercises", "Run self-test (about half a minute)".
2. Expected: "ALL 33 EXERCISES PASSED". The careful robot scores 100% in every exercise, the wrong
   robot's answers are all rejected, the idle robot is not credited
   (`docs/INSTRUCTOR-MANUAL.md` section 10). The ROC exercises are not included.
3. Any line FAILED: do not use that exercise for assessment until the cause is found. The usual
   cause is a scoring setting changed so that an exercise can no longer be passed or is passed by
   doing nothing (`tests/selftest-3.test.ts`, "the self-test notices a broken exercise").

`npm run selftest` runs the same robots as unit tests. It needs the source repository with its
development tools, which the release does not contain (the release's `package.json` has only
`serve` and `verify`). Where the institute has the source, run it too and keep the output.

## 8. Operational check list

A subset of `08-TEST-PROGRAMME.md`. The item numbers are those of the full programme, where the
procedure and its source are given. Do it on at least two displays and the station; tick each
display.

| TP | Check | Expected | D1 | D2 | D3 | D4 |
|----|-------|----------|----|----|----|----|
| 03 | Restart the server PC; open the station before logging on at the server | Station opens | | | | |
| 06 | Each display from power-on to the simulator's login | Full screen, no address bar; listed in CLASSROOM | | | | |
| 07 | On each assessment display, Alt+Tab, Alt+F4, Ctrl+Esc | Simulator stays on screen (assigned access) | | | | |
| 08 | SETTINGS, RADAR POWER OFF; RADAR key; time the warm-up; transmit | WARM UP about 1.5 min (not over 4 min), STANDBY, picture within 5 s | | | | |
| 09 | SETTINGS, DEFAULT SETTINGS | X band, 6 NM, N UP TM GND, CPA 2 NM, TCPA 12 min | | | | |
| 11 | "Open sea traffic": gain, sea, rain, tune, brilliance | Each control changes the picture as `docs/USER-MANUAL.md` section 5 says | | | | |
| 13 | EBL and VRM on Buoy E at the start, paused | About 080°, 2.2 NM; EBL, VRM and cursor agree | | | | |
| 14 | N UP, C UP, H UP; RM, TM | Modes shown; H UP only with RM | | | | |
| 17 | Acquire Cargo ship A; wait 3 min | Preliminary vector at about 1 min, steady at about 3 min; CPA near 0.54 NM | | | | |
| 18 | Guard 1 with automatic acquisition; Exclude 1 | Acquired in the zone with a warning; nothing in the exclusion area | | | | |
| 21 | TRIAL with a 60° alteration | T shown; trial CPAs listed; tracking continues | | | | |
| 23 | CPA/ALARM: TCPA 30 min with Cargo ship A tracked | Red flashing alarm, three short signals repeated, audible in the room; ALARM ACK stops it | | | | |
| 25 | AIS ON / OFF; select an AIS target | Triangles; data with MMSI | | | | |
| 28 | From the station: Gyro compass FAILED, then Clear faults | H UP unstabilised, warning; back to normal | | | | |
| 30 | From the station: "Set this weather" sea state 5 | Clutter increases at once | | | | |
| 31 | "Traffic: 100 ships on programmed tracks" for 2 min | 100 targets moving smoothly | | | | |
| 32 | From the station: Pause, Run, Back 2 min | Display follows; trainees told | | | | |
| 35 | One ARPA exercise, Finish | Result shown; record reaches the station | | | | |
| 37 | Open that record; replay at 0.25x and 60x | Tracks move; events shown | | | | |

## 9. Backup and restore check

### 9.1 The backups exist

1. Station, RECORDS, "Keeping the records", "Backups, export and instructors' accounts on the
   classroom server" (logged in as administrator). Expected: one backup for each recent day the
   server ran with something to keep, the newest dated today or the last day of use, at most 14 daily
   ones (`ACCOUNT_RULES.keepDailyBackups`, a **placeholder — institute to set**).
2. "Back up the server now". Expected: a new backup in the list and a new folder in
   `C:\RadarSim\data\backups`.
3. "Export everything on the server (one file)". Keep the file away from the server PC as the
   institute keeps its other records.
4. Check that the institute's own file backup of the whole `C:\RadarSim\data` folder ran. The
   server's backups do not hold the instructors' accounts (`docs/INSTRUCTOR-MANUAL.md` section 8).

### 9.2 A restore works (on a test copy, never on the live server)

Not yet tried on Windows. In PowerShell as Administrator on the server PC:

```
$test = "C:\RadarSim-restore-test"
New-Item -ItemType Directory -Force $test | Out-Null
icacls $test /inheritance:r /grant:r "*S-1-5-32-544:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F"
Copy-Item C:\RadarSim\data "$test\data" -Recurse
cd C:\RadarSim
$env:PORT = "8091"; $env:RADAR_SIM_DATA = "$test\data"; node server\server.mjs
```

The first three lines make a folder that only Administrators and SYSTEM can read, as the
installer does for the live data, because the copy holds trainees' names and results. The last line
starts a second server on the copy (`docs/INSTALL.md`, "Without Windows, or without the scripts":
`PORT` and `RADAR_SIM_DATA`). Port 8091 is not opened in the firewall, so only the server PC reaches
it.

1. On the server PC open `http://localhost:8091/instructor`. This is a new address for the browser,
   so the station starts with its own first PIN (0000, `docs/INSTRUCTOR-MANUAL.md` section 1).
   Log in to the server with an administrator's account (copied with the data).
2. "Put the server back to this backup": choose last month's backup. Expected: the records are
   those of that day; a backup "before a restore" has been added.
3. "Check the records". Expected: "Everything matches." (a restore checks and logs first, then
   seals the restored records again).
4. Open one restored record and replay it.
5. Stop the test server (Ctrl+C). Run
   `node scripts\verify-store.mjs C:\RadarSim-restore-test\data`. Expected: "Result: everything
   matches."
6. Delete the test copy: `Remove-Item -Recurse -Force C:\RadarSim-restore-test`.

Write in the register: which backup was restored, the result of steps 3 and 5, and that the copy
was deleted.

## 10. Change log

DNV-ST-0033 1.9.1.5 asks for a change log of every change and every piece of maintenance on the
simulator, with at least the action, the alteration achieved and the date; a copy goes to DNV at
renewal. 1.9.3.2 asks for changes to be reported to DNV without undue delay; a significant change
may need re-certification.

The supplier's `CHANGELOG.md` records what changed in each release. It is not the institute's change
log: the institute keeps its own, for its installation. Enter at least:

- every release installed (old and new version, the build stamp from the foot of the page);
- every change of scoring settings, institute profile, licence file, batches set-up rules;
- every PC, screen, network or Windows change on the simulator's PCs;
- every restore, import, fault found and repair;
- every annual test (this procedure) and its result.

| Date | Action | Alteration achieved | Version before / after | By | Reported to DNV (date) |
|------|--------|---------------------|------------------------|----|------------------------|
| | | | | | |
| | | | | | |
| | | | | | |

**Gap:** the product does not keep this log itself. The server's audit log (`data/audit.log`)
records logins, records, settings saved, backups and restores, but not installations, Windows
changes or repairs.

## 11. Sign-off sheet

Print this page. One sheet per annual test.

| | |
|---|---|
| Institute | |
| Simulator installation (room, server PC name) | |
| Date of this test | |
| Date of the last annual test | |
| Version on the server (4.1) | |
| Build stamp in the foot of the page (4.3) | |
| Node.js version (4.4) | |
| Licence state (4.6) and expiry, if any | |
| Number of displays tested | |
| Checker (name, position) | |

| Section | Result: Pass / Fail / Not done | Notes, and where the evidence is kept |
|---------|--------------------------------|----------------------------------------|
| 4 Version and licence | | |
| 4.5 Program files match the supplier's checksums | | |
| 5.1 Record check on the server: result | | |
| 5.1 Head of the chain (write it in full) | | |
| 5.2 Earlier heads found in the log | | |
| 5.3 Record check at the station | | |
| 6 ARPA self-test, every display and the station | | |
| 6 ARPA self-test fails on a gyro failure | | |
| 7 Self-test of the exercises ("ALL 33 EXERCISES PASSED") | | |
| 7 `npm run selftest` (if the source is held) | | |
| 8 Operational check list (all lines) | | |
| 9.1 Backups present; backup made now; export kept | | |
| 9.2 Restore on a test copy; check passed; copy deleted | | |
| 10 Change log brought up to date | | |
| 10 Changes since the last test reported to DNV | | |

Faults found and what was done:

```



```

| | Name | Signature | Date |
|---|------|-----------|------|
| Checked by | | | |
| Reviewed by (head of department or quality manager) | | | |
