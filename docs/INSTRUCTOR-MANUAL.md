# ROC / ARPA radar simulator: operation manual for the instructor and assessor

Training and study use only. Not for navigation. This simulator holds no approval or certificate.
The learner's manual is `USER-MANUAL.md`; read that first for the radar and ARPA controls. This
manual covers what only the instructor does.

## 1. Starting: the student displays and the instructor station

The instructor works at an **instructor station** of his or her own. The trainees' displays have no
instructor pages at all: no INSTR or FAULTS key and no PIN box.

1. **Student displays.** Open `radar-simulator.html` in Chrome or Edge on each display. At the first
   screen the trainees choose their batch and names, or "Free practice without names".
2. **Instructor station.** On the instructor's PC open the same file with `#instructor` after it:
   `radar-simulator.html#instructor` (with the classroom server, the address it prints followed by
   `/instructor`). It asks for the instructor PIN. The first PIN is 0000: change it under BATCHES,
   "Instructor access" ("New PIN", 4 to 8 digits). The PIN only keeps trainees out of the station in
   class; it is not real security. The person icon at the top right logs out.
   On a copy of the simulator hosted on a web site (for example on Vercel), the station is the site's
   address followed by `#instructor` (or `/instructor`); see section 7 for what a hosted copy cannot do.
3. The station's tabs:

| Tab | What is there |
|-----|---------------|
| CLASSROOM | Every display that is reporting, with a small picture and its state, and for each: Pause, Run, Start exercise, Send faults, Clear faults, Watch, Observe, Back 2 min, Back 5 min, Move, Reset. Beside it, what goes to all displays: pause and run, an exercise to start, the faults to send, the weather, a linked exercise, a typed message |
| RECORDS | The records of every display's finished exercises (each display sends its record to the station when an exercise is finished, and again when the trainees save their debrief notes), with the replay, the reports, the guided debrief, the evidence and the assessor's decision; the trainee files, the progress of a trainee and the comparison of assessors; keeping the records on the classroom server and in a backup |
| EXERCISES | Examinations, scoring settings, exercise sheets, marking sheets, the self-test of the exercises |
| BATCHES | Batches, students and assigned exercises; the trainees' accounts and the progress of a batch; display limits and the changeover time at the controls; the instructor PIN |
| SCENARIOS | The scenario editor |
| OWN RADAR | The station's own radar, as a trainee's: to try a scenario, programme target tracks (MENU, INSTR), set faults on it (MENU, FAULTS) and start a linked exercise with it |

4. The station sends its batches, assignments and scoring settings to every display every few
   seconds, so the displays' login lists and their marking follow the station's. Keep them on the
   station: changes made on a display are replaced by the station's.
5. The station and the displays find each other by themselves: through the browser on one PC, or
   through the classroom server for several PCs (section 7). The station is not a ship: it does not
   report as a display and its own ship is never a target on a trainee's radar.

A newly opened simulator starts in this state: radar ON, X band, 6 NM range, north-up, relative
motion, gain 50, sea and rain clutter 0, ARPA on with no targets acquired, simulation running at
1x. Loading a scenario puts gain, clutter, brilliance, EBL, VRM and parallel index lines back to
this state. Day or night colours stay as last chosen.

## 1a. Trainee accounts

Station, BATCHES. Tick "Trainees log in with their own name and PIN" and press "Save batch and
limits". From then on a display accepts only a name chosen from the batch (names can no longer be
typed) together with that trainee's own PIN:

- A trainee chooses the PIN at the first login: 4 to 8 digits, typed twice.
- "Trainee accounts of this batch" lists each trainee with "set" or "none yet". "Reset PIN" takes a
  forgotten PIN away; the trainee chooses a new one at the next login.
- A trainee taken off the list loses the account with it.
- On a display, EXERCISE, "My results" then shows the trainee his or her own recorded exercises
  from the station: the score at each attempt, each exercise, and the assessor's decisions. The
  station answers only for a trainee who logged in with the right PIN. Without accounts "My
  results" shows only what that one display has recorded under the name.
- "Free practice without names" stays open: it records no names.

Each batch keeps its own PINs, and only a digest of each PIN is kept. See section 13 for what this
does not protect against.

## 2. Running an exercise

| To do this | Use |
|------------|-----|
| Choose what the trainees work on | On the station, CLASSROOM: choose the exercise and press "Start exercise" on a display's card, or "Start this exercise on all displays". On a display: SCENARIO key (free practice), ROC EX key (radar observer exercises), ARPA EX key (ARPA and manual plotting exercises), or the ship control window |
| Keep AIS out of a plotting exercise | Nothing to do: the manual plotting exercises switch the AIS display off and lock it (the AIS key reads AIS OFF and is greyed out; the VRM / ARPA panel says AIS OFF FOR THIS EXERCISE) until the trainee presses Finish, because their ships transmit AIS. In ROC exercises both ARPA and AIS are off. Elsewhere AIS is shown on every range scale, with the ARPA on or in standby |
| Halt and continue | Station, CLASSROOM: Pause and Run on a display's card, or Pause all and Run all. On a display: PAUSE / RUN in the header |
| Run faster | On a display: the speed box beside PAUSE: 1x, 2x, 5x, 10x |
| Start again from the beginning | Station, CLASSROOM: "Reset" on a display's card, or "Reset all" (it asks first: what the trainees have done in the exercise so far is not kept). On a display: "Restart" in the SCENARIO key, or open the exercise again |
| Go back in time | Station, CLASSROOM: "Back 2 min" or "Back 5 min" on a display's card, or "Take all back 2 min". The ships, weather and faults of that display return to that moment, its ARPA starts empty, and the trainees are told on the screen. Not in an ROC exercise. On the station's own radar: OWN RADAR, MENU, INSTR, "Take exercise back 2 min", "Back 5 min", "Back 10 min". The simulator keeps one state a minute for the last 40 minutes; with less than that behind it, a display goes back to its earliest state |
| Practise from a moment of a finished exercise | Records, open the exercise, move the replay to the moment, choose a display and press "Start this display from this moment". The display loads the exercise's scenario with own ship and every ship where the record had them, the clock at that time; it is free practice, not marked. Weather and faults changed during the exercise, programmed tracks and ships added during it are not restored. Not for ROC exercises |
| Move own ship | Station, CLASSROOM, "Move own ship": set a bearing and a distance (and, if wanted, a new heading and speed), then "Move" on a display's card. Own ship jumps there; the targets, the land and the clock stay as they are, and the ARPA starts empty, as after going back in time. The move is written in the record. Not in an ROC exercise |

Batches and assignments (station, BATCHES, "Batches, students and assignments"): add a batch, type the
trainees' names one per line, tick the exercises assigned to the batch, and save. "Students per
display" and "Hours per pair" are the academy's limits to set; nothing is enforced unless entered.

## 3. Changing the environment during an exercise

WEATHER in the menu (on a display, or on the station's OWN RADAR): sea state, rain squall and its intensity, abnormal propagation (ducting, which brings
second-trace echoes), refraction (standard, sub-refraction with detection ranges of about 80%, or
super-refraction with about 140%), interference from another radar, wind direction and speed, current set and
drift, and a tidal stream (maximum rate, direction of the flood, hours after slack at the start).
Changes act at once.

The rain intensity is a share of IMO's "heavy rain", 16 mm an hour: 25 is its "light rain" (4 mm an hour),
100 is heavy rain. Rain clutter fades with range, and the rain weakens every echo whose path crosses it,
far more on X band than on S band, so a target beyond a squall is detected later. A small target in rain
or sea clutter that is weaker than the clutter around it is not shown at any setting of the controls: the
trainee must use S band, a shorter pulse, or wait until it is closer or clear of the clutter (Radar and
ARPA Manual, 3rd edition, 3.6.2 and 3.7). The figures for the loss in rain are placeholders: see
`BOOK-CHECK-RADAR-ARPA-MANUAL.md`.

To set the weather on the displays, use the station's CLASSROOM, "Set this weather": sea state, rain
squall and its intensity, abnormal propagation, interference and, when filled in, the wind and the
current. "Send the weather to" chooses all displays or one of them. It acts at once, during an
exercise too.

**Visibility.** The simulator has no view from the bridge windows, so visibility is a condition of
the exercise, not something seen. "Visibility" in "Set this weather" sets it on a display: good, or
5, 2, 1, 0.5, 0.25 or 0.1 NM ("no change" leaves it). On a display or on the station's own radar it
is "Visibility" under WEATHER (blank is good), and the scenario editor has the same field. What
then happens on the display:

- the bridge reports the change ("BRIDGE: the visibility has closed to 0.5 NM..."), and OWN SHIP
  DATA shows VIS with the figure for as long as one is set;
- a look-out reports each vessel as she comes into sight, with her bearing, her bearing from the
  bow (Red or Green) and her range, and again when she is lost to sight. A vessel is taken to be in
  sight when her range is not more than the visibility: a placeholder, which leaves out her size,
  her lights, daylight and anything between;
- in the marking of the avoiding action, Rule 19(d) is applied to a vessel that was not in sight
  when the action was taken (exercises 9 and 25 apply it to every vessel, as before);
- the radar picture does not change, and the reports are written in the record;
- if no fog signal is being sounded while under way, "Needs attention" says so as a note.

Exercises 9 and 25 now start with a visibility (0.5 and 1 NM), and in exercise 30 it closes to
0.8 NM three minutes after the start.

**The picture.** Sea clutter is spiky: bright spots in streaks along the wave crests, new on every
turn of the antenna, so a spike can pass for a small echo on one scan. Rain paints as an irregular,
woolly area with a ragged edge and a heavier core, its texture drifting with the wind. In a sea of
state 2 or more, buoys and small craft fade for several scans together and come back; in the long
run they are painted as often as before, so the detection ranges of IMO table 2 and the clutter
controls are unchanged. None of this touches the ARPA's tracking. The figures are placeholders that
give the look the Radar and ARPA Manual describes (see `RADAR-PICTURE.md`).

**How the other ships behave** (station, CLASSROOM, "How the other ships behave"; on a display or the
station's own radar, WEATHER, "Other ships"): "Keep their course and speed (as the exercise is
written)", the normal setting; "Keep the collision regulations"; "Keep the regulations, but one gets
it wrong"; or "One ship keeps coming", careless or hunting (below). With the regulations kept, a ship that must give way to own ship alters to starboard in good
time (Rules 15 and 16; Rule 13 when she is overtaking; Rule 14 head-on); a stand-on ship holds her
course and speed and acts herself, to starboard, only when own ship has not and they are about to come
too close (Rule 17); in restricted visibility a ship that has own ship forward of her beam alters to
starboard (Rule 19(d)). She goes back to her course when own ship is past and clear. With "one gets it
wrong", the first ship to act turns 30° to port instead. "Set on the display chosen above" sends the
choice to a display, "On the station's own radar" sets it there. Ships on a programmed track, with a
scripted alteration still to come, at anchor or nearly stopped are left alone. The ships act on the true
situation (as if their look-out and radar were perfect). Each manoeuvre is written in the display's
record as an instructor's note; the trainees are not told. The exercises are marked for ships that keep
their course and speed: their answer keys follow the ships as they actually move, but the passing
distances may differ from the written exercise. Every figure (when a ship acts, how far she turns) is a
placeholder.

**One ship keeps coming.** One ship holds on while own ship comes close, and once own ship has acted she
comes back towards her, so that one good alteration is not enough: the trainee must keep watching, see
her CPA fall again, sound five short blasts and act again, boldly. "Careless" is the realistic case, a
ship with no proper look-out: every two and a half minutes she turns up to 15° back towards own ship,
three times at most. "Hunting" is a drill: every minute up to 20°, six times at most. Either one comes
back only while own ship would pass wider than 0.5 NM and the TCPA is between 4 and 30 minutes (never a
surprise at the last moment), and gives up when own ship has nearly stopped (under 3 kn) or is past and
clear. A bold action, or stopping, always gets clear. "Ship that keeps coming" chooses her: the target
chosen above in "Targets on a display", or the one that would come closest. The other ships keep their
course and speed. Every correction is written in the display's record. The figures are placeholders
(`KEEPS_COMING` in `src/engine/traffic-rules.ts`). Exercise 32 is built on the careless ship.

**Waves and swell** (WEATHER, Environment; station, "Swell from (°) and height (m)"). The sea comes from
the wind's direction; a swell can be added from any direction. A ship with a manoeuvring model and the
target ships of 50 m and more slow down in waves, most in a head sea, by the speed-loss method of Townsin
and Kwon as Kwon extended it, once the loss is more than the ship's sea margin (about 5% of her speed). A
beam sea pushes a ship sideways a little, small ships more. The swell rolls and slows the ship as a wind
sea does, but makes no sea clutter. The exercise ship (fixed rates, for plotting) is not affected. Every
coefficient is a placeholder (`src/core/waves.ts`); the direction factors have not yet been checked against
Kwon's paper.

**Tide** (WEATHER, "Tide (diamonds and height)"; station, "Tide"). On: the tidal streams of the tidal
diamonds are added to the current, read by the hour from high water at the reference port, between springs
and neaps (the slider) and between the diamonds (weighted by distance); the echo sounder reads the charted
depth plus the height of the tide by the rule of twelfths. "Height only" leaves the water still. "Hours from
HW at start" sets the tide's clock. WEATHER, "Tidal stream table" shows the table as a chart does (the hour
now marked) and the heights; with the area map on, the diamonds are drawn on the picture with an arrow for
the stream now. The four real areas have tables INVENTED for training: they are not from any chart or tide
table and must not be used for navigation. A scenario file can carry the academy's own diamonds and
heights (`env.tide` in the scenario format). Turning the tide on changes the water under the ships, so the
exercises' answers about the current follow what the ships actually do.

## 4. Targets

All of this is on the station, OWN RADAR, MENU, INSTR, "Inject events (this display)": it acts on the
station's own radar (for example to prepare a linked exercise). Every injection is written to the
exercise record.

**On a trainee's display, while the exercise runs** (station, CLASSROOM, "Targets on a display, while
the exercise runs"): choose the display (or all displays) and one of its targets, type a new course
and/or speed and press "Alter this target now"; "Remove this target" takes it away; "Add this
target now" puts a new vessel of any catalogue type at a true bearing and range from that own
ship, for a sudden threat. The trainees are not told; each act is written to the display's record.
The target list comes from the display's last report (every two seconds).

A programmed track for one of that display's targets: type its points under "Track for this target"
as true bearing / range from that own ship, in the order she is to pass them (for example
`045/6, 090/8`, at most 20 points), and press "Set this track". She steers from point to point and
carries on as she goes after the last. "Take off this track" leaves her on the course and speed she
has. The points are fixed on the water at the moment the track is sent.

**Random traffic** (below it): the number of ships, how many of them are on close-quarters courses
(they pass within 0.5 NM of that own ship in 15 to 35 minutes if nobody acts), the ring they start
in, and a seed. The same seed gives the same ships, so an exercise can be repeated and every display
given the same traffic round its own ship; "New seed" draws another. It can replace the ships there
(buoys and beacons stay) or be added to them, on the chosen display or on the station's own radar.

Alter a target: choose it in "Target", type a new course and/or speed, press "Alter target now".
A ship of a catalogue type comes round and changes speed gradually; a plain target changes at once.

Remove a target, or switch its AIS on or off: the two keys beside it.

Add a target: give a name, a type (28 vessel types, buoy, beacon), an echo strength (typical for
the type, or one of the IMO table 2 reference targets), true bearing and range from own ship,
course and speed, then "Add target now".

Programme a track for a target (it then steers from point to point by itself):

1. Choose the target. Buoys and beacons cannot be given a track.
2. Press "Programme a track".
3. Click up to 20 points on the radar picture, in the order the target is to pass them. They are
   drawn in orange and numbered. "Undo point" removes the last one.
4. Optional: type a "Speed on the track". Left blank, the target keeps its speed.
5. Press "Set track".

The target steers for each point in turn. A ship of a catalogue type turns on its turning circle
and puts the wheel over early, so a large ship on a tight track cuts the corners. After the last
point it carries on as it goes. "Take off track", or altering its course by hand, ends the track.

Tick "Show target tracks on this display" to see every programmed track in blue. Tracks are drawn
only on the station's own radar, never on a trainee's display. (A track for a target on a trainee's
display is typed, not clicked: see above.)

Each of up to 100 targets can have its own track. The scenario "Traffic: 100 ships on programmed
tracks" shows 100 ships running together. The ARPA tracks 40 targets at a time.

## 5. Faults

On the station, CLASSROOM, "Faults to send": set the faults, then "Send faults" on one display's card,
or "Send these faults to all displays"; "Clear faults" puts them all back to normal. The trainees
are not told. (On the station's own radar the same faults are under MENU, FAULTS.)

| Fault | What the trainee sees |
|-------|-----------------------|
| Gyro error (degrees) | Heading, bearings, picture and ARPA all use the wrong heading. Nothing says so |
| Log error (knots) | Speed and sea-stabilised vectors are wrong |
| Heading marker error (degrees) | The heading line is painted off the ship's head |
| VRM error (per cent) | The variable range marker reads wrong |
| Radar performance (per cent of echo power) | Weak echoes are lost; the performance monitor shows it. 50% is a loss of 3 dB (detection ranges about 84% of normal), 10% a loss of 10 dB (about 56%) |
| Speed log FAILED | The ARPA shows SPEED LOG INPUT ABSENT |
| Gyro compass FAILED | The ARPA gives an equipment malfunction warning and loses all tracks; the picture goes to unstabilised head-up with relative motion, and bearings are relative only |
| EPFS (GNSS) FAILED | No position anywhere: NO FIX in the position, no latitude and longitude at the cursor, COG and SOG blank, own ship's AIS sends no position, and the ARPA warns EPFS INPUT ABSENT. The trainee must fix by radar (exercise 23 starts this way) |
| Radar VIDEO signal LOST | The warning RADAR SIGNAL LOST: VIDEO. The echoes fade and the picture reads NO RADAR PICTURE; trails stop; after six turns of the aerial without an echo every tracked target is lost (lost target warnings). The AIS targets stay, with their data and their CPA and TCPA alarm (IMO MSC.192(79) 9.5). Clear the fault and the picture comes back; the targets must be acquired again |
| Radar SYNC (trigger) signal LOST, AZIMUTH signal LOST, HEADING MARKER signal LOST | The same effect, and the warning names the signal (IMO MSC.192(79) 5.34.2 asks for an alarm on each). With the heading marker lost the heading line is not painted either. Several can be set together: the warning names them all |
| Picture FROZEN | The echoes stop being updated and stay where they were on the screen, under the words PICTURE FREEZE, with a warning (IMO MSC.192(79) 5.34.1). The ARPA and the AIS go on working, so the symbols move away from the frozen echoes: that is what the trainee should notice |
| Own ship's anchor DRAGGING | Only while own ship is at anchor: she drags at 0.5 kn with the current. An anchor watch set on a fixed echo gives its alarm once she has moved the set distance (exercise 24 does this by itself ten minutes after anchoring) |
| AIS shore station REPEATING | A shore station repeats every AIS report it hears, own ship's too, 30 s late and every 10 s. The display must not use them while it hears the ships directly (IEC 62388 11.5.3.1), so the trainee sees no change. The line under the faults counts the repeated reports received, not used and used |

Positive values mean the instrument reads high. The ship's real motion does not change. An error
comes on gradually; while it is changing the ARPA vectors are disturbed, so allow one tracking
window (3 minutes) after it stops before judging the effect.

"Show truth" (station, OWN RADAR, MENU, FAULTS) lists, for each tracked target on the station's own
radar, the real target behind the track and its real CPA, TCPA, course and speed, and counts target
swaps.

## 6. Following the trainees

The station's CLASSROOM shows a small picture and the state of every display (exercise, time,
heading and speed, tracks, answers, alarms), with Pause, Run, Start exercise, Send faults and Clear
faults for each, and Pause and Run for all. "Message to all displays" sends a typed message. Trainees answer with the
VHF/SIGNAL key: typed messages, or voice messages with "Hold to talk" (since version 0.7.0). Hold the key,
speak (up to 30 seconds), release: the clip goes to every station, the instructor's too, and plays there; the radio
log shows "[voice, 7 s]" with a key to play it again. It is not a live radio: a message is heard once it has been
spoken. The exercise record notes each voice message, not the sound. The microphone works only on a secure page:
the shortcuts made by `install-display.ps1` allow it; a display opened by typing the server's address does not.

### 6a. Watching several displays at once

One instructor cannot watch four displays: while he or she attends to one, events on the others go
unnoticed, and the assessment then rests on what happened to be seen (T. Karlsson, *The importance of
structured briefings and debriefings for objective evaluation of ARPA simulator training*, Chalmers
University of Technology, 2011: interviews with six instructors at one institute). So each display
watches itself and tells the station what to look at. On the station, CLASSROOM:

- **Needs attention.** One list for all displays, the most urgent first, and among equals the one that
  has waited longest. NOW: a vessel about to pass inside the safe distance within 6 minutes (it says
  whether action has been taken), a vessel already inside it, land within 0.3 NM while under way.
  SOON: a vessel that will pass too close within 12 minutes and is not tracked, the ship off her route
  by more than 0.3 NM, in a separation zone or against the flow of a lane, an alert left
  unacknowledged for a minute, a turn to port in a plotting exercise, the radar not transmitting under
  way, time up. NOTE: two minutes left, the gain very low or a clutter control very high, no control
  touched for three minutes, paused for three minutes. "Watch" beside a line opens that display.
- **The class table.** One row for each display: the trainee at the controls, the exercise and its
  time, questions and actions done, points so far (the final percentage when finished), the vessel
  that has come closest and how close, when own ship first altered course or speed, and the number
  of flags.
- **Watch** (on a display's card, or in the list): the trainee's own radar picture, sent every two
  seconds, with the settings in use (range, band, pulse, gain and clutter, presentation, ARPA and AIS)
  and that display's flags. "Stop watching" ends it; it also ends by itself if the station is closed.
- **Observe** (on a display's card): the observation checklist for what the simulator cannot judge.
  Tick Yes or No as you see it, for the whole group or for one trainee ("About"); pressing a tick
  again takes it off. "Save notes" keeps free text. The ticks and notes go into the record of the
  exercise that display is working and are printed in its report. Under each item is its
  **standard** (what Yes looks like and what No looks like), so that every instructor ticks against
  the same words, and, for eight of the twelve items, what that display has **measured** so far: the
  radar settings, the range scales used, when the dangerous vessels were tracked, the most dangerous
  vessel now, the first action with who took it and the risk at that moment, the closest approach,
  the distance off the track and the land, and the alerts. "Show the standard of each item" hides
  the standards to save room. "Checklist items" holds the list, one item a line; a standard may
  follow the item as `item :: what Yes looks like :: what No looks like`. Put in the objectives you
  gave at the briefing. The twelve items and their standards are a proposal, not from a syllabus.

Every flag of the NOW and SOON kinds is also written into the display's record as a **bookmark**, so
what was missed live can be found afterwards (section 8). The flags use the real positions of the
ships, which the trainee does not have; they are for the instructor only and take no part in the
marking. All their limits are placeholders (`ATTENTION_LIMITS` in `src/train/attention.ts`).

**Who did what in a group.** When two or more names are logged in at a display, the trainees choose
who is "At the controls" (MENU, own ship keys); in an examination they take the controls in turn,
one part each. The record keeps who had the controls and for how long, and every answer, every
action and the first alteration of course or speed carries the name of the trainee who had the
controls then. The assessor can give a decision for each trainee as well as for the group
(section 8a).

**Timed changeovers.** Station, BATCHES, "Change over at the controls every ... minutes", then "Save
batch and limits" (it saves with or without a batch chosen). A display with two or more trainees
then gives the controls to the next one each time that many minutes of exercise time have passed,
with a message on the screen, so that each gets a like share. A change made by hand in between is
kept: the turn passes on from whoever has the controls. Blank: the trainees change by hand.

## 7. Several displays working together

Other browser tabs on the same computer link by themselves. For several computers:

1. On one PC, in the simulator's folder, run `npm run serve`.
2. Open the address it prints in the browser of every display.
3. Open the instructor station at the address followed by `/instructor`.
4. Load a scenario on the station's OWN RADAR, then in CLASSROOM press "Start a LINKED exercise on all
   displays with the scenario loaded here". Every display loads the scenario at the same moment, each own
   ship starts at a different position 5 NM from the scenario start, and every own ship is a target
   on the others' radar. A linked exercise runs at 1x.

**A copy hosted on a web site (for example on Vercel)** serves the page only: it has no classroom
server. The station and the displays then find each other only when they are open in tabs of the same
browser on the same computer (good for showing the simulator). Displays on other PCs do not appear in
CLASSROOM, their records do not reach RECORDS, and the station's batches do not reach them; the
station's CLASSROOM says "no classroom server at this address (a hosted copy)". For a class on several PCs run the
classroom server as above.

This has been proved with five separate browsers going through the server on one machine
(`npm run test:link`): monitoring, a linked exercise, pause and run, messages, an exercise started from
the station, a finished exercise's record reaching the station, a target added and altered and random
traffic sent from the station, the records and the class kept on the server's disk and taken up by a
second station, and finding the
server again after it has been stopped and started. It has not been tried on separate PCs over a
classroom network: do that before a class. If the server stops, each display shows "server out of
reach (trying again)" and links up again by itself when the server is back. Since version 0.7.1 nothing that must
arrive is lost meanwhile: an exercise record (the latest copy of each), a new trainee account or the station's class
settings sent while the server was out of reach is kept and sent when it answers again ("server (sending n kept
messages)"); statuses, pictures and commands are not kept, as they would arrive stale. A display that has just opened
carries out the commands sent after it opened, even before its first contact with the server.

## 8. Records, replay and assessment

Station, RECORDS, "Records, replay and reports" lists every finished exercise (from every display that
reached the station, and the station's own) with the trainees, the
exercise and the score. "Open" shows:

- the replay: own ship's track in green and the targets' in yellow, with the events and alarms up
  to the time shown. "Play" runs it; the slider moves to any moment. "Replay speed" goes from 0.25x
  (slow motion) through 1x (real time) to 60x. Positions are recorded every 10 seconds and the
  replay moves the ships smoothly between them. Below the track plot is the radar
  picture as the trainee saw it, one picture every 15 seconds, in step with the slider. Pictures
  are kept in the browser of the display that recorded them: a record sent by a display on another
  PC, or brought from another computer, has none;
- the bookmarks: one key for each moment something was flagged on the display during the exercise
  (section 6a); a click takes the replay to ten seconds before it;
- the result, item by item, the trainees' own debrief notes and radio log, who was at the controls
  and for how long, and the instructor's observations and notes. Under each item of the result,
  "Why" opens the reason for the correct answer, where on the screen it is found, the rule behind it
  and the working with the numbers that were on the trainee's screen when he or she answered (for an
  item not answered, or an action or outcome, when Finish was pressed). The trainees see the same on
  their display after Finish, except in an examination;
- the assessor's decision: "Competent" or "Not yet competent", the assessor's name and remarks, and for
  a group a decision and remarks for each trainee. What the assessor enters stays when the display
  sends the record again (after the trainees save their debrief). The
  score is a guide only; the assessor's decision is the prime criterion (STCW Code A-I/12,
  paragraph 8);
- "Result (CSV)", "Report (print or save as PDF)" and "Record (JSON)". "Export all (CSV)" saves the
  whole list. The station's browser keeps the newest 60 exercises with their replay; when one is
  dropped to make room, what the trainee file and the comparisons need is kept without the replay
  (up to 300 more). To keep more, see "Keeping the records" below.

**Progress of a trainee** (under the list: choose the name, "Progress of this trainee"): how many
attempts at how many exercises, the mean of the latest scores, a chart of the score at each scored
attempt (oldest first, the pass mark as a rule if one is set), each exercise with its attempts and
its first, best and latest score and the change between first and latest, and every attempt with
what was the trainee's own. Exercises differ in difficulty, so the line of the chart is not by
itself a measure of progress: the change within one exercise is. The same is printed at the end of
the trainee file. **Progress of a batch** (BATCHES, "Progress of this batch"): each trainee against
the exercises assigned to the batch (or, with none assigned, those attempted), with the best score
in each, bold where found competent, and how many are done.

**Keeping the records** (RECORDS, "Keeping the records"). Two ways, and they can be used together:

1. **On the classroom server.** When the simulator is served by `npm run serve`, the server can
   keep every record with its replay, and the batches and settings, as files in the folder `data`
   beside it on its own computer. When it starts it prints a **station key** (sixteen characters;
   it is also in `data/station-key.txt`). Type it once under "Server key" and press "Use this server
   key". From then on the station sends each record to the server, and the trainee files, the
   progress and the comparisons reach back over everything the server holds, however old. An
   exercise whose replay is no longer in the browser is listed under "On the server": "Bring this
   exercise back with its replay" opens it. On another PC (or after the browser's data is lost),
   open the station, type the key, and press "Take the batches and settings from the server".
   Deleting a record at the station deletes it on the server too.
2. **A backup file.** "Back up everything (JSON)" saves the class and every record held in the
   browser in one file. "Restore from a backup" adds the records and the batches this station does
   not have, and on a station with no batch yet takes the settings too. It never deletes.

**Instructors' accounts, backups, export and import** (RECORDS, "Keeping the records", "Backups, export
and instructors' accounts on the classroom server"; shown while the station uses the classroom server):

- **Accounts.** Each instructor can have an account of his or her own (name and password), so that the
  server knows who did what. While there is no administrator, the station key may make the first
  account, which must be an administrator's: type a name and a password of 8 characters or more,
  choose "Administrator" and press "Add this account". From then on an administrator adds and removes
  accounts ("Set password" gives an account the password typed in the password box), and each
  instructor logs in at the station with "Log in to the server" and can change his or her own
  password. A login lasts 12 hours; "Log out of the server" ends it. After 5 wrong passwords for one
  name, that name must wait 15 minutes. (These three figures are placeholders, in
  `server/server.mjs`, ACCOUNT_RULES.) Passwords are kept as salted scrypt hashes in
  `data/instructors.json`, never as typed.
- **The station key** keeps working beside the accounts. Once every instructor has an account, an
  administrator can press "Switch the station key off": then only a login opens the records.
- **The classroom link is protected** (since version 0.9.0) from the first time the instructor station
  uses the station key or a login. From then on only the instructor station can pause, run or start the
  class's exercises and send the class settings; the trainees' records, live pictures and results go to
  the instructor station only; and a record can be replaced only by the display that sent it. A display
  that tries to replace another's record is refused, and the station shows a message. To open the link
  again (not recommended), delete `data/link-protected.json` on the server.
- **Each display's card** in CLASSROOM shows its collision alarm limits (CPA and TCPA). In red: a limit
  of 0, the radar not transmitting or the ARPA on standby, any of which means that display gives no
  collision alarm.
- **What was done** lists the newest entries of `data/audit.log`: logins and refused logins, records
  kept and deleted, settings saved, accounts made and removed, backups, restores, imports and exports,
  each with the time, the name and the computer's address (administrators only).
- **Check the records** (since version 0.3.0). Every line of the log is chained to the line before it by a
  SHA-256 hash, and every record is logged with a digest of what was saved. "Check the records" (or
  `npm run verify` on the server's computer) finds a log line changed, removed or added afterwards, and a
  record or replay changed outside the simulator. Restoring a backup first checks and logs the result, then
  seals the restored records again; an import seals only the records it adds. Records saved before 0.3.0 are
  counted apart and not checked. Limit: someone who can write to the data folder can rewrite the whole log
  with a new chain. Write the **head of the chain** that the check shows into the institute's record
  register at intervals (each week, say): a rewritten log no longer passes through a head written down. The check
  is itself written in the log; since version 0.7.1 the head it shows is the one after that line, so it is the
  log's head at the moment of the check.
- **A forgotten password.** On the server's own computer, in the program folder:
  `node scripts/reset-password.mjs "<account name>"` prints a new password for that account (add `--admin` to
  make the account an administrator, for example when the only administrator has forgotten the password). The
  instructor logs in with it and changes it. The reset is written in the audit log. A forgotten station PIN (the
  4 to 8 digits of the instructor station itself) cannot be reset this way: it is kept in the station's browser
  (local storage, key `radar-sim-store-v1`). Clearing that browser's stored data for the simulator sets the PIN back
  to 0000, and also removes the records held only in that browser; records already on the classroom server stay.
  Keep the PIN written down in a sealed envelope.
- **Licence** (since version 0.4.0). The supplier's licence file goes in the server's data folder as
  `licence.json`. If it is missing, not valid, expired, for another institute, or more displays are working
  than it allows, the header of every page says so in red (hold the mouse over it for the reason). Nothing
  stops working. See `docs/LICENSING.md`.
- **Backups.** The server backs itself up once a day (at its start and then every hour it checks
  whether today's is made), keeping the last 14 days, in `data/backups`; "Back up the server now"
  makes one at once. A backup holds the records with their replays, the list and the class settings,
  not the accounts. "Put the server back to this backup" (administrators) makes the server's records
  and settings what they were then, after keeping what it holds now in a backup of its own ("before a
  restore"). The stations then send again whatever they still hold that the server lacks.
- **Export and import.** "Export everything on the server (one file)" saves all the server holds,
  records with their replays and the class settings, in one file to keep on another computer or a USB
  stick. "Import a server file" (administrators) adds to this server the records it does not have and,
  if it has none, the settings; it never replaces or deletes, and it first makes a backup ("before an
  import").

Neither the store nor the backups are encrypted, and the station key and the passwords travel in
clear on the classroom network: this keeps trainees out, not a determined intruder. The files hold trainees' names and results: keep the
`data` folder and the backups as the institute keeps its other records. Never put the `data`
folder in the project's Git repository (it is listed in `.gitignore`). The radar pictures of the
replay stay in the browser of the display that recorded them and are not sent to the server.

## 8a. Assessing fairly: each trainee, the evidence, the sheets, the debrief

Four difficulties are often raised about assessment on a simulator: one trainee is hard to assess
inside a group, the evaluation depends on the instructor, exercise sheets do not give the same
criteria every time, and the debrief is as good as the instructor who gives it. The remedy built
here follows what Karlsson's study (section 6a) recommends: stated objectives, one sheet of them
ticked during the exercise, and a structured debrief. The simulator answers each difficulty with a
record of facts and a fixed form. It does not decide: the assessor does (STCW Code A-I/12,
paragraph 8). Every standard, limit and rule here is a proposal or a placeholder, and none has
been tried by an instructor with trainees.

**Each trainee of a group.** In an opened record, "Each trainee" shows for each name the time at
the controls, how many answers and actions were given while he or she had them and how many were
right, the points of those, the instructor's observations about him or her, and how many moments
were flagged NOW while he or she had the controls (such a moment may have grown from what was done
before the changeover: look at it in the replay). What is judged from the whole exercise (a safe
passing, the time limit) belongs to the group. Under the records list,
choose a name and press "Trainee file": one page for one person, every recorded exercise he or she
took part in, oldest first.

**The evidence before the decision.** Above the decision the record sets out: the score against the
pass mark that was in force, any safety outcome not met, how many moments were flagged, the
instructor's ticks, the measured facts, and the criteria the exercise was marked with on its day
(kept in the record, so a later change of the limits does not change what an old result means).
When a decision goes against this, the station says where and will not save it until a reason is
written in the remarks: "Competent" with a safety outcome failed, a moment flagged NOW, a score
below the pass mark or more No than Yes; "Not yet competent" with nothing in the record against the
trainees. The same is done for each trainee of a group. The decision can still be made either way;
the reason is kept with it.

**Assessors compared** (under the records list): for each assessor, how many exercises were decided,
how many found competent, the mean score of those and of the ones found not yet competent, and how
many decisions went against the record. Like figures mean like marking. A difference is a reason to
talk, not a proof: the classes may have differed.

**One sheet for every exercise** (station, EXERCISES, Exercise sheets): the same form for all 33
exercises and the six ROC exercises: the objective, the briefing, every item the simulator marks
with the limit it uses and its points, the instructor's checklist with the standard for each item,
the time allowed, the pass standard and the debrief questions. It is made from the data that does
the marking, so the sheet and the marking cannot differ. Give it out at the briefing. (The marking
sheets of section 9 are a different paper: they are for the institute to write in its own limits.)

**The guided debrief** (in an opened record): five steps, the same every time. 1 The trainees' own
view, before anything is shown. 2 The key moments: one key for each flag, each change at the
controls, each act of the instructor and each alarm; a click takes the replay there. 3 The facts
against the criteria: what was met and what was not. 4 The questions: written from what happened in
this exercise (each flagged moment, the first action or the lack of one, each outcome not met, each
wrong value), then the exercise's own. 5 The goals agreed. Tick each step as it is done, type the
goals, "Save the debrief". "Debrief pack" prints all of it on paper. "The class on this exercise"
lists every recorded attempt at the same exercise, the best score first, with the first action, the
closest vessel and the flags of each, for a debrief of the whole class.

## 9. Scoring settings and marking sheets

Station, EXERCISES, "Scoring settings (placeholders)". None of the values comes from an approved marking
scheme. Enter the academy's own tolerances and pass mark, or leave the pass mark blank to report
scores without pass or fail. "Radar bearing / course to steer tolerance" applies to the bearings
taken by EBL and to every course to steer (exercises 10, 11, 23, 24, 27, 31 and 33); "Course
tolerance" applies to the courses of other ships.

The fields that begin "ROC" are the limits of the six ROC exercises: the plotting tolerances
(course, speed, CPA, TCPA and aspect), the largest fix error and the least angle of cut, the set and
drift tolerances, the cross-track limit of the blind pilotage, and for the heavy traffic the least
alteration and the range and time to CPA under which the first action counts as late. They start
at the placeholders (course 3°, speed 0.5 kn, CPA 0.2 NM, TCPA 1.5 min, aspect 5°, fix 0.15 NM,
cut 30°, set 10°, drift 0.3 kn, track 0.4 NM, alteration 30°, 4 NM and 12 min). An ROC exercise is
marked with the values in force when it starts; the trainee's screen and the record show them, and
the exercise sheets show the values set now. The ROC safe passing distance (1 NM) and the clearing
range margin (0.3 NM) stay fixed in the program.

Station, EXERCISES, "Marking sheets": choose one exercise or all of them and print (or save as PDF). Each is
one A4 page: the items the simulator checks, how it judges each, and the value it uses now (the
settings above), with empty boxes for the institute's own tolerance or limit and points; the
items the assessor judges that the simulator does not (timing of the action, resuming course,
communication, use of the controls); the pass mark; the assessor's decision, name, signature and
date; and a line for whoever approves the marking scheme. The syllabus references on each sheet
come from the draft table in `docs/SYLLABUS-MATRIX.md`, which no instructor has reviewed yet. When
the institute has filled the sheets in, enter its tolerances and pass mark here; tolerances that
are fixed in an exercise (for example the 0.25 NM track limit of exercises 10 and 24) are listed on
the sheets and can be changed in the program only. The "Set-up" fields are the limits of radar exercise 22 (switching on
and setting up): the lightest and heaviest noise speckle that count as a light speckle, how far
from the best the tuning may be, the least brilliance, and the sea and rain settings that count as
zero.

**Institute profile.** An institute can set its name, address, logo, a line for the foot of every report, and
its own marking scheme once, at installation, in a file `institute.json` (see `docs/INSTITUTE-PROFILE.md`).
Its marking becomes the starting scoring settings of every station, and "reset" returns to it. Every printed
document then carries the institute's letterhead, and every report and record says which version of the
simulator made it (the version is also at the foot of the screen).

## 9a. The exercises in the real areas (23 to 26)

| No. | Exercise | What is set up | What is marked |
|-----|----------|----------------|----------------|
| 23 | Mumbai: radar fix with the GNSS failed | Own ship about 6 NM off the coast, 060° at 8 kn, GNSS failed from the start | Range and bearing of Malabar Point (18°56.9'N 072°47.5'E, from the coastline data), own ship's latitude and longitude, two questions, and at least 1 NM off the land all the time |
| 24 | Goa: parallel index approach, anchoring and anchor watch | Track 090° to an anchor position at 15°24.0'N 073°42.0'E, current 160° 0.5 kn, a buoy laid for the exercise | Index line set, course to steer, the VRM range of Mormugao Point from the anchor position, track kept within 0.25 NM, anchored within 0.3 NM, anchor watch set on the buoy, and its alarm acknowledged when the anchor drags (ten minutes after it is let go) |
| 25 | Kochi: collision avoidance in restricted visibility | A container ship nearly ahead, an LNG carrier on the starboard bow, fishing boats (one in a rain squall), a tanker at anchor | Ships tracked, CPA and TCPA, two questions, the action (Rule 8 size and Rule 19(d)), every vessel passed at 1 NM or more |
| 26 | Gulf of Kutch: tidal stream and a meeting ship | Flood stream 075° growing from 1.2 kn, a tanker at anchor, a container ship meeting nearly end on (CPA 0.4 NM) | Ships tracked, the tanker made the ground reference, set and rate of the stream, the container ship's CPA and TCPA, two questions, the action, every vessel passed at 1 NM or more |

The ships, current and stream are invented, the buoy in exercise 24 is laid for the exercise, and
the reference points' positions come from the coastline data (about 250 m accuracy), not a chart.
Every limit is a placeholder.

## 9b. Exercises 27 to 33 (added 18, 20 and 21 Nov 2026)

| No. | Exercise | What happens | What is marked |
|-----|----------|--------------|----------------|
| 27 | Monitoring a planned route on the radar | A route of three legs (040°, 090°, 030°) past two buoys, with a current of 1.5 kn setting across it | Course to steer, two questions, never more than 0.25 NM off the route, the last waypoint passed |
| 28 | Traffic separation scheme with dense traffic | Own ship northbound in her lane; a ferry crossing from starboard on a collision course, a slower ship ahead, a faster one astern, southbound traffic, a fishing boat in the separation zone | Ferry and slow ship tracked, the ferry's CPA, three questions on rule 10, in the lane with the flow (at most 30 s in the zone or against the flow), every vessel passed at 0.5 NM or more |
| 29 | Man overboard | Two minutes after the start the look-out reports a man overboard (a message on the display); the person gives no radar echo | MOB key within 30 s, three questions, the reciprocal course, back to within 0.1 NM of the person at 5 kn or less, a search pattern laid on the radar |
| 30 | Safe speed in restricted visibility | 16 kn towards a rain area with three fishing boats in it; three minutes after the start the visibility closes (a message) | Three questions on rules 6 and 19, speed over the ground down to 8 kn within 8 minutes, every vessel passed at 0.5 NM or more |
| 31 | Timed test: acquire, assess and report | Six ships; 8 minutes of exercise time | All six tracked, the one with the smallest CPA, CPA and TCPA of ship A, bearing and range of ship F, finished within the time |
| 32 | A ship that keeps coming | Good visibility; Ship K crosses from starboard on a collision course, with no proper look-out ("careless", see section 3): once own ship has given way she edges back towards her, up to three times | Ships tracked, who gives way, the first action large enough, acted again within 6 minutes of her first coming back (a further 20° or more, or the speed down to 60%; not needed if she never came within 2 NM), five short blasts sounded after she came back, two questions, every vessel passed at 1 NM or more |
| 33 | Tidal streams: course to steer from the tidal diamonds | Off Mumbai, HW−3 at springs, tide on (invented streams and heights); a fairway buoy 10 NM away across the flood; a ship at anchor and a trawler | Diamond A's set and rate read from the table, the course to steer for the track, the height of tide by the rule of twelfths, two questions, the set and rate found on the radar after 25 minutes, kept within 0.4 NM of the track, the buoy reached, every vessel passed at 0.5 NM or more |

Every figure in the last column is a placeholder (`NAV_LIMITS` in `src/train/nav-exercises.ts`): none
comes from a rule or a syllabus. In exercise 30 the "safe speed" of 8 kn is only a figure to mark
against; on board it is the master's judgement. The questions are on rules 6, 10, 15 and 19 of the
collision regulations and on the search patterns of the IAMSAR Manual, volume III: check them.

## 9c. Time limits and examinations

**Time limit** (station, EXERCISES, Scoring settings, "Time limit for the exercise"): choose an
exercise, type the minutes allowed, press "Set this time limit". The exercise then has one more
marked item, "Finished within the time allowed", worth a safety outcome's points, and the trainee
sees the time left. Blank takes the limit away (exercise 31 then keeps its own 8 minutes). The
limit is exercise time and does not run while the exercise is paused. It is not offered for the
six ROC exercises; the ROC heavy traffic exercise ends by itself after its own 40 minutes, which
its sheet and its record give as the time allowed.

**Examinations** (station, EXERCISES, Examinations): the ROC practical examination and the ARPA
practical examination are each a list of exercises worked one after the other. Choose the parts
(hold Ctrl or Cmd and click), "Save the parts", choose the display and press "Start the ROC
examination" or "Start the ARPA examination". The display starts part 1; when the trainee presses
Finish it offers the next part. Each part is recorded and marked as usual and tagged as part of
that sitting. "Examination results" prints one page for each examination taken: the parts with
their points, the total, the pass mark if one is set, and room for the assessor's decision. The
six ROC exercises now give points as well as their report, and count in the total (below). The parts proposed (ROC: 22, ROC plotting, 13, 15, ROC position fixing, 10; ARPA: 22, 23, 24, 1, 5) are only
a proposal: no syllabus read for this project lists the parts of either examination. The ARPA
parts cover the four items DG Shipping Circular 5 of 2004 assesses by simulator demonstration
(`docs/SYLLABUS-MATRIX.md`, section 3): display set-up (22), plotting own ship's position (23),
parallel indexing (24) and target information from the ARPA (1, 5).

**Points for the six ROC exercises.** Each ROC exercise ends with a table of points under its
report, worked from that same report. Plotting: the six values, the aspect, the risk and the
situation (90 points). Position fixing: the fix within 0.15 NM and an angle of cut of 30° or more
(30). Set and drift: the two fixes, the set and the drift (40). Clearing range: the range recorded,
kept outside it, clear of the shoal (50). Blind pilotage: the last waypoint reached, within 0.4 NM
of the track, afloat (50). Traffic: every ship passed at the safe distance, action in ample time,
action large enough (60). What counts for the plot and for the set and drift is the **first** check
of the answers, and a fix is marked as it stands when first completed (two charted objects),
because the report then shows the real values. In the traffic exercise the notes about the
collision regulations stay advice and carry no points. All these limits and points are
placeholders: the limits above are the starting values of the "ROC" fields of the scoring
settings (section 9), and the points are those of the other exercises.

## 10. Checking the exercises: the self-test

Station, EXERCISES, "Self-test of the exercises", "Run self-test". Three robots work every ARPA, radar and
plotting exercise, the setting-up exercise 22 included. The careful robot follows the briefing and must score 100%; the wrong robot
gives wrong answers, which must all be rejected; the idle robot does nothing and must not be
credited. This checks that every exercise runs, can be completed and is marked properly. It does
not check that the answer key is good seamanship, and the ROC exercises are not included. Run it
after any change of scoring settings.

## 10a. The robot student (`radar-simulator.html#demo`)

Open the simulator with `#demo` after its address (from the classroom server: its address followed by
`/#demo`). The display opens with no login and a bar at the foot of the screen in place of the legend. Choose
an exercise of the ARPA EX list (1 to 33, or all of them one after another), a level from 1 (Beginner) to 5
(Excellent), a seed and how fast the clock runs while the robot waits (1x to 20x, 10x unless changed; its actions
are always at normal speed), then press START.

**Teaching with it.** The WHY panel shows the reason for each thing the robot does: where it looks, the rule and the
working with the numbers on the screen. Tick **TEACH: stop at each reason** and the robot stops after each reason
(and each mistake), with the clock waiting, until you press **NEXT** (or Space, Enter or N). Click a WHY or MISTAKE
line in the log to see it again. The robot works only the ARPA EX list (1 to 33), not the six exercises of the ROC
tab.

The robot works the exercise with this display's own controls: a yellow pointer marked ROBOT moves to each key,
box, slider and target and presses it. It opens the exercise from the ARPA EX list, reads the briefing, presses
RUN, acquires by clicking the echoes, sets limits, zones and past positions, uses the trial manoeuvre before it
alters, gives way, steers by the parallel index line or the route, anchors, presses MOB and makes a Williamson
turn, plots by hand with EBL and VRM in exercises 12 to 21, switches on and sets up the radar in exercise 22,
types its answers, presses Finish, and writes and saves its debrief notes. The caption in the middle of the bar
says what it is doing and why; the log on the right keeps every step, every value it read and every mistake.

- Level 5 does everything the briefing asks, in good time, and every item is credited (checked for all 33 by
  the unit tests and through the screen by `scripts/robot-demo-test.mjs`).
- Levels 4 to 1 make mistakes on purpose, by chance: misread values, wrong choices, steps forgotten, avoiding
  action too small, late or to port, alarms left unacknowledged, sloppy steering, the gain or tuning left wrong,
  MOB pressed late. Each one is written in the log in amber, so the result can be laid beside what it did.
  The same level and seed give the same mistakes (the clock on a screen differs a little from run to run, so a
  value read off it can differ in the last figure).
- PAUSE stops the clock; STOP ends the run; TAKE OVER stops the robot and leaves the exercise to you. While the
  robot has the controls, clicks and keys on the display are held back; the bar always works.
- Its records are saved like any other (replay, evidence, debrief) and sent to the station, under the name
  "Robot student (level n)" and marked as the robot's (with the moment of a take-over). They are left out of every
  trainee's file and progress, the batch progress and the class comparison.

What it is for: showing a class what an exercise asks for, what full marks look like, and how the marking
answers to good and poor work; checking an exercise after a change. What it is not: a model of how trainees
learn or err. The robot answers each question with the value the exercise checks against, rounded as it would
be read off the display (the manual plotting it works from its own EBL and VRM readings), so it proves nothing
about the answer key itself. The chances of each mistake at each level are chosen for the demonstration, not
measured from trainees, and are no part of any marking scheme.

## 11. Making scenarios

Station, SCENARIOS, "Scenario editor": start from an existing scenario, set own ship's heading and speed,
sea state and current, list the targets (bearing and range from own ship's start, course, speed,
one optional alteration at a given minute), then "Load in simulator" or "Save to library". Saved
scenarios appear in the free practice list. "Download JSON" and "Open JSON file" move scenarios
between computers. A track can be written into a scenario file for any target as
`"route": { "points": [{ "e": 2, "n": 5 }, ...], "speeds": [null, 8] }` (east and north in NM
from the scenario origin; at most 20 points). Structures that give false echoes are written as
`"structures": [{ "name": "Cable", "kind": "power-line", "a": { "e": -1, "n": 3 }, "b": { "e": 1, "n": 3 } }]`
with kind "power-line", "bridge" or "reflector" (a quay wall or other large flat face). The
scenario "False echoes: power line, bridge and quay" shows all of them.

For a target, `"paint": 0.5` makes a fading echo that the ARPA sees on only every other scan (the
standard's test of tracking through 5 scans in 10). `"ais": true` gives AIS to a small craft, and
`"aisClass"` sets the AIS class: "A", "B-CS" or "B-SO" (class B reports less often and sends no
status, rate of turn, IMO number or voyage data). `"aisStatic"` sets what the AIS sends besides
the position, for example
`"aisStatic": { "destination": "MUMBAI", "eta": "13 NOV 1800 UTC", "draughtM": 10.2, "shipType": "Tanker", "imo": null }`
(null: not sent, shown to the trainee as MISSING; also `"navStatus"` and `"posAccuracy"`, "high"
or "low"). Left out, a ship gets a made-up IMO number and a type from its catalogue type, and no
voyage data.

### Real areas: coastlines, land heights, depths and sea marks

Four real areas are built in: the approaches to Mumbai, Mormugao (Goa) and Kochi, and the Gulf of
Kutch. A scenario file uses one with `"terrain": "mumbai"` (or `"goa"`, `"kochi"`, `"kutch"`) and its
origin, for example `"origin": { "lat": 15.4167, "lon": 73.5 }` for Goa; positions in the file are then
NM east and north of that origin. Start from one of the four scenarios in the editor to keep both.

How land paints is set by one figure, `LAND_REFLECTIVITY` in `src/engine/terrain.ts` (now 10, a
placeholder). If an experienced radar observer finds that a coast is seen too early or too late
compared with a real set, that is the figure to change; see `docs/RADAR-PICTURE.md`.

To add an area, or to make the data again, a developer needs the land-height tiles (Copernicus DEM
GLO-90, free, with the credit given in the scenario descriptions). On a Windows PC, in PowerShell:

    $ProgressPreference = 'SilentlyContinue'
    $dir = "C:\path\to\radar-sim\terrain-src"
    New-Item -ItemType Directory -Force $dir | Out-Null
    foreach ($t in "N18_00_E072_00","N18_00_E073_00","N19_00_E072_00","N19_00_E073_00") {
      $n = "Copernicus_DSM_COG_30_${t}_DEM"
      try { Invoke-WebRequest -Uri "https://copernicus-dem-90m.s3.amazonaws.com/$n/$n.tif" -OutFile "$dir\$n.tif" } catch { "no tile $t (sea)" }
    }

(one name per whole degree of latitude and longitude the area covers). Then add the area to
`scripts/areas.mjs` and run `scripts/make-coast.mjs` and `scripts/make-terrain.mjs` as their first
lines describe. The tiles themselves are not part of the simulator and need not be kept.

The approximate depths come from the ETOPO 2022 15 arc-second relief model (NOAA): cells of about
450 m, below mean sea level, no tide, not reliable near the coast. `scripts/make-depths.mjs` makes
them again from the files its first lines name. The buoys, beacons, lights, rocks and wrecks are
those mapped in OpenStreetMap (none are mapped in the Gulf of Kutch); `scripts/make-seamarks.mjs`
makes them again from an export of overpass-turbo, with the query in its first lines. In the four
area scenarios (`"seaMarks": true` in a scenario file) the buoys, beacons and lights standing in the
water give echoes, numbered from 20001, and a racon on a light ashore answers; the marked exercises
23 to 26 leave them out, so that their marking is unchanged. "Area map over the picture" (under
PI / MAP) draws the contours and the marks. The depths are never used to ground the ship.

## 11a. Two screens at a display

A display with two screens shows the radar on one and the ship control window (steering, engine
telegraph, anchor, own ship's data and the exercise with its briefing, answers and result) on the
other: press SHIP CONTROL in the header and drag the window across, or allow the browser to place it
(Chrome and Edge ask once on a computer with two screens). The two windows are one simulator: the
record, the score and the replay are the same as with one window. Allow pop-up windows for the page
once on each PC. This has been checked in a test browser, not yet on the academy's PCs and screens.

## 11b. The ship control unit (wheel, telegraph, course knob, whistle)

A ship control unit that acts as a USB game controller is set up on each display under SETTINGS,
"Ship control unit" (`docs/USER-MANUAL.md` section 7c): LEARN at each control, then check every
control in the "Now" column. Do this once on each display, through the display's own shortcut, as
the setting is kept in that browser for that address (set it up again if the server's address
changes). Points for the instructor:

- The **emergency stop** key stops the exercise on that display, as PAUSE does, and the record notes
  "Exercise stopped with the emergency stop key." (marked as the instructor's). Press Run to go on.
- The **whistle** sounds while it is held. Three seconds after the last blast the blasts are read as a
  signal of rule 34 or 35 and written in the record; a recognised signal counts in an exercise that
  marks one (exercise 32: five short blasts). Blast lengths: short up to 2 s, prolonged 4 to 6 s, at
  least 0.15 s to count, and 3 s of silence ends the signal (`BLAST_TIMING` in `src/core/signals.ts`).
  **These are placeholders for the institute to confirm**; rule 32 gives "about one second" for a
  short blast and four to six seconds for a prolonged one.
- The **wheel** works in hand steering only and takes over from the screen keys when turned. On a
  change to hand steering the rudder order goes at once to the wheel's angle, as on a ship with a
  follow-up wheel: a trainee who leaves the wheel hard over and changes to hand gets that rudder.
- A **telegraph lever** takes over from the screen keys when it is moved to another position. A lever
  read on one axis gives the nearer position (it changes a little past half-way, so that it does not
  flicker); a lever with one button per position keeps the last position while it is between two.
- The **course knob** is read about every 10 ms. A knob whose click is a shorter pulse than that can
  lose clicks when turned fast: check it at commissioning (`docs/certification/19-WINDOWS-TEST-SHEET.md`,
  Part H).
- If the radar's knob box and the ship controls are one box, tick "The radar control panel's knobs
  and buttons are on the same box"; then the inputs learnt for the ship are kept off the radar.

Only simulated boxes have been tried (`npm run test:boxes`), not a real unit.

## 12. Locking a classroom PC to the simulator (kiosk mode)

A trainee should not be able to leave the simulator for other programs during an assessment. The
simulator runs in a browser, so this is done with the browser's kiosk mode. On Windows, make a
shortcut with one of these targets (put in the real path of the file, or the address printed by
`npm run serve`):

    "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk "file:///C:/radar/radar-simulator.html"
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --kiosk "file:///C:/radar/radar-simulator.html" --edge-kiosk-type=fullscreen

`install\windows\install-display.ps1` in the release makes this shortcut for you (`docs/INSTALL.md`).
The browser then fills the screen with no address bar, tabs or window buttons. Alt+F4 still closes
it and Alt+Tab still switches programs: to block those as well, use a Windows "assigned access"
(kiosk) account for the trainee, which the PC's administrator sets up. This procedure has not been
tried on the academy's PCs; try it before relying on it. How the ship control window behaves in kiosk
mode (which screen it opens on) has not been tried either.

## 13. Limits the instructor should know

- No approval: the simulator has not been approved by DG Shipping or certified by DNV or anyone
  else, and no radar instructor has reviewed it.
- Many figures are estimates, not measured data: the handling of three of the six ship types, target
  ship figures, the ship's response to the sea, automatic clutter settings, echo shapes, the
  strength of false echoes, scoring tolerances. Radar beamwidths and pulse lengths are those of one
  maker's published specification.
- Radar and ARPA only: no chart display, no outside view, no live voice radio (recorded voice messages only; a radar/ARPA has neither an
  outside view nor ECDIS; ECDIS is a separate course). The echo sounder's depth and the area map's
  contours are approximate (about 450 m cells; the height of tide is added only when the tide is on, from
  invented heights), and the buoys and lights
  are as volunteers mapped them in OpenStreetMap: a guide, not a chart. The ship never grounds.
- Other ships that keep the collision regulations act on the true situation, as if their look-out
  were perfect, and only towards own ship, not towards each other.
- Own ship's ahead, sideways and turning motion come from the manoeuvring model. Roll, pitch, heave
  and the yaw a sea gives are added as simple wave motions whose size is an estimate. Since 21 Nov 2026
  waves also slow ships and a beam sea pushes them sideways (section 3), with placeholder coefficients. Three ship types are fitted to published turning figures (SHIP menu, ? help);
  the others are estimates.
- Linked displays and the instructor station have been proved through the server with separate
  browsers on one computer, not yet on separate PCs. A copy hosted on a web site has no classroom
  server (section 7).
- A trainee's display cannot be taken back in time in an ROC exercise (it can be reset). A track
  for a target on a trainee's display is typed as bearings and ranges, not clicked on a picture.
- Visibility does not change anything seen: there is no view from the windows. A vessel is "in
  sight" when her range is not more than the visibility, a placeholder. The look-out reports
  vessels only, not buoys, land or lights, and says nothing of a vessel's aspect.
- A trainee's PIN keeps one trainee from logging in as another in a classroom. It is not real
  security: only a digest of each PIN is kept, but a short PIN can be found from its digest, the
  digests go to every display, and nothing on the classroom network is encrypted.
- The server's store needs the classroom server: a copy hosted on a web site (for example on
  Vercel) has none, so there the records stay in the browser and the backup file is the only way
  to keep them. The store has been tried with separate browsers on one computer, not on separate
  PCs.
- The attention flags are a help, not a judgement: their limits are placeholders, they can be wrong
  about what matters in a given exercise, and they do not see what the trainees say to each other.
  The live picture is a copy every two seconds, 480 pixels square: enough to follow, not to measure.
- The simulator records who was named at the controls, not whose hand was on the mouse. A trainee's
  "own answers" are those given while his or her name was at the controls: a partner may have
  worked the answer out. The observations about each trainee are the instructor's own.
- The check of a decision against the record is a help to weigh the same evidence every time, not a
  rule of competence. Its four tests are a proposal. The measured facts beside the checklist come
  only in the 33 marked exercises, not in the ROC exercises or free practice.
- The debrief questions are written by fixed rules from what was recorded. They do not know what
  the trainees said or meant: the instructor chooses among them.
- The trainee file and the comparisons hold what is in this station's browser: at most the newest
  60 exercises in full and 300 older ones in short. Export the records to keep more.
- There is no chart: the route, the traffic separation scheme and the charted coastline are lines
  on the radar. A separation scheme can only be straight (an axis, the width of the zone and of the
  lanes), set in a scenario file ("tss"); the scenario editor does not draw one.
- Random traffic is placed round own ship without regard to land: on a coast, look at it before
  using it.
- A hardware control panel is supported by keys and by knob-box inputs (SETTINGS, Control panel),
  and a ship control unit (wheel, telegraph, course knob, selector, whistle, pump 2, emergency stop)
  by learning its inputs (SETTINGS, Ship control unit), but no real panel or unit has been plugged in:
  only simulated inputs have been tried. The whistle's blast lengths are placeholders (section 11b).
- Symbols follow IMO SN.1/Circ.243/Rev.2 and IEC 62288 Annex A; alerts follow IMO MSC.302(87) and
  IEC 62288 Table 2. The alert history (ARPA menu, Alarms, "Alert history") holds the last 200 alert events of
  the exercise and starts again with each exercise; it is not a 24-hour history.
- The ARPA tracks 40 targets and the display holds 40 activated AIS targets and 240 AIS targets in
  all: the figures of IMO MSC.192(79) Table 1 for ships of 10,000 gt and more (until 16 Nov 2026 it
  was 20, 20 and 120, the smallest class). Since 18 Nov 2026 it can acquire the multiple, side-lobe
  and indirect echoes of a strong ship close by, and interference from another radar gives it false
  plots (120 a scan, a placeholder) unless interference rejection is on. Mirror images in a quay or
  bridge and the echo of a power line still cannot be acquired.
- Automatic acquisition leaves out an echo 800 m or more across or deep, as land. The 800 m is a
  placeholder, the figure of one set described in Pub. 1310: sets differ.
- The four radar signal faults all have the same effect (no picture, tracks lost, AIS kept; without
  the heading marker, no heading line either). On a real set the loss of the heading marker or of
  the azimuth signal may look different.
- The simulator was compared with the radar standards IEC 62388:2013 and IEC 62288:2014: see
  `IEC-CHECK.md` for what was changed and what is still not met (now only 62388 18.1.2, a target
  simulator inside a real radar, which this product as a whole is). The standard's tracking
  scenarios 1 to 5, for ordinary ships and for high-speed craft, are run as tests and met.
- The simulator was compared with the textbook "Radar and ARPA Manual" (Bole and Dineley, 1990):
  see `BOOK-CHECK-RADAR-ARPA-MANUAL.md`. Its largest gap, a marked exercise on switching on and
  setting up the radar, is now radar exercise 22 (its limits are placeholders, which you can change
  under Scoring settings).
- A target on a programmed track allows for current and leeway and stays on the line; a plain
  target (no catalogue type) is given its course and speed over the ground, so the current is
  already in them. Its bow, and the heading its AIS sends, point along its course through the
  water. A vessel meant to be stopped in the water and drifting with the current must be given a
  catalogue type.
- The third edition of the Radar and ARPA Manual (2014) has been checked rule by rule, chapters 1 to
  9, with the book's figures and worked examples as tests: see the section on the third edition in
  `BOOK-CHECK-RADAR-ARPA-MANUAL.md`, which lists what was changed, what was left and the placeholders
  for you to judge.
