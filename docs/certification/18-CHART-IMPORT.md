# 18. Importing an exercise area from chart data

**ROC / ARPA radar simulator**
Version 0.7.0 (drafted on 0.6.0), 30 Nov 2026
**DRAFT FOR REVIEW**
Training simulator, not type approved, not for navigation.

---

## 1. Purpose

DNV-ST-0033 (clauses 2.1.8, 3.1.20 and 3.1.21) asks that the exercise areas have correct land, depths, buoys and
tidal streams according to the charts used, with tides. (Check the wording against the standard itself; this
document does not quote it.)

The simulator's four built-in real areas (Mumbai, Goa, Kochi, Gulf of Kutch) are made from open data:
OpenStreetMap coastlines and sea marks, Copernicus land heights and ETOPO 2022 depths. Their tidal streams and
heights are **invented**. They are not "according to the charts used".

The chart importer, `scripts/import-chart-area.mjs`, makes an exercise area from the institute's own official
chart data: S-57 ENC cells converted with GDAL, and the tidal stream and tide height tables that go with the
chart. The area then works like the four built-in areas. Scenarios can use it, the echo sounder reads its depths,
its buoys and beacons give echoes, the area map shows them, and the tide setting uses its tidal diamonds and
heights.

The repository holds **no** chart data. The only area made with the importer is an invented test fixture
(`tests/fixtures/chart-area/`), which is not from any chart and is not offered as a scenario.

## 2. The licence

ENC data from a hydrographic office (UKHO, NHO India, NOAA and others) is **licensed**. It reaches users through
a distributor under an end-user licence, and that licence usually limits how the data may be used and copied.

- The institute must hold a licence that allows the data to be used **in a simulator**, and allows it to be
  copied into the simulator's files. A licence for navigation on board, or for ECDIS training on a type-approved
  ECDIS, does not necessarily cover this. Ask the distributor or the hydrographic office, and keep their answer in
  writing.
- The importer **refuses to run** without `--source`, `--edition` and `--licence`. Blank values count as missing.
  It writes all three into the generated module's header and into the area itself. Every scenario in the area
  shows them in its description, so the record goes wherever the area goes.
- The generated module holds an extract of the licensed data. Do not commit it to a public repository, and do not
  pass it on beyond what the licence allows. Keep the GDAL output and the original cells out of the repository too.
- Tide tables and tidal stream atlases are also usually under copyright or licence. Each tide file has a required
  `source` field, which is shown with the tidal stream table in the simulator.

## 3. What data is needed

1. **ENC cells** (S-57, files `*.000` with their updates `*.001`, `*.002` and so on) that cover the exercise area.
   Use cells of one usage band (for example all Approach cells, or all Harbour cells). Overlapping cells of
   different bands would bring in the same objects twice.
2. **A tidal stream table**: the tidal diamonds of the chart, each with its position and, for every hour from 6
   hours before to 6 hours after high water at the reference port, the direction and rate at springs and neaps.
   Format in section 5.1.
3. **Tide heights** at the reference port: MHWS, MHWN, MLWN and MLWS above chart datum. Format in section 5.2.
4. GDAL (3.x, with its S-57 driver, which is included in the standard builds) and Node.js with this repository's
   `npm ci`.

The object classes read are listed below. Every other class is counted and reported as not used (section 8).

| S-57 class | What it becomes |
|---|---|
| LNDARE (area) | Land: a closed, land-only outline (it counts for "is this land?" but gives no echo) |
| COALNE (line) | The coastline that paints on the radar |
| DEPARE, DRGARE (area; DRVAL1, DRVAL2) | The depth grid: the depth range of each node |
| DEPCNT (line; VALDCO) | Depth samples along the contour, used for the depth grid |
| SOUNDG (points; depth in Z or DEPTH) | Depth samples for the depth grid, and kept as soundings |
| BOYLAT, BOYCAR, BOYSPP, BOYSAW, BOYISD | Buoys (category from CATLAM / CATCAM / the class; colours from COLOUR) |
| BCNLAT, BCNCAR, BCNSPP, BCNSAW, BCNISD | Beacons (as for buoys) |
| LITVES, LITFLT | Light vessels and light floats |
| LIGHTS (COLOUR, LITCHR, SIGGRP, SIGPER, HEIGHT, VALNMR) | The light of the buoy or beacon at the same place, or a light on its own |
| RTPBCN (SIGGRP) | The racon of the mark at the same place |
| RADRFL | A radar reflector on the mark at the same place |
| OBSTRN, WRECKS, UWTROC (VALSOU, CATWRK, WATLEV) | Dangers, drawn on the area map (no echo) |

## 4. Converting the cells with GDAL

Write one GeoJSON file per object class. Name each file after the layer, which GDAL names by the S-57 class
acronym: `LNDARE.geojson`, `SOUNDG.geojson` and so on. For several cells, add the cell name:
`LNDARE.GB4X0001.geojson`, `LNDARE.GB4X0002.geojson`. The importer joins all files of the same class.

```sh
mkdir chart
CELL=GB4X0001.000      # the base cell; its updates (.001, .002 ...) are in the same folder
for L in LNDARE COALNE DEPARE DRGARE DEPCNT SOUNDG \
         BOYLAT BOYCAR BOYSPP BOYSAW BOYISD BCNLAT BCNCAR BCNSPP BCNSAW BCNISD \
         LITVES LITFLT LIGHTS RTPBCN RADRFL OBSTRN WRECKS UWTROC; do
  ogr2ogr -f GeoJSON -t_srs EPSG:4326 \
    -oo UPDATES=APPLY -oo SPLIT_MULTIPOINT=ON -oo ADD_SOUNDG_DEPTH=ON \
    "chart/$L.${CELL%.000}.geojson" "$CELL" "$L" || echo "no $L in $CELL"
done
```

- `UPDATES=APPLY` applies the cell's update files. Without it, the data is the base edition only.
- Soundings work both ways. With `SPLIT_MULTIPOINT=ON` and `ADD_SOUNDG_DEPTH=ON`, each sounding is one point and
  its depth is in Z and in a `DEPTH` attribute. Without them, GDAL's default is one MultiPoint per SOUNDG object
  with the depth in Z.
- List attributes (COLOUR, CATLAM and others) can be JSON lists (`["2","6"]`, GDAL's default for GeoJSON), text
  (`"2,6"`) or GDAL's `LIST_AS_STRING` form (`"(2:2,6)"`). All three are read.
- On older GDAL versions without open options, set the same options in the environment instead:
  `OGR_S57_OPTIONS="UPDATES=APPLY,SPLIT_MULTIPOINT=ON,ADD_SOUNDG_DEPTH=ON"`.
- A class that is not in the cell makes `ogr2ogr` report an error for that layer. That is harmless.
- To see the layers a cell has: `ogrinfo -ro GB4X0001.000`.

## 5. The tide files

These formats are this simulator's own. They follow the model in `src/core/tide.ts`: tidal diamonds with 13
hourly rows (HW-6 to HW+6), rates at springs and neaps, and heights by the rule of twelfths from MHWS, MHWN, MLWN
and MLWS. Copy the figures from the chart's tidal stream table and the tide tables. Do not compute or estimate them.

### 5.1 Tidal streams (`--streams streams.json`)

```json
{
  "format": "roc-arpa-tidal-streams/1",
  "port": "Reference port name (the HW the hours are from)",
  "source": "Where the figures come from, e.g. chart number, edition, and its licence",
  "diamonds": [
    {
      "id": "A",
      "lat": 50.1234,
      "lon": -1.2345,
      "hours": [
        { "hour": -6, "set": 45, "spring": 0.2, "neap": 0.1 },
        { "hour": -5, "set": 45, "spring": 0.6, "neap": 0.3 },
        "... one entry per hour ...",
        { "hour": 6, "set": 225, "spring": 0.2, "neap": 0.1 }
      ]
    }
  ]
}
```

- `lat` and `lon`: decimal degrees, north and east positive (WGS 84, as the ENC).
- `hours`: exactly 13 entries, `hour` -6, -5, ... 0 (HW) ... +6, in that order.
- `set`: the direction the stream runs **towards**, degrees true (0 to 360), as on the chart.
- `spring` and `neap`: the rates in knots, 0 or more.
- The simulator finds the rate between springs and neaps in proportion, and between hours by straight lines.
  Between diamonds it weights each by the inverse square of the distance (`src/core/tide.ts`).

### 5.2 Tide heights (`--heights heights.json`)

```json
{
  "format": "roc-arpa-tide-heights/1",
  "port": "Reference port name",
  "source": "Where the figures come from, e.g. the tide tables, year, and their licence",
  "mhws": 4.0,
  "mhwn": 3.0,
  "mlwn": 1.2,
  "mlws": 0.4
}
```

The heights are metres above chart datum at the reference port, in the order MHWS >= MHWN > MLWN >= MLWS. The
simulator works the height of tide from them by the rule of twelfths, with a tidal cycle of 12.42 hours
(`src/core/tide.ts`). It does not use predictions for particular days. If the two files name different ports, the
importer warns.

Both files are optional. Without them the area has no tide of its own, and the importer warns.

## 6. Running the importer

```sh
node scripts/import-chart-area.mjs chart \
  --id solent-west --title "Western Solent approaches" \
  --source "UKHO ENC GB4X0001 via <distributor>" \
  --edition "Edition 12, update 5, 14 Nov 2026" \
  --licence "<licence name and number>: simulator use permitted (letter of <date>)" \
  --streams streams.json --heights heights.json \
  --origin 50.65,-1.55 --box 50.55,50.75,-1.75,-1.35
```

| Option | Meaning |
|---|---|
| `<folder>` | The folder of GeoJSON layers (section 4) |
| `--id` | The area's id: lower case letters, figures and hyphens, starting with a letter. It must not be one of the built-in areas |
| `--title` | The name shown in the scenario list |
| `--source`, `--edition`, `--licence` | **Required.** Recorded in the area and shown with every scenario |
| `--streams`, `--heights` | The tide files (section 5) |
| `--origin LAT,LON` | The scenario frame's 0,0. Default: the middle of the box. Choose a point in open water, where own ship starts |
| `--box S,N,W,E` | The area the depth grid covers, degrees. Default: every position in the layers |
| `--cell-nm` | Depth grid spacing, NM. Default 0.1 (about 185 m). This sets the resolution; it is not an accuracy |
| `--reach-nm` | How far a sounding or contour point reaches when the grid is filled, NM. Default twice the spacing |
| `--out-dir` | Where to write. Default `src/engine/chart-areas` |

The importer writes `src/engine/chart-areas/<id>.ts`. It rewrites `src/engine/chart-areas/index.ts` so that it
lists every module in that folder. On the next build, the scenario list ends with
"<title> (imported chart data)": own ship at the origin, stopped, with no other ships. A scenario file can use the
area with `"terrain": "<id>"` and `"seaMarks": true`, like the built-in areas.

To remove an area, delete its module and run the importer again for any remaining area, or edit `index.ts` back
to the empty list.

### How the data is used

- **Positions** use the simulator's own plane sailing (`positionOfLatLon` in `src/core/nav.ts`): NM east and north
  of the origin, by the mid-latitude. As with the built-in areas, keep an area within about 30 NM of its origin.
- **Land**: each LNDARE polygon's outer ring is land. COALNE lines are the shoreline that paints and hides what is
  behind it. Without COALNE, the LNDARE outlines paint instead (with a warning), including their edges at cell
  boundaries.
- **Depths**: a grid over the box. For each node:
  - on land (inside an LNDARE polygon): 0;
  - inside a DEPARE or DRGARE polygon (holes respected): the inverse-distance-squared mean of the soundings, and of
    the points along the depth contours (every half grid cell), within `--reach-nm`. The value is held within the
    area's DRVAL1 to DRVAL2. With no sample in reach, the node takes DRVAL1, the least depth of the area;
  - anywhere else (outside the data, or unsurveyed): 0, with a warning that gives the count.

  Each node is then **cut down** to whole metres, so it is never rounded deeper. Drying heights read 0. The echo
  sounder reads the grid, and the depth of water is the grid depth plus the height of tide. The area map draws the
  grid's contours. Depths are below chart datum, as charted.
- **Buoys and beacons**: the category comes from CATLAM (1 port, 2 starboard, 3 preferred channel to starboard,
  4 preferred channel to port), CATCAM (1 north, 2 east, 3 south, 4 west) or the class (special purpose, safe
  water, isolated danger). A missing or unknown value gives the category "other", and the name says so (for
  example "Lateral buoy (CATLAM not given)"). Colours come only from COLOUR (1 W, 2 B, 3 R, 4 G, 5 Bu, 6 Y, 7 Gy,
  8 Br, 9 Am, 10 Vi, 11 Or, 12 Mg, 13 Pk; an unknown code is kept as "?code"). They are never inferred from the
  category. The name is OBJNAM, or what the mark is.
- **Lights**: all LIGHTS objects at one place (within 0.01 NM) are one light (its sectors). The light is written as
  on a chart, for example "Fl(2) R 6s 12m 5M". The character comes from LITCHR, and an unknown code is written
  "LITCHR n?". The group comes from SIGGRP, the colours from every sector (each once), the period from SIGPER, the
  height from HEIGHT and the range from VALNMR. A light at the same place as a buoy or beacon is that mark's light.
  Any other light stands on its own, as a major light when VALNMR is at least 15 NM (`MAJOR_LIGHT_RANGE_NM`, a
  **PLACEHOLDER** shared with the built-in areas), else as a minor light. A light on land gives no echo of its own.
- **Echoes**: buoys, beacons, light vessels and lights standing in the water give radar echoes. They use the same
  detection ranges as the built-in areas' sea marks (`seaMarkEchoes` in `src/engine/seamarks.ts`; some of those
  are PLACEHOLDERS, as marked there).

## 7. Checking the result

1. Read the importer's summary: the counts of objects used and not used, and the warnings. Every class you
   expected should be under "Used". A large count under "Not used" for a class you need means it is not read
   (section 8).
2. Open the generated module and check its header: source, edition and licence as intended.
3. Run `npm run typecheck` and `npm test`. Both must pass.
4. Build and open the scenario "<title> (imported chart data)". Switch on the area map and the coastline outline.
   Then, with the paper or official chart beside you:
   - put the cursor on three or more buoys and lights, and compare the latitude and longitude read out with the
     chart, and the light characters with the chart;
   - put own ship (or the cursor's depth read-out) at several charted soundings, and check the depth against the
     chart. It should equal the sounding cut to whole metres, or be shallower;
   - check that the coastline and the land echoes are where the chart has them;
   - switch the tide on, open WEATHER > "Tidal stream table", and compare it with the chart's table. Set the hour
     and springs/neaps, and check the stream arrow at a diamond and the height of tide.
5. Record the check (who, when, which chart and edition) with the course records. The simulator does not keep it.

## 8. Limitations

- **S-57 objects ignored.** Every class not in the table of section 3 is ignored and counted. Among them:
  coverage and quality (M_COVR, M_QUAL / CATZOC: zones of confidence are not shown); land heights and landmarks
  (LNDELV, LNDRGN, LNDMRK, BUISGL, SLOGRD), so conspicuous radar targets ashore are not modelled; shoreline
  constructions (SLCONS: breakwaters, piers), bridges (BRIDGE), pontoons, moorings (MORFAC, BOYINB, so a mooring
  buoy is not read); traffic separation schemes and routeing (TSSLPT, TSELNE, TSSBND and others: draw a TSS in the
  scenario instead); restricted areas (RESARE), cables and pipelines; daymarks, topmarks and fog signals (DAYMAR,
  TOPMAR, FOGSIG); unsurveyed areas (UNSARE, which read 0 m); seabed (SBDARE); and all text and meta objects.
- **Geometry ignored**: LNDARE points and lines (small islets charted as points); holes in LNDARE (lakes count as
  land); the position of an area-type danger is the mean of its outline's points.
- **Land has no heights.** S-57 gives none that the importer reads. The coastline paints at the simulator's
  default shoreline height of 60 m (`Coast.heightM`, a **PLACEHOLDER**), so first detection ranges of the land are
  not those of the real coast.
- **Depths** are a grid of whole metres, never deeper than charted. Features smaller than the grid spacing can be
  missed between nodes. The interpolation between soundings is a smooth guess held within each depth area's
  range, not a survey. The grid is for the echo sounder and the area map. It does not ground the ship.
- **Sea marks**: the area-map symbols are drawn by category (IALA Region A colours, as for the built-in areas). The
  imported colours are kept with each mark but not yet drawn. Light sectors' bearings are not used, only their
  colours. A racon (RTPBCN) or radar reflector (RADRFL) is used only when it is at the same place as a mark. Racon
  codes other than a single letter or figure read "?".
- **Tides**: one reference port per area; rule-of-twelfths heights from the four mean levels, not daily
  predictions; streams at the diamonds only, weighted between them; no secondary-port corrections.
- **Frame**: plane sailing from one origin, as in the rest of the simulator. Boxes that cross 180 degrees are not
  supported. Coordinates are written to 0.0001 NM (about 0.2 m).
- **Formats**: S-57 through GDAL only. S-101 is not read, and neither are raster charts.
- No pass marks or accuracy limits are set for the comparison with the chart in section 7. They are for the
  institute and its approving body to set.

## 9. Files

| File | What it is |
|---|---|
| `scripts/import-chart-area.mjs` | The command: reads the files, refuses to run without source, edition and licence, writes the area module and the list |
| `src/engine/chart-import.ts` | The reading of the S-57 layers and tide files (tested) |
| `src/engine/chart-area.ts` | The area type, the list of imported areas, and a scenario for each |
| `src/engine/chart-areas/index.ts` | The generated list of imported areas (empty in the repository) |
| `tests/fixtures/chart-area/` | The **invented** test fixture: layers, tide files, and the module the importer makes from them |
| `tests/b51-chart-import.test.ts`, `tests/b51-chart-import-script.test.mjs` | Tests against hand-worked values |
