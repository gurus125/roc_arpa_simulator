# Link between displays, instructor station and classroom server

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.9.0 (drafted on 0.6.0; features added since are noted in the text; link protection added in 0.9.0) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Answers | DNV-ST-0033 (April 2025), 1.8.3.4 (integration protocol of interconnected simulators) |
| Scope | Radar and ARPA (with the AIS targets the ARPA shows). Class S (NAV) |

**Training simulator, not type approved, not for navigation.** No certificate, statement of
compliance or approval of any kind is held. This document describes what the software does. It is
not evidence that any requirement is met.

Sources: `src/ui/link.ts` (the link and every message type), `server/server.mjs` (the relay and the
store), `src/ui/main.ts` (what a display sends and does with each command), `src/ui/instructor-ui.ts`
and `src/ui/station-ui.ts` (what the instructor station sends), `src/ui/server-store.ts` (the store
client), `src/ui/institute-boot.ts` (licence), `src/train/joint.ts` (linked own ships). Other work is
adding commands at the time of writing; section 5 marks the commands that are in the source but not
in the 0.6.0 release page.


> **Changes in version 0.7.1.** The server stamps every relayed message with the time it took it (`serverAt`, the
> server's clock) and `/api/poll` answers with the server's time now (`now`). On its first contact a page skips only the
> commands the server took before the page opened, judged on the server's clock alone, and the first contact is made at
> once instead of after 2 s; before, commands sent in the page's first two seconds were lost. Messages that must arrive
> (exercise records, the latest copy of each; new trainee accounts; the station's class settings, the latest only) are
> kept while the server is out of reach and sent, oldest first, when it answers again (`MAX_QUEUED` = 60, `src/ui/link.ts`).
> The unused `fault` command was removed.

## 1. What is linked

- Every station is the same page in a browser. Each runs its own complete simulation: own ship,
  targets, radar, ARPA, exercise and marking. Nothing of the simulation runs on the server.
- The link carries **summaries and orders**, not the simulation: each display's status, the
  instructor's commands, finished exercise records, the class settings, a small picture of a display
  the instructor is watching, and trainee account messages.
- In a **linked exercise** each display's own ship is shown on the other displays as a target with
  AIS, from the position, course and speed in its status (section 7).
- The instructor station takes no commands except the radio. It does not send status, and its own
  ship is never a target on a trainee's radar (`src/ui/main.ts`; `docs/INSTRUCTOR-MANUAL.md` section 1).

## 2. Transport

Two paths, used together (`Link` class, `src/ui/link.ts`):

| Path | When | How |
|---|---|---|
| Same browser on one PC | Always, when the browser has `BroadcastChannel` | A `BroadcastChannel` named `radar-sim-link`. Works when the page is opened as a file. Reaches only tabs and windows of the same browser on the same PC |
| Classroom server | When the page was loaded over `http:` or `https:` (from the server) | Plain HTTP to the server the page came from. Send: `POST /api/post` with one message as the JSON body. Receive: `GET /api/poll?since=<seq>` every 2 s |

- **Station identity.** Each page makes an id when it opens: `S` and four random letters or digits
  (for example `S7K2Q`). It changes every time the page is opened. There is no fixed address per PC.
- **Message identity and duplicates.** Each message sent gets an `id` of the station id and a count
  (`S7K2Q-15`). A message can arrive by both paths; the second copy is dropped. A station remembers
  the last 200 to 400 ids.
- **Addressing.** Commands carry `to`: one station id, or `all`. Status, records, class settings,
  pictures, account messages and history requests go to every station, and each station keeps only
  what concerns it (section 4). A history reply carries `to`.
- **Relay on the server.** The server keeps the messages in memory, each with a sequence number
  `seq` (counting from 1 since the server started). A poll returns every message with a number
  greater than `since`, and the latest number: `{ "seq": <number>, "messages": [ ... ] }`. The server
  does not read or check the messages, except that it notes the station id of each status message for
  the licence count (section 9).
- **First contact.** On its first successful poll a page skips the commands in the backlog (they were
  meant for earlier sessions) and takes the other messages.
- **Hosted copy.** If the first poll answers 404, the page was served by a web site with no classroom
  server. The page stops polling and says "no classroom server at this address (a hosted copy)".
- **Encoding.** JSON in UTF-8 bodies. No compression, no encryption, no signature.

## 3. Message kinds

Every message is a JSON object with `kind`, the field named below, and `id`.

| `kind` | Field | Sent by | When | Receiver keeps it when |
|---|---|---|---|---|
| `status` | `status` (StationStatus) | Each trainee display | Every second | It is from another station |
| `command` | `command` (Command, section 5) | Instructor station; any station for `radio` and `voice` | On an instructor's action | `to` is its id or `all` |
| `record` | `record` (SessionRecord) | Each trainee display | When an exercise is finished, and again when the debrief is saved | The receiver is the instructor station; it stores it by record id, keeping any assessor's decision it already has |
| `config` | `config` (ClassConfig) | Instructor station | Every 5 s, and when the class changes | The receiver is a display, and `batches` is a list |
| `picture` | `picture` (LivePicture) | A display the station is watching | Every 2 s while watched | It is from another station |
| `account` | `account` (NewAccount) | A display | When a trainee chooses a first PIN | The receiver is the station, the trainee is in the batch, has no PIN yet, and the digest is 64 hex characters |
| `historyRequest` | `request` (HistoryRequest) | A display | When a trainee asks for his or her own results | The receiver is the station, trainees must log in, and the digest matches the PIN digest held |
| `history` | `reply` (HistoryReply) | Instructor station | In answer to a request | `to` is its id |

### 3.1 Fields

**StationStatus** (`status`):

| Field | Meaning |
|---|---|
| `station` | Station id |
| `students` | Names of the trainees at the display |
| `batch` | Batch name |
| `exercise` | Exercise in progress, or "Free: " and the scenario name |
| `time` | Exercise time, seconds |
| `running` | Whether the simulation is running |
| `hdg`, `spd` | Measured heading (degrees) and speed through the water (knots) |
| `ordC`, `ordS` | Ordered course and speed |
| `rangeNm` | Range scale in use, NM |
| `tracks` | Number of ARPA tracks (0 in an ROC exercise) |
| `alarms` | Texts of the unacknowledged ARPA alarms |
| `answered` | Items answered so far in a marked exercise |
| `scenario`, `joint` | Scenario id, and whether the display has joined the linked exercise |
| `own` | Own ship's real position (`e`, `n`, NM) and course and speed over the ground (`cog`, `sog`) |
| `tg` | Every target's real position relative to own ship (`e`, `n`, NM), name and id, for the instructor's small picture |
| `at` | The display's clock when sent, milliseconds |
| `flags` | Attention flags, most urgent first (`src/train/attention.ts`) |
| `prog` | Progress in the exercise, for the class table |
| `ctl`, `recId` | Trainee at the controls, and the id of the record being made |
| `set` | Radar and ARPA settings in use, as short lines |
| `ev` | What the simulator has measured so far in a marked exercise, by subject (`src/train/assess.ts`) |

**LivePicture** (`picture`): `station`; `t`, exercise time, seconds; `url`, the radar picture as a JPEG
data URL, 480 x 480 pixels, quality 0.6.

**ClassConfig** (`config`): `batches` (batches, trainees, assigned exercises, PIN digests);
`scoring` (the scoring settings in force); `maxStudentsPerDisplay`; `targetHoursPerPair`;
`changeoverMin` (minutes after which the next trainee takes the controls, or null); `requireLogin`.

**NewAccount** (`account`): `batchId`, `name`, `digest` (SHA-256 of the batch, the name and the PIN;
`src/train/accounts.ts`).

**HistoryRequest** (`request`): `station`, `batchId`, `name`, `digest`.

**HistoryReply** (`reply`): `to`, `name`, `rows` (that trainee's attempts, oldest first),
`passPercent`.

**SessionRecord** (`record`): the exercise record described in `04-TECHNICAL-DESCRIPTION.md`
section 14 (frames, events, answers, result, version label, criteria). The radar pictures of the
replay are not sent; they stay in the display's browser.

## 4. Who sends what, and when

| Interval or event | Message | Source |
|---|---|---|
| Every 2 s | Poll of the server | `POLL_MS`, `src/ui/link.ts` |
| Every 1 s | Status of each trainee display | `heartbeat`, `src/ui/main.ts` |
| Every 5 s, and on change | Class settings from the station | `CONFIG_EVERY_MS`, `src/ui/station-ui.ts` |
| Every 5 s while watching | `watch` command (on) to the watched display | `src/ui/instructor-ui.ts` |
| Every 2 s, for 15 s after the last `watch` | Picture from the watched display | `LIVE_PICTURE_EVERY_MS`, `src/ui/main.ts` |
| Every 60 s, and at start | `GET /api/licence` | `watchLicence`, `src/ui/institute-boot.ts` |
| End of exercise; debrief saved | Record | `saveRecord`, `src/ui/main.ts` |
| Instructor's action | Command | `src/ui/instructor-ui.ts` |

The station removes a display from its tables when its last status is more than 15 s old.

## 5. Commands

Every command has `to` (a station id or `all`) and `cmd`. The display writes each one it acts on in
the exercise record as "INSTRUCTOR (remote): ..." (`src/ui/main.ts`).

### 5.1 In the 0.6.0 release

| `cmd` | Fields | What the display does | Sent from |
|---|---|---|---|
| `pause`, `run` | none | Stops or starts its simulation clock | CLASSROOM, one display or all |
| `message` | `text` | Shows "Instructor: <text>" in its banner | CLASSROOM, to all |
| `radio` | `station`, `from`, `text` | Shows a typed radio message from `from` (the instructor can speak as any vessel). Heard by every station, the instructor's too; not by its sender | Any station, to all |
| `weather` | `seaState`, `rain`, `ducting`, `interference`; optional `rainPct`, `windFrom`, `windKn`, `curSet`, `curDrift`, `visNm` (null: good), `swellFrom`, `swellM`, `tide` (`off`, `on`, `height`), `tideHw`, `springsPct` | Sets its environment controls | CLASSROOM, one display or all |
| `addTarget` | `name`, `typeId`, `bearing`, `rangeNm`, `course`, `speed` | Puts a catalogue vessel on its picture at a true bearing and range from own ship | CLASSROOM, one display or all |
| `removeTarget` | `id` | Removes that target | CLASSROOM, one display or all |
| `target` | `id`; optional `course`, `speed` | Orders that target to a new course or speed (gradually for a catalogue type) | CLASSROOM, one display or all |
| `track` | `id`, `points` (true `bearing`, `rangeNm` from own ship) | Gives that target a programmed track; no points takes it off its track | CLASSROOM, one display or all |
| `traffic` | `seed`, `count`, `minNm`, `maxNm`, `threats`, `replace` | Adds random traffic round own ship; the same seed gives the same ships on every display | CLASSROOM, one display or all |
| `shipRules` | `mode` (`hold`, `rules`, `wrong`, `careless`, `hunting`); optional `ship` | Sets how the other ships behave towards own ship | CLASSROOM, one display or all |
| `startLinked` | `scenarioJson` | Loads that scenario, joins the linked exercise and starts, at 1x | CLASSROOM, to all |
| `startExercise` | `id` (exercise id, or `roc-` and an ROC exercise) | Starts that exercise | CLASSROOM, one display or all |
| `startExam` | `examId`, `name`, `parts` (exercise ids) | Starts a practical examination of those parts in order | EXERCISES, examinations |
| `faults` | `values` (fault control id to number or true/false) | Sets its fault controls as its own FAULTS key would. Ids: `gyroErr`, `logErr`, `hmErr`, `vrmErr`, `perf`, `logFail`, `gyroFail`, `gnssFail`, `sigVideo`, `sigSync`, `sigAzimuth`, `sigHm`, `picFreeze`, `anchorDrag`, `aisRepeat` (`FAULT_IDS`) | CLASSROOM, one display or all (send or clear) |
| `rewind` | `seconds` | Takes its exercise back (ships, weather and faults as they were); the ARPA starts empty. Not in ROC exercises | CLASSROOM: 2 or 5 min for one display, 2 min for all |
| `restart` | none | Starts its exercise, examination part or free scenario again from the beginning | CLASSROOM, one display or all |
| `watch` | `on` | Sends its picture every 2 s for 15 s; `on: false` stops it | CLASSROOM, Watch |

### 5.2 In the source after the 0.6.0 build (not in the release page)

| `cmd` | Fields | What the display does |
|---|---|---|
| `voice` | `station`, `from`, `mime` (an audio type), `audio` (base64), `seconds` | Plays a recorded radio clip of up to 30 s; a clip over 1 000 000 base64 characters or of a wrong type is ignored (`src/ui/voice.ts`). Sent by any station, to all |
| `startFrom` | `exerciseId`, `title`, `frame` (a record frame) | Loads that exercise's scenario and puts the ships where the frame has them: free practice, not marked |
| `move` | `bearing`, `rangeNm`, `heading` (or null), `speed` (or null) | Moves own ship a distance on a bearing, with a new heading and speed if given; the ARPA starts empty |

## 6. Server interface

The classroom server (`server/server.mjs`) listens on one TCP port: 8080, or `PORT`. Every answer
carries `cache-control: no-store` where it is JSON.

### 6.1 Page and relay

| Method and path | Answer |
|---|---|
| `GET /`, `/index.html`, `/instructor`, `/instructor/` | The page, with the institute profile from `data/institute.json` put in. 500 if the page is missing |
| `POST /api/post` | Body: one message. 200 `{ "seq": n }`; 413 if the body is over 2 MiB; 400 if not a JSON object. On a protected link (6.1.1): 401 without `x-display-token`; 403 for a command, class settings or results not sent by the instructor station |
| `GET /api/poll?since=n` | 200 `{ "seq": n, "now": ms, "messages": [...] }`: on a protected link only the messages for this page (6.1.1) |

#### 6.1.1 Display identity and the protected link (since 0.9.0)

- Every page makes a random secret of 32 hexadecimal characters when it opens and sends it with every
  `/api/post` and `/api/poll` as the header `x-display-token`. It is never put in a message. The server
  makes the display's identity from it (the first 12 hexadecimal characters of its SHA-256) and writes
  it into every message it relays as `from`, with `byInstructor` (true when the request carried the
  station key or an instructor's login). Whatever a message says of these is replaced.
- The instructor station sends the station key or its login with the link's requests too.
- **Protected link.** From the first time an instructor station uses the station key or a login (with
  the store or the link), the server keeps `data/link-protected.json`; from then on:
  - a command, the class settings (`config`) and results (`history`) are taken only from the instructor
    station (403 otherwise), and a request without `x-display-token` is refused (401);
  - records, live pictures, new PINs (`account`) and requests for results (`historyRequest`) go to the
    instructor station only;
  - results go only to the display that asked (the request's `from`, sent back as `toDisplay`).
  Before that file exists the link is open, as in earlier versions. Deleting it opens the link again.
- The instructor station takes a later copy of a record only from the display that sent it first
  (`fromDisplay` in the record, kept at the station).
- Every page drops a message that is not of the expected shape (`src/ui/link.ts`, `src/train/record.ts`
  `isSessionRecord`).
| `GET /api/licence` | 200, the licence state: `state` (`off`, `none`, `invalid`, `expired`, `mismatch`, `over`, `ok`), `text`, and where known `reason`, `institute`, `stations`, `expires`, `active` |
| anything else | 404 |

### 6.2 Login

| Method and path | Body | Answer |
|---|---|---|
| `POST /api/login` | `{ "name", "password" }` (at most 10 000 characters) | 200 `{ ok, token, name, role, expiresIso }`; 401 name or password wrong; 429 while that name is locked from that address |
| `POST /api/logout` | none; `Authorization: Bearer <token>` | 200 |

The token is 32 random bytes as 64 hex characters, valid 12 hours, kept in the server's memory. After
5 wrong passwords a name is locked from that address for 15 minutes. These rules are placeholders
(`ACCOUNT_RULES`). A request to the store is let in with `Authorization: Bearer <token>` of a current
login, or with the header `x-station-key` holding the station key while the key is switched on. The
key is 16 characters made at the first start, kept in `data/station-key.txt`, typed with or without
hyphens.

### 6.3 Store (`/api/store/*`, login or station key needed; 401 otherwise)

| Method and path | What it does | Who |
|---|---|---|
| `GET info` | Number of records, and whether class settings are saved | Any |
| `GET whoami` | Name, role, whether an administrator, number of accounts, key on or off | Any |
| `GET history` | The list of records (short forms) | Any |
| `GET record?id=` | One record with its replay; 404 if not kept | Any |
| `PUT record` | Body `{ light, sig, full? }`, at most 8 MiB. Saves a record and logs its digests | Any |
| `DELETE record?id=` | Deletes a record and logs it | Any |
| `GET state` / `PUT state` | Reads or saves the class settings (an object, at most 8 MiB) | Any |
| `GET verify` | Checks the audit chain and every record; logs the check | Any |
| `GET users` | Accounts: name, role, date made | Any |
| `POST users` | Makes an account `{ name, password, role }`. The first must be an administrator's | Administrator, or the station key while there is none |
| `DELETE users?name=` | Removes an account (not the last administrator's) | Administrator |
| `POST users/password` | Changes a password `{ name, password }`, at least 8 characters | That instructor, or an administrator |
| `POST key` | Switches the station key on or off `{ enabled }` | Administrator logged in |
| `GET audit?n=` | The last n lines of the audit log, newest first (1 to 2 000, default 200) | Administrator |
| `GET backups` / `POST backups` | Lists backups / makes one now | Any |
| `POST backups/restore` | `{ id }`. Checks the store, backs up the present state, puts the backup back, seals every record again | Administrator |
| `GET export` | Everything in one JSON file (`kind` `radar-sim-classroom`, `version` 1), streamed | Any |
| `POST import` | Such a file, at most 200 MiB. Adds only the records the server does not have | Administrator |

Errors are JSON `{ "error": "<text>" }` with 400, 403, 404, 413 or 500. Every change is written to
`data/audit.log` with who, what and the address it came from (`04-TECHNICAL-DESCRIPTION.md`
section 15).

## 7. Linked own-ship exercise

- The station sends `startLinked` with the scenario as JSON to all. Each display loads it, takes a
  start position of its own 5 NM from the scenario start, joins and runs at 1x
  (`docs/INSTRUCTOR-MANUAL.md` section 7).
- Each display's status carries its own ship's real position and course and speed over the ground
  (`own`) and `joint: true`. A display in the same scenario shows each other display's own ship as a
  target with AIS, named "OS" and the trainees' names.
- Between reports a remote ship is run on at its reported course and speed from the time the report
  was **received** (the receiver's clock). It is dropped after 10 s without a report
  (`REMOTE_TIMEOUT_MS`, `src/train/joint.ts`).
- Positions are in the scenario's shared east/north frame, so no conversion is needed between
  displays.

## 8. Limits

| Limit | Value | Source |
|---|---|---|
| Messages kept by the server | 500, and at most 40 MiB in all; the oldest go first | `MAX_MESSAGES`, `MAX_KEPT_BYTES`, `server/server.mjs` |
| One message to `/api/post` | 2 MiB (counted in characters) | `MAX_BODY` |
| Exercise record sent on the link | Thinned (every other frame dropped) while its JSON is over 900 000 characters and it has more than 20 frames | `sendRecord`, `src/ui/link.ts` |
| Store body | 8 MiB | `MAX_STORE_BODY` |
| Import | 200 MiB | `MAX_IMPORT_BODY` |
| Login body | 10 000 characters | `handleLogin` |
| Voice clip (after 0.6.0) | 30 s; 1 000 000 base64 characters | `src/ui/voice.ts` |
| Displays counted for the licence | Those that sent a status in the last 3 min | `ACTIVE_WINDOW_MS`, `server/licence.mjs` |

A page that has fallen behind by more than 500 messages loses the oldest of them. At one status a
second per display, this is reached in under a minute with about ten displays; the polling interval
is 2 s, so a page that keeps polling does not fall behind.

## 9. When the server stops

- After 3 failed requests in a row a page shows "server out of reach (trying again)". It stops sending
  to the server and polls every 10 s. When the server answers again the page links up by itself
  (`FAILS_BEFORE_OFFLINE`, `RETRY_MS`, `src/ui/link.ts`).
- A restarted server counts from 1 again. A page that sees a lower `seq` than its own starts again
  from 0.
- Each display's simulation and exercise go on, because they run in its own browser. Its records are
  kept in its own browser storage. Messages sent while the server is out of reach are **not** queued
  or sent again: a record finished then does not reach the station by the link (the display keeps its
  copy, and its debrief save sends it again).
- The messages in the relay are lost with the server. Logins are lost too: instructors log in again.
  The station key, accounts, records, class settings, backups and audit log are on disk and stay.
- In a linked exercise the other displays' own ships disappear after 10 s without reports, and come
  back when reports resume.
- Tabs of one browser on one PC still reach each other through the `BroadcastChannel`.

The behaviour of finding the server again after a stop and start has been tested with separate
browsers on one machine (`npm run test:link`, `scripts/link-test.mjs`). It has not been tried on
separate PCs over a classroom network (`docs/INSTRUCTOR-MANUAL.md` section 7).

## 10. Security limits

The link is for a closed classroom network only (`server/server.mjs` header; `README.md`;
`docs/INSTALL.md`).

- **No encryption.** Everything travels as plain HTTP: messages, records, trainees' names and
  results, the station key, passwords and login tokens.
- **Relay protected only once the station key is in use** (6.1.1). Before that, anyone who can reach
  the server's port can read every message and send any. After it, a display cannot send commands or
  class settings, cannot read records or results meant for others, and cannot send as another display;
  but anyone on the network can still make a display identity of their own, read the statuses and the
  class settings, and send statuses and records of their own. The station key and login travel in
  plain HTTP, so anyone who can watch the network traffic can take them.
- **Station ids are not identities.** They are random, change at each opening and are not checked; the
  display identity stamped by the server (6.1.1) is.
- **Trainee PINs** are kept as SHA-256 digests and sent to every display with the class settings. A
  short PIN can be found from its digest (`src/train/accounts.ts`; `docs/INSTRUCTOR-MANUAL.md`
  section 13).
- **The store** needs a login or the station key, and administrators' actions need an administrator.
  Passwords are kept as salted scrypt hashes. These protect the records from trainees in a classroom,
  not from an attacker on the network.
- The Windows installer opens the port for private networks only (`install/windows/install-server.ps1`).
  The server must not be put on the internet.

## 11. Points for review

- The station drops a display whose last status is more than 15 s old by comparing the display's
  clock (`at`) with its own. On separate PCs whose clocks differ by more than 15 s, displays could
  disappear from the station's tables. On one machine, where it has been tested, the clocks agree.
  To be checked on the academy's PCs.
- A record sent while the server is out of reach is not sent again until the debrief is saved.
- The unused `fault` command was removed in version 0.7.1 (the `faults` command does its work).
- In the source after 0.6.0, the instructor station ignores every command except `radio`, so it does
  not play `voice` clips, although `src/ui/voice.ts` says the instructor hears everything. To be
  checked by whoever is adding voice messages.
