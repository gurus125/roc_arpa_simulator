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
  "timeLimits": { "<exercise id>": 45 }
}
```

**The figures above are the simulator's placeholders, shown only to give the format.** No pass mark
or tolerance is recommended here: they must come from the institute's own approved marking scheme.
`passPercent: null` reports scores without pass or fail.

The profile gives the starting values. The instructor station can still change them; "reset" goes back
to the profile's values, not to the placeholders.

## What it changes

- The page header shows `shortName` (or `name`).
- Every document printed from the instructor station (report, debrief pack, trainee file, exercise
  sheets, marking sheets, examination results) has the letterhead at the top and, at the foot, the
  `reportFooter` and the simulator version that made it.
- A new station, and "reset" of the scoring settings, use the profile's marking scheme.

The version (from `package.json`, the build date and the git commit) is shown at the foot of the screen
and stored in every exercise record, so that a result can always be traced to the program that marked it.

An example with no marking scheme: `docs/institute.example.json`.
