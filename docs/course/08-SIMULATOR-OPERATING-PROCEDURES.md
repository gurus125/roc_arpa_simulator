# Simulator operating procedures (daily)

| | |
|---|---|
| Title | Simulator operating procedures for the ROC / ARPA simulator room |
| Institute | [Institute name] |
| Document no. | RSIM-OP-08 (proposed; replace with the QMS number) |
| Version | draft 1 |
| Date | 4 Dec 2026 |
| Status | DRAFT — for review and approval by the institute |
| Simulator | ROC / ARPA radar simulator v0.7.0 — training simulator, not type approved (approval pending) |

**This is a training simulator. It is not type approved and holds no approval or certificate of any
kind. It is not for navigation.**

## 0. About this document

- "IM *n*" means `docs/INSTRUCTOR-MANUAL.md` section *n*; "UM *n*" means `docs/USER-MANUAL.md`
  section *n*; "INSTALL" means `docs/INSTALL.md`; "ATP *n*" means
  `docs/certification/09-ANNUAL-TEST-PROCEDURE.md` section *n*; "WTS" means
  `docs/certification/19-WINDOWS-TEST-SHEET.md`.
- Square brackets, such as [Simulator administrator], are for the institute to fill in.
- The paths below assume the default installation: program in `C:\RadarSim`, records in
  `C:\RadarSim\data`, port 8080 (INSTALL). Write the institute's own here if different:
  program `C:\RadarSim` (default), data `C:\RadarSim\data` (default), server address http://[server address]:8080 (8080 is the default port).
- **The Windows scripts and the kiosk shortcuts have not yet been tried on a Windows PC** (INSTALL,
  first paragraph; WTS section 1). Linked displays have been proved with separate browsers on one
  computer, not yet on separate PCs (IM 7). Try every step of this document in the room before the
  first class, and correct it where the room differs.

### Roles

| Role | Who | Does |
|------|-----|------|
| Duty instructor | [name / rota] | Opens and closes the room, runs the class, fills in the logbook |
| Simulator administrator | [name] | Holds an administrator account on the classroom server and Windows administrator rights on the server PC; backups, record checks, faults beyond the duty instructor |
| Deputy administrator | [name] | As above, when the administrator is away. Keep at least two administrator accounts (section 9, "forgotten instructor password") |
| Supplier | [name] | Program faults, licence (section 10) |

---

## 1. Room opening checks

Do these before switching anything on. Write anything wrong in the logbook (section 11).

| # | Check | OK |
|---|-------|----|
| 1.1 | The room is used only for DGS courses (DGS Order 05/2016 paragraph 1.7.4, as recorded in `docs/STANDARD-GAP-ANALYSIS.md`) | |
| 1.2 | Air-conditioning on; room temperature not above 30 °C (DGS Order 05/2016 paragraph 2.8.2). Reading: [ ] °C | |
| 1.3 | Mains power on. UPS units show normal (no fault or battery light) [UPS model and what "normal" looks like] | |
| 1.4 | Network switch on, its lights normal [location of the switch / rack] | |
| 1.5 | Every display: screens, control panel, ship control unit (wheel, telegraph, course knob), ship control screen, speakers and headset connected (`docs/course/06-ROOM-LAYOUT.md`) | |
| 1.6 | Instructor station: two screens, printer with paper | |
| 1.7 | Logbook, record register and plotting sheets in the room | |
| 1.8 | Nothing left from the last class on the displays (notes, USB sticks) | |

## 2. Start-up order

The server starts by itself when the server PC starts, even before anyone logs on, and Windows
restarts it if it stops (INSTALL, "Server PC"; the task "Radar Simulator Server"). The displays and
the station are web pages served by it.

| Step | Do | Expected |
|------|----|----------|
| 2.1 | UPS units on (if they are switched off at night) | |
| 2.2 | Network switch on | Lights normal |
| 2.3 | Server PC on. Do not log on unless needed | The server is reachable after Windows has started. Time it once and write it here: [ ] minutes (WTS B-01) |
| 2.4 | Instructor's PC on. Open the shortcut "Radar Simulator - Instructor" | A normal browser window at the station's PIN screen (WTS E-03). Type the PIN |
| 2.5 | If the station uses the server store: RECORDS, "Keeping the records", "Log in to the server" with your own account | Logged in (IM 8) |
| 2.6 | Each display PC on, logged on as the trainees' Windows user. Open the "Radar Simulator" shortcut, or wait for it to open by itself if it was made with `-AtLogon` | The simulator fills the screen with no address bar or tabs, at the first screen (INSTALL; UM 1) |
| 2.7 | On each display choose "Free practice without names" for the check of section 4 | The display appears in the station's CLASSROOM with a small picture |

Do not open a display by typing the server's address in an ordinary browser window: the microphone
for voice messages works only through the shortcuts (IM 6; INSTALL).

## 3. Version and licence check

Each day, at the station and on each display:

| # | Check | Expected | Source |
|---|-------|----------|--------|
| 3.1 | Read the foot of the page | `v0.7.0`, the build date and the commit, the same on every page; "not type approved", "not for navigation" | `docs/INSTITUTE-PROFILE.md`; ATP 4.3 |
| 3.2 | Read the page header | The institute's short name. No red text | `docs/LICENSING.md` |
| 3.3 | If there is red text, hold the mouse over it and write the reason in the logbook. See section 9 | NO LICENCE, LICENCE NOT VALID, LICENCE EXPIRED, PROFILE NOT THE LICENSED INSTITUTE, *n* DISPLAYS, LICENSED FOR *m*, or INSTITUTE PROFILE NOT USED | `docs/LICENSING.md`; `docs/INSTITUTE-PROFILE.md` |

A version different from the one in the logbook means the program has been changed. Do not use it
for assessment until the administrator has done the checks for a new release (ATP 2).

The licence check never stops the simulator: a class is never cut off (`docs/LICENSING.md`).

## 4. Checking each display

Before each class [or: each morning], on every display that will be used. Tick per display.

| # | Check | How | Expected | D1 | D2 | D3 | D4 |
|---|-------|-----|----------|----|----|----|----|
| 4.1 | Listed at the station | Station, CLASSROOM | Card with a moving small picture | | | | |
| 4.2 | Radar on | Look at the RADAR key in the heading of PICTURE & RADAR CONTROL. If RADAR: OFF, press it, wait for WARM UP (about 1.5 minutes) and STANDBY, press again | A picture (UM 2). A new page starts with the radar ON (IM 1) | | | | |
| 4.3 | Standard state | SETTINGS, DEFAULT SETTINGS (confirm) | X band, 6 NM, N UP TM GND, CPA 2 NM, TCPA 12 min (UM 8) | | | | |
| 4.4 | Controls | RANGE − / +; GAIN, SEA, RAIN, BRILL bars; EBL 1 and VRM 1 on an echo | Each changes the picture (UM 3, UM 4, UM 5) | | | | |
| 4.5 | Panel keys and knobs | Press three keys of the hardware panel (for example range up, gain, ALARM ACK); turn the first four knobs | Each works its function (SETTINGS, Control panel lists the keys; knobs 1–4 are gain, sea, rain, brilliance: UM 7b) | | | | |
| 4.6 | Ship control window | SHIP CONTROL in the header | Opens on the ship control screen (UM 7) | | | | |
| 4.7 | Sound | Click once on the page; MENU, VHF/SIGNAL, press 1 SHORT | The whistle is heard from the speakers. ARPA tab, ARPA key: "Audible alarms" is ticked | | | | |
| 4.8 | Headset and microphone | VHF/SIGNAL, hold "Hold to talk", say the display number, release | The station hears it; the radio log shows "[voice, n s]" (IM 6) | | | | |
| 4.9 | Messages | Station, CLASSROOM, "Message to all displays" | A box under the header on each display (UM 8) | | | | |
| 4.10 | Clock of the PC | Windows clock on the task bar | Correct date and time, India Standard Time (IST, UTC+05:30) (see section 9, "display clock wrong") | | | | |
| 4.11 | Ship control unit (if fitted) | MENU, SETTINGS, "Ship control unit": press a button of the unit, then work each control and watch the "Now" column. Then close the menu: HAND STEERING, turn the wheel 10° to port; put the telegraph lever at HALF; selector to AUTO; two clicks of the course knob and push it; a short blast on the whistle | Now shows each control as it is worked (wheel amidships at its centre mark, each telegraph position by name, AUTO / HAND, PRESSED). The rudder order follows the wheel; the HALF key lights; the steering goes to AUTOPILOT; the set course changes by 2°; the whistle is heard while held (UM 7c) | | | | |

Then choose the person icon at the top right to go back to the first screen for the trainees
(UM 1).

## 5. Running a class

The detail is in IM 1 to IM 9 and in `docs/course/07-INSTRUCTOR-TRAINING-COURSE.md` M4.

**Before the trainees sit down**

1. BATCHES: the batch is there, with the names and the assigned exercises. Trainee accounts on if the
   institute uses them (IM 1a, IM 2).
2. EXERCISES, "Scoring settings": the institute's approved values, not changed since the last
   self-test. If they were changed, run "Self-test of the exercises" (IM 10).
3. Print the exercise sheets for the briefing (EXERCISES, "Exercise sheets"; IM 8a).
4. For an assessment: displays locked (kiosk shortcut; Windows assigned-access account where set up:
   IM 12). Examination parts saved (IM 9c).

**During the class**

5. Trainees log in with their names (and PINs) at their displays (UM 1).
6. Start the exercise from CLASSROOM (IM 2). Follow with "Needs attention", the class table, Watch
   and Observe (IM 6a).
7. Write in the logbook any fault, any restart, and any act that is not written in the record by the
   simulator.

**After each exercise**

8. Trainees press Finish, write and save their debrief notes (UM 9). Each record reaches the
   station's RECORDS (IM 8). Check it is listed before the trainees leave the display.
9. Decisions and debrief as IM 8 and IM 8a.

## 6. End of day

| # | Do | Expected | Source |
|---|----|----------|--------|
| 6.1 | Every exercise finished and debrief notes saved on each display | | UM 9 |
| 6.2 | Station, RECORDS, "Records, replay and reports": every exercise of the day is listed, from every display | One line per finished exercise. If one is missing, section 9 | IM 8 |
| 6.3 | The records reached the server: no exercise of the day only in the browser. In "Keeping the records" the station uses the server key or an account | Records kept on the server | IM 8 |
| 6.4 | RECORDS, "Keeping the records", "Check the records" | "Everything matches." If not: stop, section 9 | IM 8; ATP 5.3 |
| 6.5 | Once a week (proposed: the last teaching day of the week): write the head of the chain shown by the check, the date, the number of records and your name in the record register [register ref] | Written | IM 8; ATP 2, 5.1 |
| 6.6 | Print or save any reports needed (as PDF) | | IM 8 |
| 6.7 | "Log out of the server"; log out of the station (person icon) | | IM 8; IM 1 |
| 6.8 | Close the simulator on each display (Alt+F4 closes the kiosk browser: INSTALL) and shut the display PCs down | | |
| 6.9 | Shut down the instructor's PC | | |
| 6.10 | Server PC: [leave on / shut down] — institute to decide. If shut down, do it last, after 6.2–6.4, from Windows Start, Shut down | The daily backup is made when the server starts and checked every hour (IM 8), so a server that runs during the day makes it | IM 8 |
| 6.11 | Network switch and UPS: [leave on / switch off] | | |
| 6.12 | Air-conditioning off; room locked | | |
| 6.13 | Logbook line signed | | Section 11 |

## 7. Weekly and other regular tasks

| Task | When | By | Source |
|------|------|----|--------|
| Head of the chain written in the register (6.5) | Weekly (proposed: the last teaching day of the week) | Duty instructor or administrator | IM 8 |
| Server-side record check: as Administrator in PowerShell, `cd C:\RadarSim`, then `node scripts\verify-store.mjs C:\RadarSim\data`. Expected "Result: everything matches." | Weekly (proposed) | Administrator | INSTALL "Updating"; ATP 5.1 |
| External copy of the records (section 8.3) | Weekly (proposed: the last teaching day of the week) | Administrator | Section 8 |
| ARPA self-test on every display | At the start of each course (proposed) | Duty instructor | ATP 6 |
| Self-test of the exercises | After any change of scoring settings or institute profile, and at the start of each course (proposed) | Administrator | IM 10; ATP 7 |
| Restore test on a test copy | Every 6 months (proposed; at least yearly) | Administrator | ATP 9.2 |
| Annual test procedure | Once a year at least, and after a new release | Administrator | ATP |

## 8. Backups

The project gives the server's own daily backups and keeps 14 of them. The other frequencies below
are the institute's choice: fill them in.

### 8.1 Daily, automatic (the server)

- The server backs itself up once a day, at its start and then checking every hour whether today's is
  made. It keeps the last 14 days in `C:\RadarSim\data\backups` (IM 8; the 14 is a placeholder in
  `server/server.mjs`, `ACCOUNT_RULES`).
- A server backup holds the records with their replays, the list and the class settings. **It does
  not hold the instructors' accounts** (IM 8).
- Check weekly that the newest backup is dated today or the last day of use: station, RECORDS,
  "Keeping the records", "Backups, export and instructors' accounts on the classroom server" (ATP 9.1).

### 8.2 Manual

Make a backup at once with "Back up the server now" (IM 8):

- before installing a new release (INSTALL, "Updating");
- before a restore or an import (the server also makes its own "before a restore" and "before an
  import" backups: IM 8);
- at the end of each course [and at other times the institute chooses].

### 8.3 Weekly external copy

1. Station, RECORDS, "Keeping the records", "Export everything on the server (one file)". Save the
   file (IM 8).
2. On the server PC, as Administrator, copy the whole folder `C:\RadarSim\data` (it holds the
   accounts, the audit log, the licence and the profile, which the server backups do not all hold).
   The folder can be read only by Administrators and SYSTEM (INSTALL).
3. Put both on the external drive [drive label], in a folder named with the date.
4. Keep the drive locked away from the server PC [place]. A second drive is kept [off site / place].
5. Write in the logbook: date, what was copied, drive, name.

Neither the store nor the backups are encrypted, and they hold trainees' names and results. Keep them
as the institute keeps its other records (IM 8) [institute's data protection procedure ref].

### 8.4 Retention

Assessment records are kept **at least twelve months** (DGS Order 05/2016 paragraph 4.10, as recorded
in `docs/STANDARD-GAP-ANALYSIS.md`). The institute keeps them for at least 12 months (DGS Order 05/2016 4.10, as the project records it).

- The server keeps every record until it is deleted at the station. Deleting a record at the station
  deletes it on the server too (IM 8). Do not delete records within the retention period.
- The server's own backups cover only 14 days. The weekly external copies (8.3) are what cover the
  year: keep them for at least 12 months (DGS Order 05/2016 4.10, as the project records it). Do not overwrite a copy that is still within the retention period.
- The station's browser keeps only the newest 60 exercises in full and 300 more in short (IM 8): it
  is not the record.

### 8.5 Restore

Restoring the live server is for the administrator only, and only after the cause of the problem is
known. "Put the server back to this backup" first keeps what the server holds now in a backup of its
own (IM 8). Practise on a test copy first, as ATP 9.2. Write every restore in the logbook and in the
institute's change log (ATP 10).

## 9. Fault handling

Write every fault in the logbook (section 11), with the time and what was done. If a fault happens
during an assessment, the assessor decides whether the attempt stands, and writes why.

| Symptom | Likely cause | Action |
|---------|--------------|--------|
| **A display cannot connect**: the page does not load, or it says "server out of reach (trying again)" | Server PC off, asleep or still starting; network cable or switch; the classroom network set to Public in Windows (the firewall rule is for Private networks only); the shortcut points to a wrong address or port | Check another display. If all fail, see the next line. If one fails: check its cable; on its PC try `http://[server]:8080/api/licence` in a browser; if the address is wrong, make the shortcut again with `install-display.ps1 -Server http://[server]:8080` (INSTALL). A display that was linked comes back by itself when the server is back (IM 7) |
| **The server is not answering** (every display "server out of reach", the station cannot reach the records) | Server PC off or asleep; the server stopped; the network | Check the server PC is on and not asleep (it must not sleep during classes: WTS B-03). Windows should restart the server within about a minute (INSTALL; not yet tried: WTS B-04). As Administrator: `Get-ScheduledTask -TaskName "Radar Simulator Server"`; if not Running, `Start-ScheduledTask -TaskName "Radar Simulator Server"`. Read the end of `C:\RadarSim\data\server-console.txt`. If still not answering, restart the server PC. Call the administrator. After it is back, check that the exercises finished meanwhile are in RECORDS (6.2) |
| **Red text in the header about the licence** | No `licence.json`; licence changed or for another key; expired (by the server PC's date); `institute.json` names another institute; more displays working than licensed (`docs/LICENSING.md`) | Carry on with the class: nothing stops working. Hold the mouse over the text and write the reason in the logbook. Tell the administrator. Administrator: check `C:\RadarSim\data\licence.json` is there; check the server PC's date; check the name in `institute.json`; close displays not in use (a display counts while it has reported in the last 3 minutes). Otherwise contact the supplier (section 10) |
| **INSTITUTE PROFILE NOT USED** in the header | An error in `institute.json`; the whole profile is refused and the placeholders are used | Hold the mouse over it to read the errors. Do not run marked assessments until fixed: the institute's marking scheme is not in use. Administrator corrects the file (`docs/INSTITUTE-PROFILE.md`) |
| **Picture frozen** | (a) "PICTURE FREEZE" across the picture: the "Picture FROZEN" fault from the station (IM 5). (b) The exercise is paused: PAUSE / RUN in the header, or paused from the station. (c) NO RADAR PICTURE with RADAR SIGNAL LOST: a radar signal fault (IM 5). (d) Radar in STANDBY (UM 2). (e) The browser has stopped responding: the clock and the cursor readout do not change either | (a), (c): station, CLASSROOM, "Clear faults" on the card, if it was not meant. (b): Run. (d): press the RADAR key. (e): reload the page (F5) or close and open the shortcut. The manuals do not say what of an exercise in progress survives a reload: treat that attempt as lost, start the exercise again from the station, and write it in the logbook |
| **No sound** | The page has not been clicked since it was opened (browsers allow sound only after a click or a key press on the page: `src/ui/alarm-sound.ts`); "Audible alarms" unticked (ARPA tab, ARPA key); "Silence sound 30 s" was pressed (UM 6); Windows volume muted or low; sound going to the headset instead of the speakers, or the reverse | Click once on the page. Tick "Audible alarms". Check the Windows volume and the output device. Test with VHF/SIGNAL, 1 SHORT |
| **Microphone not allowed** ("The browser allows the microphone only on a secure page..." or "The microphone was not allowed or is not connected.") | The display was opened by typing the address, not with the shortcut (`src/ui/voice.ts`; IM 6); the browser was not allowed the microphone; headset not plugged in, or Windows privacy settings block the microphone | Close it and open the "Radar Simulator" shortcut made by `install-display.ps1`. Allow the microphone when the browser asks. Check the headset plug and Windows microphone settings. Typed messages still work meanwhile (UM 8) |
| **Panel keys not working** | The cursor is in a text box (the keys do nothing while typing: UM 7b); a key was given another function (SETTINGS, Control panel, "Set"); the panel or knob box is unplugged or not yet found; the robot student is running on that display (it holds back keys: IM 10a) | Click on the picture, then try again. Check SETTINGS, Control panel. Unplug and plug the panel in again; turn a knob so that the browser finds the knob box. Note: no real hardware panel has yet been tried with the simulator, only simulated inputs (IM 13) |
| **Ship controls not working** (wheel, telegraph, course knob, whistle) | The unit is unplugged, or not yet found by the browser (it shows a box only after one of its buttons is pressed); the display was opened another way than with its shortcut (the learnt controls are kept for the shortcut's browser and address); the controls were never learnt on this display, or the server's address changed; the steering is on the autopilot (the wheel works in hand steering only) or on hand steering (the knob works on the autopilot only); a SETTINGS screen is learning a control (the unit does nothing meanwhile) | MENU, SETTINGS, "Ship control unit": press a button of the unit and read the "Connected" line; watch "Now" while working the control. "not connected": plug the unit in again and press one of its buttons. "not learnt": LEARN it (UM 7c). Meanwhile the screen keys of the ship control window still work. Note: no real unit has yet been tried with the simulator, only simulated inputs (IM 11b) |
| **Power failure / on UPS** | Mains failure | If the station is still up: CLASSROOM, "Pause all". If power is not back within [n] minutes, or the UPS shows low battery: shut the displays down, then the instructor's PC, then the server PC last (6.8–6.10). The UPS gives [n] minutes [institute to measure]. When power returns: start in the order of section 2; the server starts by itself; do 6.2 and 6.4 (records listed; "Check the records"). Exercises cut off are started again. DGS Order 05/2016 paragraph 2.12.3 asks for alternate power where power fails often |
| **A record is missing at the station** | The trainees did not press Finish; the display was not linked when it finished (server out of reach); the display was opened as a file or from a hosted copy (no classroom server: IM 7); the record is on the server but no longer in the browser (the browser keeps the newest 60: IM 8); the station is not using the server store | Ask the trainees whether they pressed Finish. In RECORDS, "Keeping the records", check the station uses the server key or an account; look under "On the server" and use "Bring this exercise back with its replay". On another station: "Take the batches and settings from the server". If still missing, write it in the logbook; the trainee repeats the exercise if needed. Never type a result in by hand |
| **Record check FAILED** ("CHAIN BROKEN", a "RECORD" line, "Result: FAILED") | A log line changed, removed or added; a record or replay changed outside the simulator (IM 8) | **Stop.** Do not use the records as evidence. Do not delete, restore or import anything. Tell the administrator and [quality manager] the same day. Administrator: export everything (8.3) and copy the data folder as it is; run `node scripts\verify-store.mjs C:\RadarSim\data` and keep the output; search the heads written in the register (ATP 5.2); find the cause before any restore (ATP 5.1). Record in the logbook and change log |
| **Forgotten instructor password** | | Another administrator gives the account a new password: "Set password" (IM 8). After 5 wrong passwords that name must wait 15 minutes (placeholders, IM 8). If no administrator can log in (the only administrator has forgotten the password): on the server PC, in the program folder, run `node scripts/reset-password.mjs "<name>" --admin`; it prints a new password, which the administrator then changes (IM 8, "A forgotten password"). Keep two administrator accounts all the same (Roles, above) |
| **Forgotten station PIN** (the instructor PIN of the station page) | | Keep the PIN in [sealed envelope / place]. If it is lost: clear that browser's stored data for the simulator, which sets the PIN back to 0000 and removes the records held only in that browser (records on the classroom server stay) (IM 8, "A forgotten password") |
| **A trainee has forgotten his or her PIN** | | Station, BATCHES, "Trainee accounts of this batch", "Reset PIN". The trainee chooses a new one at the next login (IM 1a) |
| **Display clock wrong** (Windows date or time wrong on a display) | Wrong time zone, battery, or no time source | A record's date and start time are taken from the clock of the display PC that made it (`src/ui/main.ts`). Set the Windows date, time and time zone [institute time source]. Write in the logbook which records carry a wrong time; do not change the records |
| **Server PC clock wrong** | As above | The server PC's date decides whether the licence has expired, the day of each daily backup, and the times in the audit log (`server/server.mjs`; `docs/LICENSING.md`). Administrator sets it right and writes it in the logbook |
| The display has left kiosk mode or the simulator has closed | Alt+F4 or Alt+Tab, which kiosk mode alone does not block (INSTALL; IM 12) | Open the "Radar Simulator" shortcut again. For assessments use a Windows assigned-access account (IM 12) |
| The ship control window does not open | Pop-up windows blocked | Allow pop-up windows for the page and press SHIP CONTROL again (UM 7). How it behaves in kiosk mode has not been tried (IM 12) |

## 10. Escalation and supplier contact

| Level | Who | When | Contact |
|-------|-----|------|---------|
| 1 | Duty instructor | Every fault: follow section 9 | [phone] |
| 2 | Simulator administrator | Server not answering after a restart; licence or profile text; record missing; any record check FAILED; backups; passwords | [name, phone, e-mail] |
| 3 | Head of department / quality manager | Record check FAILED; a class or assessment lost; anything that may affect a trainee's result | [name, phone, e-mail] |
| 4 | Supplier | Program faults; licence; a fault the administrator cannot clear | [supplier name, phone, e-mail, support hours, contract ref] |

**What to send the supplier.** The version and build stamp from the foot of the page; what was done
and what was seen (a photograph of the screen helps); the exact text of any message; the last lines of
`C:\RadarSim\data\server-console.txt`. Do not send the `data` folder or records unless the institute
has agreed it: they hold trainees' names and results (IM 8).

Faults found and repaired go in the institute's change log as well as the logbook (ATP 10).

## 11. Logbook (template)

One line per session. Keep the logbook in the room. Keep filled pages for at least 12 months (proposed, the period DGS Order 05/2016 4.10 sets for assessment records).

| Date | Session (am / pm, course, batch) | Stations used (S = station, D1–D[n]) | Version on screen | Checks done (sections 1, 3, 4) | Faults (time, display, symptom) | Actions taken | Records listed and "Check the records" result | Duty instructor (name, signature) |
|------|----------------------------------|----------------------------------------|-------------------|--------------------------------|---------------------------------|---------------|-----------------------------------------------|-----------------------------------|
| | | | | | | | | |
| | | | | | | | | |
| | | | | | | | | |
| | | | | | | | | |

Weekly line (section 6.5 and 8.3):

| Week ending | Head of the chain written in register (Yes / No) | External copy made (drive, folder) | Newest server backup date | Administrator (name, signature) |
|-------------|----------------------------------------------------|------------------------------------|---------------------------|---------------------------------|
| | | | | |
| | | | | |

## 12. Placeholders to fill in

[Institute name], document number (RSIM-OP-08 is a proposal), roles and contacts (section 0, 10), program and data paths and server
address, UPS model and runtime, start-up time of the server, day of the weekly tasks, frequency of the
server-side check, ARPA self-test, self-test of the exercises and restore test (section 7), external
drive labels and places (8.3), retention period (8.4), time source (section 9), where the station PIN
is kept, logbook retention.

| Version | Date | Change | By |
|---------|------|--------|----|
| draft 1 | 4 Dec 2026 | First draft | [name] |
