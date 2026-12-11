# Institute profile

One build of the simulator serves every institute. What differs between institutes is set once, at
installation, in a JSON file: the institute profile. Training and study use only; not for navigation.

## Where the file goes

- **Classroom server** (`npm run serve`): put it in the server's data folder as `data/institute.json`
  (or `$RADAR_SIM_DATA/institute.json`). The server puts it into the page it serves; no rebuild. A file
  that is not valid JSON is ignored, and the server says so when the page is asked for.
- **Single file, no server** (`dist/radar-simulator.html`): build the page with it:
  `INSTITUTE=path/to/institute.json npm run build`.

The page checks every field. A profile with any error is refused as a whole, so that a mistyped pass
mark is never quietly replaced by the placeholder: the header then shows "INSTITUTE PROFILE NOT USED",
and holding the mouse over it lists the errors.

## Fields

| Field | Required | What it is |
|---|---|---|
| `name` | yes | The institute's full name, printed at the head of every report |
| `shortName` | no | At most 24 characters, shown in the page header |
| `address` | no | A list of lines (address, telephone, e-mail), printed under the name |
| `logo` | no | A small image as a `data:image/png;base64,...` (or jpeg, svg+xml) URL, at most 200 KB |
| `reportFooter` | no | A line at the foot of every printed document, for example the course approval reference the institute holds |
| `scoring` | no | The institute's own marking scheme (below) |
| `$comment` | no | Free text, ignored |

### `scoring`

Any part left out keeps the placeholder. The names are those of the station's "Scoring settings":

```json
"scoring": {
  "passPercent": null,
  "tol":    { "cpaNm": 0.5, "tcpaMin": 2, "courseDeg": 7, "speedKn": 1.5, "rangeNm": 0.5,
              "errorDeg": 1, "errorKn": 0.7, "setDeg": 15, "bearingDeg": 3 },
  "points": { "question": 10, "action": 10, "safety": 20 },
  "substantialTurnDeg": 30,
  "substantialSpeedCut": 0.5,
  "setup":  { "speckleMin": 0.02, "speckleMax": 0.25, "tuningTol": 6, "minBrilliance": 40, "clutterZero": 5 },
  "roc":    { "plotCourseDeg": 3, "plotSpeedKn": 0.5, "plotCpaNm": 0.2, "plotTcpaMin": 1.5, "aspectToleranceDeg": 5,
              "fixErrorNm": 0.15, "minAngleOfCut": 30, "setToleranceDeg": 10, "driftToleranceKn": 0.3,
              "pilotageXteLimitNm": 0.4, "minAlterationDeg": 30, "minActionRangeNm": 4, "minActionTcpaMin": 12 },
  "timeLimits": { "<exercise id>": 45 }
}
```

**The figures above are the simulator's placeholders, shown only to give the format.** No pass mark
or tolerance is recommended here: they must come from the institute's own approved marking scheme.
`passPercent: null` reports scores without pass or fail.

`roc` holds the tolerances and limits of the six ROC exercises (the station's fields that begin
"ROC"), every one a number, 0 or more:

| Key | ROC exercise | What it is |
|---|---|---|
| `plotCourseDeg`, `plotSpeedKn`, `plotCpaNm`, `plotTcpaMin` | Plotting | Largest error of the relative and true course (°) and speed (kn), the CPA (NM) and the TCPA (min) |
| `aspectToleranceDeg` | Plotting | Largest error of the aspect, ° |
| `fixErrorNm` | Position fixing; set and drift | Largest distance of a fix from the true position, NM |
| `minAngleOfCut` | Position fixing | Least angle at which the position lines cross, ° |
| `setToleranceDeg`, `driftToleranceKn` | Set and drift | Largest error of the set (°) and of the drift (kn) |
| `pilotageXteLimitNm` | Blind pilotage | Largest distance off the planned track, NM |
| `minAlterationDeg` | Heavy traffic | Least first alteration of course that is large enough, ° (any change of speed also counts) |
| `minActionRangeNm`, `minActionTcpaMin` | Heavy traffic | The first action is late only when the ship that matters most is closer than this range (NM) and nearer her closest approach than this time (min) |

A station that saved its scoring settings before these keys existed takes them from the profile, or
from the placeholders when the profile has none.

The profile gives the starting values. The instructor station can still change them; "reset" goes back
to the profile's values, not to the placeholders.

## What it changes

- The page header shows `shortName` (or `name`).
- Every document printed from the instructor station (report, debrief pack, trainee file, exercise
  sheets, marking sheets, examination results) has the letterhead at the top and, at the foot, the
  `reportFooter` and the simulator version that made it.
- A new station, and "reset" of the scoring settings, use the profile's marking scheme, the six ROC
  exercises included.

The version (from `package.json`, the build date and the git commit) is shown at the foot of the screen
and stored in every exercise record, so that a result can always be traced to the program that marked it.

An example with no marking scheme: `docs/institute.example.json`.
