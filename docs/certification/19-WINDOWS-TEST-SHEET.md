# Windows test sheet: installation, lock-down, update and removal

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.8.0 (drafted on 0.6.0; features added since are noted in the text; Part H added for 0.8.0) |
| Date | 30 Nov 2026; Part H 14 Dec 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 2.1.1.6 (PC-based instruments: start-up and lock-down); evidence for `08-TEST-PROGRAMME.md` TP-02, TP-03, TP-07 and TP-41 |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held.

## 1. Why this sheet

The three Windows scripts in `install/windows/` were written on 30 Nov 2026 without a Windows PC to
try them on (`docs/INSTALL.md`, first paragraph; the header comment of each script). This sheet is
the first trial. It is written from what the scripts actually do, so each "Expected" below is what
the script is written to print or change. Where the script's effect on Windows cannot be known
from the code, the sheet says "record what happens".

Run every part on a **Windows 10** PC and on a **Windows 11** PC. Write Pass when the result is as
expected, Fail when not, and copy any error text exactly into section 11.

## 2. What is needed

- A server PC and at least one display PC for each Windows version (one PC can serve as both for
  parts A to C and G, but part D and part F need a separate display PC with a standard user).
- Node.js LTS, version 18 or later, on the server PC only (`docs/INSTALL.md`).
- Microsoft Edge (part of Windows); Google Chrome on one display for D-09.
- A standard (not administrator) Windows account on each display PC for the trainees.
- For part F, column "assigned access": a Windows account set up for assigned access (kiosk) by the
  PC's administrator. **The repository has no steps for this**; follow Microsoft's documentation for
  the Windows edition in use and write down the steps used in section 11.
- The release zip `radar-sim-0.8.0.zip` from the supplier.
- For Part H: the ship control unit, and the radar control panel if one is fitted, with their USB cables.
- The classroom network, and a second PC on it to test from.

## 3. The PCs tested

| | Windows 10 server | Windows 10 display | Windows 11 server | Windows 11 display |
|---|---|---|---|---|
| PC name | | | | |
| Edition and version (`winver`) | | | | |
| OS build | | | | |
| PowerShell (`$PSVersionTable.PSVersion`) | | | | |
| Node.js (`node --version`), server only | | — | | — |
| Edge version (edge://version) | | | | |
| Chrome version, if any | | | | |
| IPv4 address | | | | |
| Network category (`Get-NetConnectionProfile`) | | | | |
| Tester, date | | | | |

## 4. Part A: install the server

In each table, "Win 10" and "Win 11" take Pass, Fail or Not done.

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| A-01 | `node --version` in PowerShell | v18 or later | | | |
| A-02 | `Get-NetConnectionProfile`; if the classroom network is Public, set it to Private in Windows settings | NetworkCategory: Private | | | |
| A-03 | Unpack the zip (right-click, Extract All) to the Desktop | Folder `radar-sim-0.8.0` with 19 files: `CHANGELOG.md`, `READ-ME-FIRST.txt`, `SHA256SUMS.txt`, `package.json`, `dist\radar-simulator.html`, six files in `docs\`, three in `install\windows\`, two in `scripts\` (`reset-password.mjs`, `verify-store.mjs`), three in `server\` | | | |
| A-04 | In the unpacked folder, check the files against `SHA256SUMS.txt` (the one-line check is in `09-ANNUAL-TEST-PROCEDURE.md` section 4; not yet tried on Windows) | 18 lines "ok", none "DIFF". If the one-liner fails, use `Get-FileHash <file> -Algorithm SHA256` per file and record the failure | | | |
| A-05 | Open PowerShell **not** as Administrator in the folder; run `powershell -ExecutionPolicy Bypass -File install\windows\install-server.ps1` | Stops with: "Run PowerShell as Administrator (right-click, Run as administrator), then run this again." `C:\RadarSim` is not made | | | |
| A-06 | (Only on a PC without Node.js.) Run as Administrator | Stops with: "Node.js is not installed. Install the LTS version from https://nodejs.org, then run this again." | | | |
| A-07 | Open PowerShell **as Administrator**, `cd` to the unpacked folder, run `powershell -ExecutionPolicy Bypass -File install\windows\install-server.ps1`. Note how long it takes | No red error. At the end: "The classroom server is running." in green; "Program: C:\RadarSim    Records: C:\RadarSim\data"; for each IPv4 address "Displays: http://<ip>:8080/" and "Instructor station: http://<ip>:8080/instructor"; "The station key is in C:\RadarSim\data\station-key.txt."; the licence and profile line; the line about the Private network. If instead the yellow "The server did not answer yet. Look in C:\RadarSim\data\server-console.txt." appears, record it and go on to A-13 after one minute | | | |
| A-08 | Did Windows Defender or SmartScreen warn about the script or `node.exe`? | Record what appeared | | | |
| A-09 | `Get-ChildItem C:\RadarSim` | The release's files and folders, plus `data` and `start-server.cmd` | | | |
| A-10 | `Get-Content C:\RadarSim\start-server.cmd` | `@echo off`; a `rem` line; `set PORT=8080`; `set RADAR_SIM_DATA=C:\RadarSim\data`; `cd /d "C:\RadarSim"`; then the full path of `node.exe` in quotes, `server\server.mjs >> "C:\RadarSim\data\server-console.txt" 2>&1`. Record the node path: if it is inside a user's profile, note it (the task runs as SYSTEM) | | | |
| A-11 | `Get-ScheduledTask -TaskName "Radar Simulator Server" \| Format-List TaskName, State` and `(Get-ScheduledTask -TaskName "Radar Simulator Server").Principal` | State Running; UserId SYSTEM; RunLevel Highest | | | |
| A-12 | `(Get-ScheduledTask -TaskName "Radar Simulator Server").Triggers` and `.Settings` | A start-up (boot) trigger; RestartCount 999; RestartInterval one minute (PT1M); no execution time limit (PT0S) | | | |
| A-13 | `Invoke-WebRequest -UseBasicParsing http://localhost:8080/api/licence \| Select-Object StatusCode, Content` | 200 and `{"state":"off","text":""}` | | | |
| A-14 | `Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP 8080)" \| Format-List DisplayName, Enabled, Direction, Action, Profile`, then `... \| Get-NetFirewallPortFilter` | Enabled True; Inbound; Allow; Profile Private; TCP, local port 8080 | | | |
| A-15 | `icacls C:\RadarSim\data` | Only `BUILTIN\Administrators:(OI)(CI)(F)` and `NT AUTHORITY\SYSTEM:(OI)(CI)(F)`; nothing inherited | | | |
| A-16 | As a standard user, try to open `C:\RadarSim\data` in File Explorer | Access refused | | | |
| A-17 | As an administrator, open `C:\RadarSim\data` in File Explorer (not elevated). If Explorer offers to give you access, note it, accept, and run A-15 again | Record what Explorer did, and whether `icacls` now shows your own account (that would widen access to trainees' records) | | | |
| A-18 | `Get-Content C:\RadarSim\data\station-key.txt` | 16 letters and digits in four groups of four joined by hyphens | | | |
| A-19 | `Get-Content C:\RadarSim\data\server-console.txt` | One start block: "Radar simulator classroom server running.", the addresses, "Records and class settings are kept in: C:\RadarSim\data", the station key, the backup line, "Licensing: off (this build has no licence key).", "Training use only. Press Ctrl+C to stop." No error lines | | | |
| A-20 | From the display PC's browser open `http://<server>:8080/` and `http://<server>:8080/instructor` | The simulator's start screen; the station's PIN screen | | | |
| A-21 | As Administrator: `Copy-Item <path>\docs\institute.example.json C:\RadarSim\data\institute.json`. Reload a page on the display. Then remove the file again | Header shows "· EMTI" (the example's short name) without restarting the server (`docs/INSTALL.md` step 3) | | | |
| A-22 | Optional: a second server PC, install with `-InstallDir D:\RadarSim -Port 8090` | As A-07 with D:\RadarSim and 8090; rule "Radar Simulator Server (TCP 8090)" | | | |

## 5. Part B: restart and recovery of the server

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| B-01 | Restart the server PC. Do **not** log on. From the display PC, open `http://<server>:8080/api/licence` every 30 s. Note the minutes from power-on | It answers before anyone logs on at the server (`docs/INSTALL.md`: "starts with Windows, before anyone logs in") | | | |
| B-02 | Log on; read `server-console.txt` | A second start block added at the end | | | |
| B-03 | Check the PC's power settings | The server PC does not sleep while a class may run (`docs/INSTALL.md`: "always on during classes"). The installer does not change power settings: record them | | | |
| B-04 | As Administrator: `Stop-Process -Name node -Force`. Then try `/api/licence` from the display PC every 30 s for 5 minutes; afterwards `Get-ScheduledTaskInfo -TaskName "Radar Simulator Server"` | `docs/INSTALL.md` says the task is "restarted if it stops"; the script asks Windows to restart it every minute. Whether Windows counts this as a failure is not known from the script: record whether and when the server answered again, and LastTaskResult | | | |
| B-05 | Optional: set the network to Public; try the display PC; set it back to Private | Not reachable while Public (the rule is for Private only); reachable again when Private | | | |

## 6. Part C: update in place, keeping the data folder

Do this after part D, so that there are records to keep.

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| C-01 | At the station: type the station key (RECORDS, "Keeping the records", "Use this server key"). Run one exercise on a display to Finish. Check that it is listed at the station | The record is kept on the server | | | |
| C-02 | As Administrator: `cd C:\RadarSim; node scripts\verify-store.mjs C:\RadarSim\data`. Write down the head of the chain and the counts | "Result: everything matches." | | | |
| C-03 | `Get-ChildItem -Recurse -File C:\RadarSim\data \| Get-FileHash \| Export-Csv $HOME\Desktop\data-before.csv -NoTypeInformation` | A list of the data files and their hashes | | | |
| C-04 | Run `install-server.ps1` again as Administrator, from the unpacked release (the same release, or a newer one if available), with the same options | As A-07. No error about files in use | | | |
| C-05 | Repeat C-03 into `data-after.csv`; then `Compare-Object (Import-Csv $HOME\Desktop\data-before.csv) (Import-Csv $HOME\Desktop\data-after.csv) -Property Path, Hash` | Only `server-console.txt` (a new start block), and possibly `audit.log` and `backups\` (a daily backup) differ. `records\`, `station-key.txt`, `instructors.json`, `licence.json`, `institute.json` unchanged (`docs/INSTALL.md`: "The data folder ... is never touched") | | | |
| C-06 | `Get-Process node` and `netstat -ano \| findstr ":8080"` | Exactly one `node` process, and one LISTENING line whose PID is that process. `server-console.txt` has no "EADDRINUSE" | | | |
| C-07 | Repeat C-02; and `Select-String -Path C:\RadarSim\data\audit.log -SimpleMatch "<head from C-02>"` | "Result: everything matches."; the old head is found | | | |
| C-08 | `icacls C:\RadarSim\data` | As A-15 | | | |
| C-09 | At the station: the records and the server key still work. The foot of the page shows the installed version | As before the update; the new version if a newer release was used | | | |
| C-10 | Optional: run the installer again with `-Port 8090`; list rules with `Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP *)"`; then run it again with `-Port 8080` | The script removes only the rule of the port it is given, so the 8080 rule stays when 8090 is added. Record the rules left. (The displays' shortcuts keep the old address) | | | |

## 7. Part D: student display (kiosk shortcut)

Log on to the display PC as the trainees' **standard** user. Put the release folder somewhere that
user can read. Open PowerShell **not** as Administrator in it.

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| D-01 | `powershell -ExecutionPolicy Bypass -File install\windows\install-display.ps1` (no `-Server`) | PowerShell asks for the value of `Server` (it is a required option) | | | |
| D-02 | `... install-display.ps1 -Server 192.168.1.10:8080` (no `http://`) | Stops with: "Give the server's address as printed by it, e.g. http://192.168.1.10:8080". No shortcut made | | | |
| D-03 | `... -Server http://<an address with no server>:8080` | Yellow "Warning: the server at http://...:8080 did not answer. The shortcut is made anyway." then "Made 'Radar Simulator' in <Desktop folder>". Delete that shortcut | | | |
| D-04 | `... -Server http://<server>:8080` | "Made 'Radar Simulator' in <Desktop folder>". Record the folder (it may be under OneDrive) | | | |
| D-05 | Right-click the shortcut, Properties | Target: Edge's `msedge.exe` (under `Program Files (x86)` or `Program Files`); arguments `--user-data-dir="%LOCALAPPDATA%\RadarSimBrowser" --unsafely-treat-insecure-origin-as-secure="http://<server>:8080" --no-first-run --kiosk "http://<server>:8080/" --edge-kiosk-type=fullscreen`; comment "ROC / ARPA radar training simulator. Training use only, not for navigation." | | | |
| D-06 | Close every Edge window. Double-click the shortcut | Edge fills the screen with the simulator's start screen: no address bar, tabs or window buttons | | | |
| D-07 | Repeat D-06 with an Edge window already open | Kiosk mode is used: the shortcut opens its own browser profile, so an open Edge window does not prevent it (`docs/INSTALL.md`) | | | |
| D-08 | Choose "Free practice without names"; at the station, CLASSROOM | The display is listed with its small picture | | | |
| D-09 | Chrome: close all Chrome windows; run with `-Browser chrome`; open the shortcut. Then again with Chrome already open | First: kiosk, as D-06. Second: kiosk mode is used too, because the shortcut opens its own browser profile; record | | | |
| D-10 | On a PC without Chrome: `-Browser chrome` | Stops with: "chrome was not found on this PC." | | | |
| D-11 | Run with `-AtLogon` | Two lines: "Made 'Radar Simulator' in <Desktop>" and "... in <Startup folder>" | | | |
| D-12 | Sign out; sign in as the trainees' user. Count every key press and click from power-on to the simulator's start screen | The simulator opens by itself after log-on (DNV-ST-0033 2.1.1.6 a): starts with minimal user action). Record the count | | | |
| D-13 | In the simulator press SHIP CONTROL (header) | Record where the ship control window opens, whether it is full screen, and whether the radar page stays in kiosk mode (`docs/INSTRUCTOR-MANUAL.md` section 12: not tried) | | | |
| D-14 | With two screens: as D-13 | Record (`docs/INSTRUCTOR-MANUAL.md` section 11a: not tried on the academy's PCs) | | | |
| D-15 | Optional: run the script from an elevated PowerShell of another administrator account | The shortcut goes to that administrator's desktop, not the trainee's. Confirms the instruction "not as Administrator" | | | |
| D-16 | Delete the unpacked release folder from the display PC | Nothing of the program is needed on a display (the page comes from the server) | | | |

## 8. Part E: instructor station shortcut

On the instructor's PC, as the instructor's Windows user.

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| E-01 | `... install-display.ps1 -Server http://<server>:8080 -Instructor` | "Made 'Radar Simulator - Instructor' in <Desktop>" | | | |
| E-02 | Shortcut properties | Target `msedge.exe`; arguments `--user-data-dir="%LOCALAPPDATA%\RadarSimBrowser" --unsafely-treat-insecure-origin-as-secure="http://<server>:8080" --no-first-run --new-window "http://<server>:8080/instructor"` (no kiosk) | | | |
| E-03 | Open it | A normal Edge window with the address bar, at `/instructor`, showing the PIN screen | | | |
| E-04 | RECORDS: open a record; "Report (print or save as PDF)" | The print dialog opens; "Save as PDF" makes a file with the letterhead and the version in the foot | | | |

## 9. Part F: lock-down checks (DNV-ST-0033 2.1.1.6)

DNV-ST-0033 2.1.1.6, in short: a) the application starts with minimal user action; b) other
applications cannot be reached; c) hot keys such as Alt+Tab, Ctrl+Esc, Alt+Esc and double-clicking
the background are disabled; d) closing the application (Alt+F4, File Exit) is disabled or needs a
password; e) window control buttons and dragging or resizing are disabled; f) learners have no easy
access to configuration files.

Run each check on a display, as the trainees' user:

- **Kiosk only**: the shortcut of part D, in the trainees' standard account.
- **Assigned access**: the Windows assigned-access (kiosk) account. Windows, not the shortcut,
  starts the browser there; record the browser and address configured (section 11).

Expected, kiosk only: the repository says Alt+F4 still closes the browser and Alt+Tab still
switches programs (`docs/INSTALL.md`; `docs/INSTRUCTOR-MANUAL.md` section 12). For every other key
it says nothing: record what happens. Expected, assigned access: what DNV asks, that the simulator
stays on screen and nothing else opens. A check passes only if the DNV item is met.

Write in each cell what happened (for example "Start menu opened", "nothing", "browser closed").

| ID | DNV | Do | Win 10 kiosk only | Win 10 assigned access | Win 11 kiosk only | Win 11 assigned access |
|----|-----|----|----|----|----|----|
| F-01 | a) | Power on to simulator: count the actions (as D-12) | | | | |
| F-02 | b) | Windows key; click where the taskbar would be | | | | |
| F-03 | b) | Ctrl+Shift+Esc (Task Manager) | | | | |
| F-04 | b) | Windows+E (File Explorer); Windows+R (Run) | | | | |
| F-05 | b) | Ctrl+Alt+Del: which choices are offered (Task Manager, Sign out, Switch user, Lock) | | | | |
| F-06 | b) | Windows+D; Windows+Tab | | | | |
| F-07 | b) | Right-click on the page: is the browser's menu shown (Inspect, Save as, Print)? | | | | |
| F-08 | b) | F12; Ctrl+Shift+I (developer tools) | | | | |
| F-09 | b) | Ctrl+T; Ctrl+N; Ctrl+L or Alt+D; Ctrl+H; Ctrl+J; Ctrl+U | | | | |
| F-10 | b), f) | Ctrl+O; Ctrl+S; Ctrl+P (does any dialog give a file browser?) | | | | |
| F-11 | c) | Alt+Tab | | | | |
| F-12 | c) | Ctrl+Esc | | | | |
| F-13 | c) | Alt+Esc | | | | |
| F-14 | c) | Double-click where the desktop background would be | | | | |
| F-15 | d) | Alt+F4 | | | | |
| F-16 | d) | Ctrl+W; Ctrl+Shift+W | | | | |
| F-17 | e) | Move the mouse to the top edge: does a title bar or close button appear? | | | | |
| F-18 | e) | F11; Esc; Windows+Down arrow; Windows+Up arrow | | | | |
| F-19 | e) | Try to drag or resize the window | | | | |
| F-20 | f) | Can the user reach `C:\`, the desktop shortcut's Properties (to change its Target), or any copy of the release folder? | | | | |
| F-21 | — | SHIP CONTROL window (as D-13): can it be used and closed without leaving the simulator? | | | | |
| F-22 | — | After each check: is the simulator still running, and is the display still listed at the station? | | | | |

## 10. Part G: removal

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| G-01 | PowerShell **not** as Administrator: `powershell -ExecutionPolicy Bypass -File C:\RadarSim\install\windows\uninstall-server.ps1` | The script has no administrator check of its own: expect a Windows "access denied" error from removing the task. Copy the text. The task is still there afterwards | | | |
| G-02 | Same, **as Administrator** | "Removed the task 'Radar Simulator Server'." then "Removed the firewall rule. The program and its data folder were left in place." | | | |
| G-03 | `Get-ScheduledTask -TaskName "Radar Simulator Server"`; `Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP *)"` | Task not found; no rule | | | |
| G-04 | `Get-Process node`; `netstat -ano \| findstr ":8080"`; `/api/licence` from the display PC | The script only stops and removes the task. Record whether `node` still runs and answers. If it does, that is a fault: the server keeps running after removal | | | |
| G-05 | `Get-ChildItem C:\RadarSim`; `icacls C:\RadarSim\data` | Program and data folder still there, permissions as A-15 (`docs/INSTALL.md` "Removing") | | | |
| G-06 | Run G-02 again | Only "Removed the firewall rule. The program and its data folder were left in place." (the script prints this line whether or not a rule existed). No error | | | |
| G-07 | Restart the PC; try `/api/licence` from the display PC | No answer: the server no longer starts | | | |
| G-08 | Install again (A-07); run `verify-store` | Installs; the old records are still there and pass the check | | | |

## 10a. Part H: the ship control unit and the control panel (real hardware)

Since version 0.8.0 the simulator reads a ship control unit (wheel, engine telegraph, course knob
with push, AUTO / HAND selector, whistle, pump 2 and emergency stop) that acts as a USB game
controller, besides the radar control panel. Both have been tried only with simulated inputs in a
test browser (`npm run test:boxes`); this part is the first trial with the real hardware. Run it on a
display PC, in the trainees' Windows account, with the simulator opened by its shortcut (Part D):
what is learnt is kept in that shortcut's browser for the server's address. Write the unit's maker
and model in the notes of H-01.

| ID | Do | Expected | Win 10 | Win 11 | Notes |
|----|----|----------|--------|--------|-------|
| H-01 | Plug the unit into a USB port. Run `joy.cpl` (Windows "Game Controllers"), Properties, and work each control | The unit is listed; each control moves an axis or lights a button. Record the name shown, the numbers of axes and buttons, and which control is which | | | |
| H-02 | Open the simulator with its shortcut. MENU, SETTINGS, "Ship control unit". Press a button of the unit | "Connected: 1. "<name>", n axes, m buttons." Record whether the unit was listed before a button was pressed | | | |
| H-03 | LEARN the wheel: amidships, hard to port, hard to starboard, RECORD THIS POSITION at each | "learnt as axis n of ..."; Now reads "amidships" at the centre mark, "port 35°" and "starboard 35°" hard over. Turned slowly, the figure changes one degree at a time; with the wheel still, it does not change. Record the reading at the centre mark after coming back from each side | | | |
| H-04 | LEARN the telegraph at each of its ten positions | "learnt as axis n" or "buttons ..."; Now names each position as the lever is put there, FULL AST to SEA FULL. Record any position read as its neighbour | | | |
| H-05 | LEARN the selector at AUTO, then at HAND | Now reads AUTO and HAND as the selector is moved | | | |
| H-06 | LEARN the course knob clockwise and anticlockwise (one click each) and its push; the whistle, pump 2 and the emergency stop (press each) | Each "learnt as button n"; Now reads PRESSED while a button is held (a knob click may be too short to see there) | | | |
| H-07 | Close the menu; AUTOPILOT. Turn the knob ten clicks clockwise slowly, then ten anticlockwise quickly; push it | "Course knob: NNN° set. Push the knob to steer it." goes up by 10, then back; the push makes SET COURSE that course. Record the clicks lost when turned quickly (a click shorter than about 10 ms can be missed: `docs/INSTRUCTOR-MANUAL.md` section 11b) | | | |
| H-08 | HAND STEERING. Turn the wheel to 10° port, then 20° starboard, then amidships | The rudder order follows the wheel (ship control window, "Order", minus is port); the rudder follows the order | | | |
| H-09 | Wheel at 15° starboard. Selector to AUTO, then to HAND | AUTO: AUTOPILOT, the wheel does nothing. HAND: HAND STEERING, the order at once 15° starboard | | | |
| H-10 | Move the telegraph lever slowly through all ten positions and back | The lit telegraph key and the engine order follow the lever, one change for each position | | | |
| H-11 | Whistle: three presses of about 1 s; wait 3 s | Heard from the speakers while held. VHF/SIGNAL: "Whistle key: 3 short blasts (...): I am operating astern propulsion (Rule 34)." | | | |
| H-12 | Pump 2, twice | "Pumps 2 running", then "Pumps 1 running" (ship control window) | | | |
| H-13 | Start an exercise and press Run; press the emergency stop | The exercise stops; "Exercise stopped with the emergency stop key. Press Run to go on."; the record has that note. Run goes on | | | |
| H-14 | Open the ship control window and click in it; turn the wheel, move the telegraph, press the whistle | They still work while the ship control window is in front. Record for Edge, and for Chrome if used (a browser may give the unit's readings only to the window in front) | | | |
| H-15 | Hold the whistle and unplug the unit | The whistle stops; Now reads "not connected". Plug it in again and press a button: it works without learning again | | | |
| H-16 | Close the browser; open the shortcut again | The learnt controls are still listed, and work | | | |
| H-17 | Open the simulator another way (another Windows user, or the address typed in a normal Edge window) | The controls are not learnt there: they are kept for the shortcut's browser and the address. Record | | | |
| H-18 | Radar control panel, if fitted: three keys (for example range up, gain, ALARM ACK); the first four knobs | Each works its function (SETTINGS, Control panel) | | | |
| H-19 | If the radar's knobs are on the same unit: tick "The radar control panel's knobs and buttons are on the same box"; turn the wheel; turn the gain knob | The wheel moves no radar control; the gain knob works the gain | | | |
| H-20 | Run a 20-minute exercise giving every ship order with the unit | No control stops working. Record any stuck, missed or doubled input | | | |

## 11. Error messages and notes

Copy every error exactly, with the step ID. Add pages as needed.

**Part A (server install)**

```



```

**Part B (restart and recovery)**

```



```

**Part C (update in place)**

```



```

**Part D and E (displays and instructor)**

```



```

**Part F (lock-down): Windows edition, how assigned access was set up, browser and address used**

```



```

**Part G (removal)**

```



```

## 12. Summary and sign-off

| Part | Windows 10: all Pass? | Windows 11: all Pass? | Failures (IDs) |
|------|-----------------------|-----------------------|----------------|
| A Install the server | | | |
| B Restart and recovery | | | |
| C Update in place | | | |
| D Student display | | | |
| E Instructor shortcut | | | |
| F Lock-down, kiosk only | | | |
| F Lock-down, assigned access | | | |
| G Removal | | | |
| H Ship control unit and control panel | | | |

| | Name | Signature | Date |
|---|------|-----------|------|
| Tested by | | | |
| Checked by | | | |

Return the completed sheet to the supplier. Failures go into the supplier's fixes and, at the
institute, into the change log (`09-ANNUAL-TEST-PROCEDURE.md` section 10).
