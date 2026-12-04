# Exercise areas not taken from official charts: the case to DNV

| | |
|---|---|
| Product | ROC / ARPA radar simulator |
| Version | 0.7.0 (drafted on 0.6.0; features added since are noted in the text) |
| Date | 30 Nov 2026 |
| Status | DRAFT FOR REVIEW |
| Concerns | DNV-ST-0033 (April 2025), Table 3-4 item 2.1.8; Table 3-5 items 3.1.20 and 3.1.21 |

**Training simulator, not type approved, not for navigation.** Nothing in the simulator is a chart.

## 1. What the requirements ask, in short

- 2.1.8 (Class C and D): exercise areas with correct land, depth, buoys and tidal streams, as
  appropriate to the charts and publications used for the training objectives.
- 3.1.20: a current pattern that changes in time according to the charts used, with tides.
- 3.1.21: depth according to the charts used, with the water level of the tide.

This simulator's exercise areas are not taken from official charts. This document says what they
contain, what is invented, why we believe this suffices for radar and ARPA training, the safeguards,
and the alternative if DNV does not agree. It goes with question (c) of our letter to DNV
(`13-LETTER-DNV.md`).

## 2. What the four real areas contain

Four areas off the Indian coast are built in (`scripts/areas.mjs`): the approaches to Mumbai,
Mormugao (Goa) and Kochi, and the Gulf of Kutch (Kandla and Mundra). Each has:

| Data | Source | Resolution and limits | File |
|---|---|---|---|
| Coastline | OpenStreetMap, through the "earth-coastlines-250m" data set; ODbL 1.0 | About 250 m accuracy | `src/engine/real-coasts.ts` |
| Land heights | Copernicus DEM GLO-90 (DLR and Airbus, under COPERNICUS, EU and ESA) | 90 m source; held every 0.1 NM, with a land mask every 0.05 NM. A surface model: buildings and trees are in the heights | `src/engine/real-terrain.ts` |
| Depths | ETOPO 2022 15 arc-second relief model, NOAA NCEI | Cells of about 450 m, held every 0.25 NM; below mean sea level, not chart datum; not reliable near the coast | `src/engine/real-depths.ts` |
| Buoys, beacons, lights, rocks, wrecks | Sea marks mapped in OpenStreetMap; ODbL 1.0 | As volunteers mapped them: some missing, some may have changed. Mumbai 85, Goa 22, Kochi 18, Gulf of Kutch none | `src/engine/real-seamarks.ts` |

Each file names its source and licence at its head, and each is made again by a script in
`scripts/` (`make-coast.mjs`, `make-terrain.mjs`, `make-depths.mjs`, `make-seamarks.mjs`).

How the radar uses them: the radar sees the land ray by ray, with the Earth's curve and refraction.
High ground shows first and low coast later; land casts radar shadow; ships behind land are hidden
from the radar and the ARPA. Land returns are calibrated to IEC 62388 Tables 2 and D.7, with one
placeholder figure, `LAND_REFLECTIVITY` in `src/engine/terrain.ts`, which a radar instructor should
check against a real set (`README.md`; `docs/INSTRUCTOR-MANUAL.md`, section 11). In the area
scenarios the sea marks standing in the water give echoes and a racon answers. The echo sounder
reads the approximate depths and the area map draws their contours (`src/engine/depth.ts`).

## 3. What is invented

- **Tidal streams and tide heights** of the four areas (`src/engine/area-tides.ts`). They are
  believable in kind, for example the flood running into each port and the large ranges of the
  Gulf of Kutch, but are not taken from any chart or tide table. The file says the real figures may
  not be copied. The streams are given as tidal diamonds by the hour from high water, between
  springs and neaps; the height of tide is by the rule of twelfths.
- **Ships, wind and current** in every area scenario.
- **The buoy in exercise 24** (Goa), laid for the exercise.
- **All other exercise areas**, which have invented coasts and no depths.

The ship never grounds: depths are a guide only (`docs/INSTRUCTOR-MANUAL.md`, section 13).

## 4. Why we believe this suffices for radar and ARPA training

The competence is the use of radar and ARPA (STCW Table A-II/1, competence 3). The exercises in the
real areas train: a radar fix with the GNSS failed (23, Mumbai), a parallel index approach and
anchoring (24, Goa), collision avoidance in restricted visibility off a low coast (25, Kochi),
tidal stream and ground stabilisation with a meeting ship (26, Gulf of Kutch), and the course to
steer from tidal diamonds (33, off Mumbai) (`docs/INSTRUCTOR-MANUAL.md`, sections 9a and 9b).

- **Collision avoidance** depends on the traffic, the radar picture and the rules. Charted depths
  matter only where they limit the room to manoeuvre.
- **Radar navigation** depends on how the coast looks on the radar: its shape, its height, the
  shadow behind it and which points are conspicuous. The real coastline and real land heights give
  that. A trainee learns to identify a real coast on the radar, as at sea.
- **The trainee's reference matches the simulator.** The outline sheet the trainee plots on, the
  area map, the tidal stream table and the echo sounder all come from the same data the radar uses
  (`src/ui/outline-sheet.ts`, `src/ui/tide-ui.ts`). So the "charts and publications used" in these
  exercises agree with the simulated world, which we take to be the purpose of 2.1.8, 3.1.20 and
  3.1.21.
- **Marking is against the simulator's own data.** Reference positions in the marked exercises, for
  example Malabar Point in exercise 23 and Mormugao Point in exercise 24, come from the coastline
  data. The marked exercises 23 to 26 leave the mapped sea marks out, so their marking does not
  depend on volunteer data (`docs/INSTRUCTOR-MANUAL.md`, sections 9a and 11).
- **Tidal streams change in time** (3.1.20): by the hour from high water and between springs and
  neaps, and between diamonds. **Depth reflects the tide** (3.1.21): the echo sounder adds the
  height of tide when the tide is on. What is invented is the figures, not the behaviour.
- **The institute can use its own figures.** A scenario can carry the institute's own tidal streams
  and heights (Scenario `env.tide`; `src/engine/area-tides.ts`), for example from a tide table it
  holds a licence for.

## 5. Safeguards

- Every area scenario's description says the coastline and heights are real, the depths
  approximate, the marks as mapped, the ships, wind and current invented, and that it is "not a
  chart and not for navigation", with the data credits (`src/engine/scenarios.ts`, `realAreaNote`).
- The tidal stream table of a real area carries the words "INVENTED for training: not from any chart
  or tide table" (`AREA_TIDE_NOTE` in `src/engine/area-tides.ts`, shown by `src/ui/tide-ui.ts`).
- The printable outline sheet is headed "NOT A CHART" (`src/ui/outline-sheet.ts`).
- The foot of every screen reads "Training simulator · not type approved · not for navigation"
  (`src/ui/index.template.html`).
- The learner's and instructor's manuals state the limits of the data (`docs/USER-MANUAL.md`,
  section 10; `docs/INSTRUCTOR-MANUAL.md`, section 13).
- Each data file states its source, licence and "not a chart and not for navigation" at its head.

## 6. Known limits

- Depths in cells of about 450 m miss banks, reefs and dredged channels smaller than that, and are
  not reliable near the coast. They are below mean sea level, not chart datum.
- Sea marks are as mapped in OpenStreetMap; none are mapped in the Gulf of Kutch.
- The coastline is accurate to about 250 m.
- Random traffic is placed without regard to land (`docs/INSTRUCTOR-MANUAL.md`, section 13).
- The land reflectivity figure is a placeholder.
- No radar instructor has yet compared these areas with the real coast on a ship's radar.

## 7. The alternative

If DNV holds that 2.1.8, 3.1.20 and 3.1.21 need data from official charts and publications, the
institute would license official chart data for the exercise areas it uses. A chart importer,
`scripts/import-chart-area.mjs`, is being built separately to turn such licensed data into an
exercise area. It is not part of version 0.6.0, and how licensed data would be held and
distributed is still to be settled with the data owner.

We ask DNV whether the areas as described in sections 2 to 5 are acceptable for radar and ARPA
collision-avoidance and radar-navigation training, or whether the alternative is required.
