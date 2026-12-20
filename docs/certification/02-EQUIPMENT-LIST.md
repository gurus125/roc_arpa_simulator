# Instrument and equipment list

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.9.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026; ship control unit and server version added 14 Dec 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.8.2.4 (instrument and equipment list) and the module list of 1.8.2.5 |
| Scope | Radar and ARPA (with the AIS targets the ARPA shows). Class S (NAV) |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held. This list describes the equipment the software is
written for. It is not evidence that any requirement is met.

Everything below was checked against the code and documents named. Where the project states no
figure, this list says "to be determined by test". No figure has been added that the project does
not state.

## 1. What the simulator is made of

The simulator is software only. It is one web page, `dist/radar-simulator.html`, that runs in a
browser, and an optional classroom server, `server/server.mjs`, that runs under Node.js. There is no
special hardware: the radar console is drawn on an ordinary PC screen and worked with the mouse and
keyboard, or with an optional USB control panel; the ship can also be worked with an optional USB
ship control unit (wheel, engine telegraph, course knob), since version 0.8.0.

The same page is every station. How it is opened decides what it is (`README.md`, "See it running";
`docs/INSTRUCTOR-MANUAL.md` section 1):

| Opened as | Station |
|---|---|
| `radar-simulator.html`, or the server address `/` | Trainee display (own-ship radar and ARPA) |
| `radar-simulator.html#instructor`, or the server address `/instructor` | Instructor station |
| `radar-simulator.html#demo` | Display worked by the robot student, for demonstration |

## 2. Hardware units

| Unit | Quantity | What it does | Requirement stated by the project | Source |
|---|---|---|---|---|
| Server PC | 1 per classroom | Runs the classroom server: serves the page, relays messages between stations, keeps records, accounts, backups, audit log and licence | Always on during classes. Node.js 18 or later (not bundled). Classroom network set to Private in Windows. Minimum CPU, memory and disk: **to be determined by test** | `docs/INSTALL.md` "What is needed" |
| Instructor station PC | 1 | Instructor station: class monitoring, commands, records, replay, reports, scoring settings, scenario editor, own radar | Microsoft Edge or Google Chrome. A printer for reports (the instructor shortcut opens a normal window so that reports can be printed). Minimum PC specification: **to be determined by test** | `docs/INSTALL.md`; `install/windows/install-display.ps1` (`-Instructor`) |
| Trainee display PC | 1 per display | One own ship: radar, ARPA, AIS targets, ship control, exercises | Microsoft Edge or Google Chrome. Minimum PC specification: **to be determined by test** | `docs/INSTALL.md`; `docs/USER-MANUAL.md` |
| Monitor, trainee display | 1 per display | The radar picture and its data panels | No size or resolution is stated by the project. The book check notes a display "at least 250 mm across (320 mm over 10 000 gt)" and leaves it to the instructor to check the monitor (`docs/BOOK-CHECK-RADAR-ARPA-MANUAL.md`, row 2.8.4.1). **To be determined** | as stated |
| Second monitor, trainee display (optional) | 0 or 1 per display | The ship control window (steering, engine telegraph, anchor, own ship's data, the exercise) | None stated. Pop-up windows must be allowed for the page. Tried in a test browser only, not on the academy's PCs | `docs/INSTRUCTOR-MANUAL.md` section 11a; `src/ui/ship-window.ts` |
| Control panel or knob box (optional) | 0 or 1 per display | Keys and knobs for the radar functions | USB, no driver. Either a panel that acts as a keyboard (keys and rotary encoders that send key presses) or one that acts as a game controller (first four knobs: gain, sea clutter, rain clutter, brilliance; buttons in a fixed order). Keys can be changed under SETTINGS, Control panel. **No real panel has been tried** | `src/ui/panel-map.ts`; `src/ui/panel.ts` (browser Gamepad API, `navigator.getGamepads`); `README.md` |
| Ship control unit (optional, since 0.8.0) | 0 or 1 per display | Works the ship: steering wheel (hand steering), engine telegraph (ten positions), autopilot course knob with push, AUTO / HAND selector, whistle, steering pump 2, emergency stop of the exercise | USB, no driver: a unit that acts as a game controller. Any numbering of axes and buttons: each control is learnt at the display (SETTINGS, Ship control unit). The wheel and the telegraph lever on an axis each, or the telegraph as one button per position. A course knob that gives a button press per click, long enough to be read (the page reads the unit about every 10 ms). A unit that acts as a keyboard can work the buttons and the knob, not the wheel or the lever. **No real unit has been tried**: only simulated inputs (`npm run test:boxes`) | `src/ui/ship-panel.ts`; `src/ui/ship-panel-map.ts`; `src/ui/gamepads.ts`; `docs/USER-MANUAL.md` 7c; `docs/procurement/HARDWARE-REQUIREMENT-SPECIFICATION.pdf` section 9 |
| Speakers or headphones | 1 per display and 1 at the station | Alert signals (IEC 62288 Table 2 patterns) and COLREG sound signals | None stated. Sound is made in the browser (Web Audio). The browser stays silent until the page has been clicked or a key pressed | `src/ui/alarm-sound.ts`; `src/ui/whistle.ts` |
| Microphone or headset | See note | Voice messages ("Hold to talk") | Added to the source after the 0.6.0 build; **not in release 0.6.0**. Needs a secure page (see section 6) | `src/ui/voice.ts`; `docs/INSTALL.md` |
| Network | 1 classroom network | Carries HTTP between the server PC and every other PC | A private classroom network. Plain HTTP on one TCP port (8080 by default; `-Port` in the installer, `PORT` otherwise). The Windows installer opens that port for private networks only. No internet connection is needed in use. Bandwidth: **to be determined by test** | `server/server.mjs` (`PORT`); `install/windows/install-server.ps1`; `docs/INSTALL.md` |

Notes on the units:

- One PC can be the server and the instructor station at once. Nothing in the code prevents it.
  The documents describe them as separate PCs.
- Without the server, the page also runs on its own, double-clicked. Tabs of one browser on one PC
  then link to each other, but there is no classroom link between PCs, no shared records and no
  licence check (`docs/INSTALL.md` "Without Windows").
- A copy hosted on a web site (for example Vercel, `vercel.json`) has no classroom server. It is not
  a classroom configuration and is outside this list.
- Separate PCs on a real network have **not** been tried. The link has been proved with five
  browsers on one machine (`npm run test:link`, `scripts/link-test.mjs`;
  `docs/INSTRUCTOR-MANUAL.md` section 7).
- The Windows install scripts were written without a Windows PC and are **not yet tried**
  (`docs/INSTALL.md`).

## 3. Software items

| Item | Name and file | Version | How the version is identified | Source |
|---|---|---|---|---|
| Simulator page | ROC / ARPA radar training simulator, `dist/radar-simulator.html` (one self-contained HTML file of 1 459 768 bytes in the 0.6.0 release; no external scripts, fonts or images) | 0.6.0 (build stamp `0.6.0 (2026-11-30, 8fd87aa)`) | Build stamp in the page, see section 4 | `scripts/build.mjs`; `src/train/institute.ts` |
| Classroom server | `server/server.mjs` | 0.6.0 (release) | No version of its own in the code. Identified by the release it came in (`package.json` of the release folder) and its SHA-256 in `SHA256SUMS.txt` | `release/radar-sim-0.6.0/` |
| Server module: record integrity | `server/integrity.mjs` (hash chain of the audit log, record digests) | 0.6.0 (release) | As above | as above |
| Server module: licence | `server/licence.mjs` (Ed25519 licence check, offline) | 0.6.0 (release) | As above | as above |
| Store check tool | `scripts/verify-store.mjs` (`npm run verify`) | 0.6.0 (release) | As above | as above |
| Install scripts (Windows) | `install/windows/install-server.ps1`, `uninstall-server.ps1`, `install-display.ps1` | 0.6.0 (release) | As above | as above |
| Licence issuing tool (seller only) | `scripts/licence.mjs` | not shipped | Kept by the seller; never packed in a release | `docs/LICENSING.md`; `scripts/package.mjs` |
| Institute profile (data, per institute) | `data/institute.json` on the server, or built into the page | Not versioned | Checked by the page; a profile with any error is refused as a whole | `docs/INSTITUTE-PROFILE.md` |
| Licence file (data, per institute) | `data/licence.json` | Not versioned | Signature checked by `server/licence.mjs` | `docs/LICENSING.md` |
| Node.js | Node.js runtime on the server PC | 18 or later | Not bundled; installed by the institute (LTS from nodejs.org) | `docs/INSTALL.md` |
| Browser | Microsoft Edge (default of the display installer) or Google Chrome | No minimum version stated: **to be determined by test** | | `docs/INSTALL.md`; `install/windows/install-display.ps1` |
| Operating system | Windows for the install scripts. The server runs on any computer with Node.js 18+ | No version stated: **to be determined by test** | | `docs/INSTALL.md` |

SHA-256 of the 0.6.0 release files that run (from `release/radar-sim-0.6.0/SHA256SUMS.txt`, checked
again on 30 Nov 2026 with `sha256sum -c`: all files OK):

| File | SHA-256 |
|---|---|
| `dist/radar-simulator.html` | `0137fbe16496a8b0b7ac244259f3a35dd7846ddcf424ee21e39aa786b4a8b1c2` |
| `server/server.mjs` | `b016543ccc62b626254014d229512a161f459760f6187f620af2e84704d568fb` |
| `server/integrity.mjs` | `fe5eada8ae6d220775bef5e3ca9708d629bc86bd1143af206531809ae4bc175c` |
| `server/licence.mjs` | `b69b3b3c3ee33c9b4c23be9e84e8f68fe978405064fa737babf1df5af24abfa4` |
| `scripts/verify-store.mjs` | `c2a9a387e4b6010ae0610ab1fb9d5fb8fb6b457e103426730cbcf61ab65e98e7` |

The release also holds the manuals, the change log, the install scripts and `package.json`, each
with its SHA-256 in the same file.

## 4. How the version is stamped

- The version number is the `version` field of `package.json` (0.6.0). `CHANGELOG.md` lists what
  each version changed.
- `npm run build` (`scripts/build.mjs`) bundles the TypeScript source into one script with esbuild
  and writes the page. It puts a build stamp into the page, in the element
  `<script id="build-info" type="application/json">`: the version, the build date and time (ISO), and
  the short git commit. If tracked files outside `dist/` differ from that commit, `+changes` is
  added to the commit.
- The released 0.6.0 page carries `{"version":"0.6.0","date":"2026-11-30T17:56:28.391Z","commit":"8fd87aa"}`.
- `buildLabel()` in `src/train/institute.ts` turns the stamp into the label
  `0.6.0 (2026-11-30, 8fd87aa)`. A page without a stamp (a development page) shows `dev`.
- The label is shown at the foot of the screen (`src/ui/institute-boot.ts`), written into every
  exercise record (`build` field, `src/train/record.ts`), and printed at the foot of every document
  from the instructor station (`withLetterhead` in `src/train/institute.ts`).
- `npm run package` (`scripts/package.mjs`) refuses to package a page built from another version
  (`CHANGELOG.md`, 0.5.0).

The source modules have no version numbers of their own. Every module of the page is part of one
build and carries the build's version. The server modules carry the release version only.

## 5. Software modules

The page is built from the TypeScript modules below. All run in the browser of every station.
Line counts are of the source on 30 Nov 2026 and are given only to show size.

| Folder | Files | Lines | What it holds |
|---|---|---|---|
| `src/core` | 22 | 2 148 | Navigation maths: vectors, CPA/TCPA, trial manoeuvre, COLREG hints, current and tide, track fitting, own-ship manoeuvring model, waves and seaway, plotting answers, routes, search patterns, traffic separation schemes, sound signals |
| `src/engine` | 24 | 4 552 | World simulation (own ship, targets, weather, tide), radar power states, radar signal and band data, scan and echo painting, land and terrain, depths, sea marks, clutter texture, visibility, trails, target catalogue, random traffic, other ships' behaviour, scenarios, real-area data |
| `src/arpa` | 6 | 1 810 | ARPA plot extractor, tracker, alerts, alert history, parameters |
| `src/ais` | 1 | 527 | AIS targets: reporting, loss, classes A and B, filtering, alerts |
| `src/roc` | 4 | 1 040 | The six ROC exercises, their sessions and evaluation |
| `src/train` | 28 | 8 287 | Exercises, sessions and marking, records and replay data, assessment, attention flags, look-out, accounts, history, institute profile, scenario files, linked own ships, robot student and self-test |
| `src/ui` | 26 | 10 722 | Screen and panels, radar and ARPA drawing, ship control window, instructor station, exercise screens, control panel, sound, link between stations, server store client, picture store |
| `src/index.ts` | 1 | | Entry of the library |
| `server/` | 3 | 911 | Classroom server, record integrity, licence |

`docs/certification/04-TECHNICAL-DESCRIPTION.md` describes what each part does.

Embedded data (in the page): real coastlines (`src/engine/real-coasts.ts`, from the geo-maps
"earth-coastlines-250m" set, © OpenStreetMap contributors, ODbL 1.0), land heights
(`src/engine/real-terrain.ts`, Copernicus DEM GLO-90), approximate depths
(`src/engine/real-depths.ts`, ETOPO 2022 15 arc-second) and sea marks
(`src/engine/real-seamarks.ts`, OpenStreetMap). Each is made by a script in `scripts/`
(`make-coast.mjs`, `make-terrain.mjs`, `make-depths.mjs`, `make-seamarks.mjs`). Credits and
limits: `docs/RADAR-PICTURE.md`. None of it is a chart.

Tools used only to build and test (not installed at an institute): TypeScript (`package.json`
asks for ^5.6.0; 5.9.3 installed when this list was made), esbuild (^0.21.5; 0.21.5 installed),
Vitest (^2.1.0; 2.1.9 installed). Playwright is needed only for `npm run test:link` and
`npm run test:screen`.

## 6. Software on each hardware unit

| Hardware unit | Software that runs there | Data kept there |
|---|---|---|
| Server PC | Node.js 18+; `server/server.mjs` with `server/integrity.mjs` and `server/licence.mjs`; `scripts/verify-store.mjs` when the records are checked. Started as the start-up task "Radar Simulator Server" by `install-server.ps1`, or by hand with `node server/server.mjs` (`npm run serve`) | The `data` folder (or `RADAR_SIM_DATA`): records (`history.json`, `records/`), class settings (`state.json`), instructors' accounts (`instructors.json`), station key (`station-key.txt`), audit log (`audit.log`), daily and other backups (`backups/`), `institute.json`, `licence.json`. It holds trainees' names and results |
| Instructor station PC | Edge or Chrome with the page served by the server at `/instructor` (or the file with `#instructor`). Shortcut made by `install-display.ps1 -Instructor` | The browser's local storage: PIN, batches, records, scenarios, scoring settings (`src/train/store.ts`); IndexedDB: replay pictures (`src/ui/picture-store.ts`). With the server, the records and class settings are also kept on the server |
| Trainee display PC | Edge or Chrome with the page served by the server at `/` (or the file). Kiosk shortcut made by `install-display.ps1` | The browser's local storage: its own copy of each record, display settings, control panel keys; IndexedDB: replay pictures |
| Second monitor | The ship control window of the same page (no separate program) | None |
| Control panel | None (it is read by the page) | Key assignments in the display's browser storage |
| Ship control unit | None (it is read by the page) | What was learnt for each control, in the display's browser storage (`shipPanel` in `src/train/store.ts`), for the shortcut's browser profile and the server's address |

The display shortcuts use a browser profile of their own (`%LOCALAPPDATA%\RadarSimBrowser`). In the
current source of `install-display.ps1` that profile treats the server's address as a secure page,
for the microphone; the 0.6.0 release copy of the script has no microphone setting.

## 7. Open points

- Minimum PC, monitor, browser and operating-system versions: to be determined by test on the
  academy's PCs. The project states none.
- Separate PCs on a classroom network, the Windows scripts, a real control panel and a real ship
  control unit: not yet tried (`19-WINDOWS-TEST-SHEET.md` Parts A to H).
- The server modules have no version of their own in the code. They are identified by the release
  and by their SHA-256. Since version 0.7.0 the server prints its version when it starts ("Radar
  simulator classroom server 0.9.0 running.") and gives it as `serverVersion` at `/api/licence`,
  taken from the release's `package.json` (`SERVER_VERSION` in `server/server.mjs`).
