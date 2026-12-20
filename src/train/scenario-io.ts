import { REAL_TERRAIN, Scenario, chartAreaById, chartAreaIds } from "../engine/index";

/**
 * Scenario files (JSON). `SCENARIO_SCHEMA` documents the format (JSON Schema, draft 2020-12);
 * `validateScenario` checks an object against the same rules and returns readable messages.
 * Units: NM, knots, degrees true, seconds; positions are east/north from the scenario origin.
 */
export const SCENARIO_FORMAT = "radar-sim-scenario/1";

const vec = { type: "object", required: ["e", "n"], properties: { e: { type: "number" }, n: { type: "number" } } };

export const SCENARIO_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Radar / ARPA simulator scenario",
  type: "object",
  required: ["format", "id", "name", "own", "targets", "coasts"],
  properties: {
    format: { const: SCENARIO_FORMAT },
    id: { type: "string", minLength: 1 },
    name: { type: "string", minLength: 1 },
    description: { type: "string" },
    own: {
      type: "object",
      required: ["heading", "speed"],
      properties: { heading: { type: "number", minimum: 0, exclusiveMaximum: 360 }, speed: { type: "number", minimum: 0, maximum: 40 }, pos: vec },
    },
    env: {
      type: "object",
      properties: {
        current: { type: "object", required: ["set", "drift"], properties: { set: { type: "number" }, drift: { type: "number", minimum: 0 } } },
        seaState: { type: "number", minimum: 0, maximum: 9 },
        ducting: { type: "boolean" },
        refraction: { enum: ["standard", "sub", "super"] },
        visibilityNm: { type: "number", exclusiveMinimum: 0, maximum: 20 },
        swell: { type: "object", required: ["from", "heightM"], properties: { from: { type: "number" }, heightM: { type: "number", minimum: 0, maximum: 15 }, periodS: { type: "number", minimum: 4, maximum: 25 } } },
        tide: {
          type: "object",
          required: ["hwAtStartH", "springs"],
          properties: {
            hwAtStartH: { type: "number", minimum: -12.42, maximum: 12.42 },
            springs: { type: "number", minimum: 0, maximum: 1.2 },
            streams: { type: "boolean" },
            diamonds: {
              type: "array",
              items: {
                type: "object",
                required: ["id", "pos", "hours"],
                properties: {
                  id: { type: "string", minLength: 1 },
                  pos: vec,
                  hours: { type: "array", minItems: 13, maxItems: 13, items: { type: "object", required: ["set", "spring", "neap"], properties: { set: { type: "number" }, spring: { type: "number", minimum: 0 }, neap: { type: "number", minimum: 0 } } } },
                },
              },
            },
            heights: { type: "object", required: ["mhws", "mhwn", "mlwn", "mlws"], properties: { mhws: { type: "number" }, mhwn: { type: "number" }, mlwn: { type: "number" }, mlws: { type: "number" } } },
          },
        },
        rain: {
          type: "array",
          items: { type: "object", required: ["center", "radius", "intensity"], properties: { center: vec, radius: { type: "number", exclusiveMinimum: 0 }, intensity: { type: "number", minimum: 0, maximum: 1 } } },
        },
      },
    },
    targets: {
      type: "array",
      items: {
        type: "object",
        required: ["id", "name", "kind", "pos", "course", "speed", "rcs", "height", "events"],
        properties: {
          id: { type: "integer", minimum: 1 },
          name: { type: "string" },
          kind: { enum: ["ship", "small-craft", "buoy", "beacon"] },
          pos: vec,
          course: { type: "number", minimum: 0, exclusiveMaximum: 360 },
          speed: { type: "number", minimum: 0, maximum: 99 },
          rcs: { type: "number", exclusiveMinimum: 0 },
          transponder: { enum: ["racon", "sart", "ramark"] },
          raconCode: { type: "string", pattern: "^[.-]{1,5}$" },
          ais: { type: "boolean" },
          atAnchor: { type: "boolean" },
          lengthM: { type: "number", minimum: 0 },
          height: { type: "number", minimum: 0 },
          events: {
            type: "array",
            items: { type: "object", required: ["atSeconds"], properties: { atSeconds: { type: "number", minimum: 0 }, course: { type: "number" }, speed: { type: "number", minimum: 0 } } },
          },
          route: {
            type: "object",
            required: ["points"],
            properties: { points: { type: "array", items: vec, minItems: 1, maxItems: 20 }, speeds: { type: "array", items: { type: ["number", "null"], minimum: 0 } } },
          },
        },
      },
    },
    coasts: {
      type: "array",
      items: { type: "object", required: ["name", "points", "closed"], properties: { name: { type: "string" }, points: { type: "array", items: vec, minItems: 2 }, closed: { type: "boolean" } } },
    },
    hazards: { type: "array", items: { type: "object", required: ["name", "center", "radius"], properties: { name: { type: "string" }, center: vec, radius: { type: "number", exclusiveMinimum: 0 } } } },
    route: { type: "array", items: vec },
    depths: { type: "array", items: { type: "object", required: ["name", "points", "depthM"], properties: { name: { type: "string" }, points: { type: "array", items: vec, minItems: 3 }, depthM: { type: "number", minimum: 0 } } } },
    traffic: { enum: ["hold", "rules", "wrong", "careless", "hunting"], description: "How the other ships behave towards own ship: keep their course and speed (default), keep the collision regulations, keep them with one ship getting it wrong, or one ship keeps coming (careless, or hunting as a drill)." },
    trafficShip: { type: "integer", description: "With \"careless\" or \"hunting\": the id of the ship that keeps coming. Left out: the one that would come closest." },
    seaMarks: { type: "boolean", description: "With \"terrain\": put the area's buoys, beacons and lights standing in the water on the radar (from OpenStreetMap; numbered from 20001)." },
  },
} as const;

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

/** Returns a list of problems; an empty list means the object is a usable scenario. */
export function validateScenario(x: unknown): string[] {
  const errs: string[] = [];
  const need = (ok: boolean, msg: string): void => {
    if (!ok) errs.push(msg);
  };
  const vecOk = (v: unknown): boolean => isObj(v) && isNum(v["e"]) && isNum(v["n"]);
  if (!isObj(x)) return ["The file is not a JSON object."];
  need(x["format"] === SCENARIO_FORMAT, `"format" must be "${SCENARIO_FORMAT}".`);
  need(typeof x["id"] === "string" && x["id"].length > 0, '"id" must be a non-empty text.');
  need(typeof x["name"] === "string" && x["name"].length > 0, '"name" must be a non-empty text.');
  const own = x["own"];
  if (!isObj(own)) errs.push('"own" (own ship) is missing.');
  else {
    need(isNum(own["heading"]) && own["heading"] >= 0 && own["heading"] < 360, "Own ship heading must be 0 to 359.9.");
    need(isNum(own["speed"]) && own["speed"] >= 0 && own["speed"] <= 40, "Own ship speed must be 0 to 40 kn.");
    need(own["pos"] === undefined || vecOk(own["pos"]), "Own ship position must have numbers e and n.");
  }
  const env = x["env"];
  if (env !== undefined) {
    if (!isObj(env)) errs.push('"env" must be an object.');
    else {
      const c = env["current"];
      need(c === undefined || (isObj(c) && isNum(c["set"]) && isNum(c["drift"]) && c["drift"] >= 0), "Current needs set (degrees) and drift (kn, not negative).");
      need(env["ducting"] === undefined || typeof env["ducting"] === "boolean", "ducting must be true or false.");
      need(env["refraction"] === undefined || ["standard", "sub", "super"].includes(env["refraction"] as string), 'refraction must be "standard", "sub" or "super".');
      need(env["interference"] === undefined || typeof env["interference"] === "boolean", "interference must be true or false.");
      need(env["visibilityNm"] === undefined || (isNum(env["visibilityNm"]) && env["visibilityNm"] > 0 && env["visibilityNm"] <= 20), "Visibility must be above 0 and not more than 20 NM (leave it out for good visibility).");
      const td = env["tidal"];
      need(td === undefined || (isObj(td) && isNum(td["floodSet"]) && isNum(td["maxRateKn"]) && td["maxRateKn"] >= 0 && isNum(td["hoursAfterSlackAtStart"])), "Tidal stream needs floodSet (degrees), maxRateKn (not negative) and hoursAfterSlackAtStart.");
      const sw = env["swell"];
      need(sw === undefined || (isObj(sw) && isNum(sw["from"]) && isNum(sw["heightM"]) && sw["heightM"] >= 0 && sw["heightM"] <= 15 && (sw["periodS"] === undefined || (isNum(sw["periodS"]) && sw["periodS"] >= 4 && sw["periodS"] <= 25))), "Swell needs from (degrees) and heightM (0 to 15 m); periodS, if given, 4 to 25 s.");
      const tide = env["tide"];
      if (tide !== undefined) {
        if (!isObj(tide)) errs.push('"tide" must be an object.');
        else {
          need(isNum(tide["hwAtStartH"]) && Math.abs(tide["hwAtStartH"]) <= 12.42, "Tide: hwAtStartH (hours from high water at the start) must be -12.42 to 12.42.");
          need(isNum(tide["springs"]) && tide["springs"] >= 0 && tide["springs"] <= 1.2, "Tide: springs must be 0 (neaps) to 1 (springs), at most 1.2.");
          need(tide["streams"] === undefined || typeof tide["streams"] === "boolean", "Tide: streams must be true or false.");
          const ds = tide["diamonds"];
          need(
            ds === undefined ||
              (Array.isArray(ds) && ds.every((d) => isObj(d) && typeof d["id"] === "string" && d["id"].length > 0 && vecOk(d["pos"]) && Array.isArray(d["hours"]) && d["hours"].length === 13 && d["hours"].every((h) => isObj(h) && isNum(h["set"]) && isNum(h["spring"]) && h["spring"] >= 0 && isNum(h["neap"]) && h["neap"] >= 0))),
            "Each tidal diamond needs an id, a position and 13 hours (HW-6 to HW+6), each with set (degrees), spring and neap rates (kn, not negative).",
          );
          const hs = tide["heights"];
          need(hs === undefined || (isObj(hs) && ["mhws", "mhwn", "mlwn", "mlws"].every((k) => isNum(hs[k]))), "Tide heights need mhws, mhwn, mlwn and mlws (metres above chart datum).");
        }
      }
      need(env["seaState"] === undefined || (isNum(env["seaState"]) && env["seaState"] >= 0 && env["seaState"] <= 9), "Sea state must be 0 to 9.");
      const rain = env["rain"];
      need(
        rain === undefined ||
          (Array.isArray(rain) && rain.every((r) => isObj(r) && vecOk(r["center"]) && isNum(r["radius"]) && r["radius"] > 0 && isNum(r["intensity"]) && r["intensity"] >= 0 && r["intensity"] <= 1)),
        "Each rain area needs a centre, a radius above 0 and an intensity from 0 to 1.",
      );
    }
  }
  const targets = x["targets"];
  if (!Array.isArray(targets)) errs.push('"targets" must be a list (it may be empty).');
  else {
    const ids = new Set<number>();
    targets.forEach((t, i) => {
      const n = `Target ${i + 1}`;
      if (!isObj(t)) {
        errs.push(`${n} is not an object.`);
        return;
      }
      need(Number.isInteger(t["id"]) && (t["id"] as number) >= 1, `${n}: id must be a whole number from 1.`);
      if (isNum(t["id"])) {
        need(!ids.has(t["id"]), `${n}: id ${t["id"]} is used twice.`);
        ids.add(t["id"]);
      }
      need(typeof t["name"] === "string", `${n}: name is missing.`);
      need(["ship", "small-craft", "buoy", "beacon"].includes(t["kind"] as string), `${n}: kind must be ship, small-craft, buoy or beacon.`);
      need(vecOk(t["pos"]), `${n}: position must have numbers e and n.`);
      need(isNum(t["course"]) && t["course"] >= 0 && t["course"] < 360, `${n}: course must be 0 to 359.9.`);
      need(isNum(t["speed"]) && t["speed"] >= 0 && t["speed"] <= 99, `${n}: speed must be 0 to 99 kn.`);
      need(isNum(t["rcs"]) && t["rcs"] > 0, `${n}: rcs (echo strength) must be above 0.`);
      need(isNum(t["height"]) && t["height"] >= 0, `${n}: height must not be negative.`);
      need(t["transponder"] === undefined || t["transponder"] === "racon" || t["transponder"] === "sart" || t["transponder"] === "ramark", `${n}: transponder must be "racon", "sart" or "ramark".`);
      need(t["raconCode"] === undefined || (typeof t["raconCode"] === "string" && /^[.-]{1,5}$/.test(t["raconCode"])), `${n}: raconCode must be 1 to 5 dots and dashes.`);
      need(t["lengthM"] === undefined || (isNum(t["lengthM"]) && t["lengthM"] >= 0), `${n}: lengthM must not be negative.`);
      need(t["raconBand"] === undefined || ["X", "S", "both"].includes(t["raconBand"] as string), `${n}: raconBand must be X, S or both.`);
      need(t["ais"] === undefined || typeof t["ais"] === "boolean", `${n}: ais must be true or false.`);
      need(t["atAnchor"] === undefined || typeof t["atAnchor"] === "boolean", `${n}: atAnchor must be true or false.`);
      need(t["paint"] === undefined || (isNum(t["paint"]) && t["paint"] > 0 && t["paint"] <= 1), `${n}: paint must be above 0 and at most 1 (the share of scans the target is seen on).`);
      need(t["aisClass"] === undefined || ["A", "B-CS", "B-SO"].includes(t["aisClass"] as string), `${n}: aisClass must be "A", "B-CS" or "B-SO".`);
      const st = t["aisStatic"];
      const strOrNull = (v: unknown): boolean => v === undefined || v === null || (typeof v === "string" && v.length <= 40);
      need(
        st === undefined ||
          (isObj(st) && strOrNull(st["imo"]) && strOrNull(st["shipType"]) && strOrNull(st["destination"]) && strOrNull(st["eta"]) && strOrNull(st["navStatus"]) &&
            (st["draughtM"] === undefined || st["draughtM"] === null || (isNum(st["draughtM"]) && st["draughtM"] >= 0 && st["draughtM"] <= 30)) &&
            (st["posAccuracy"] === undefined || st["posAccuracy"] === "high" || st["posAccuracy"] === "low")),
        `${n}: aisStatic may hold imo, shipType, destination, eta and navStatus (text up to 40 letters, or null for not sent), draughtM (0 to 30) and posAccuracy ("high" or "low").`,
      );
      const ev = t["events"];
      need(
        Array.isArray(ev) &&
          ev.every((e) => isObj(e) && isNum(e["atSeconds"]) && e["atSeconds"] >= 0 && (e["course"] === undefined || isNum(e["course"])) && (e["speed"] === undefined || (isNum(e["speed"]) && e["speed"] >= 0))),
        `${n}: each event needs atSeconds, and an optional course and speed.`,
      );
      const rt = t["route"];
      if (rt !== undefined) {
        const pts = isObj(rt) ? rt["points"] : undefined;
        const sp = isObj(rt) ? rt["speeds"] : undefined;
        need(Array.isArray(pts) && pts.length >= 1 && pts.length <= 20 && pts.every(vecOk), `${n}: route needs 1 to 20 points, each with numbers e and n.`);
        need(
          sp === undefined || (Array.isArray(sp) && Array.isArray(pts) && sp.length <= pts.length && sp.every((v) => v === null || (isNum(v) && v >= 0 && v <= 99))),
          `${n}: route speeds must be numbers from 0 to 99 kn (or null for no change), no more of them than points.`,
        );
      }
    });
  }
  const coasts = x["coasts"];
  if (!Array.isArray(coasts)) errs.push('"coasts" must be a list (it may be empty).');
  else
    coasts.forEach((c, i) => {
      need(
        isObj(c) && typeof c["name"] === "string" && typeof c["closed"] === "boolean" && Array.isArray(c["points"]) && c["points"].length >= 2 && c["points"].every(vecOk),
        `Coast ${i + 1} needs a name, "closed" (true/false) and at least two points.`,
      );
    });
  const tr = x["terrain"];
  need(
    tr === undefined || (typeof tr === "string" && (tr in REAL_TERRAIN || !!chartAreaById(tr))),
    `"terrain" must be the name of a real area or an imported chart area: ${[...Object.keys(REAL_TERRAIN), ...chartAreaIds()].join(", ")}.`,
  );
  const og = x["origin"];
  need(
    og === undefined || (isObj(og) && isNum(og["lat"]) && og["lat"] >= -80 && og["lat"] <= 80 && isNum(og["lon"]) && og["lon"] >= -180 && og["lon"] <= 180),
    '"origin" must have lat (-80 to 80) and lon (-180 to 180), in degrees.',
  );
  const hz = x["hazards"];
  need(hz === undefined || (Array.isArray(hz) && hz.every((h) => isObj(h) && typeof h["name"] === "string" && vecOk(h["center"]) && isNum(h["radius"]) && h["radius"] > 0)), "Each hazard needs a name, a centre and a radius above 0.");
  const rt = x["route"];
  need(rt === undefined || (Array.isArray(rt) && rt.every(vecOk)), "Route points must have numbers e and n.");
  const ts = x["tss"];
  need(
    ts === undefined || (Array.isArray(ts) && ts.every((t) => isObj(t) && typeof t["name"] === "string" && vecOk(t["a"]) && vecOk(t["b"]) && isNum(t["zoneHalfWidthNm"]) && t["zoneHalfWidthNm"] >= 0 && isNum(t["laneWidthNm"]) && t["laneWidthNm"] > 0)),
    "Each traffic separation scheme needs a name, the two ends a and b of its axis, zoneHalfWidthNm (0 or more) and laneWidthNm (above 0).",
  );
  const dp = x["depths"];
  need(
    dp === undefined || (Array.isArray(dp) && dp.every((d) => isObj(d) && typeof d["name"] === "string" && isNum(d["depthM"]) && d["depthM"] >= 0 && Array.isArray(d["points"]) && d["points"].length >= 3 && d["points"].every(vecOk))),
    "Each depth area needs a name, a depth in metres and at least three points.",
  );
  const tb = x["traffic"];
  need(tb === undefined || ["hold", "rules", "wrong", "careless", "hunting"].includes(tb as string), '"traffic" must be "hold", "rules", "wrong", "careless" or "hunting".');
  const tsh = x["trafficShip"];
  need(tsh === undefined || (Number.isInteger(tsh) && Array.isArray(x["targets"]) && (x["targets"] as unknown[]).some((t) => isObj(t) && t["id"] === tsh)), '"trafficShip" must be the id of one of the scenario\'s targets.');
  const sm = x["seaMarks"];
  need(sm === undefined || typeof sm === "boolean", '"seaMarks" must be true or false.');
  const stx = x["structures"];
  need(
    stx === undefined ||
      (Array.isArray(stx) && stx.every((q) => isObj(q) && typeof q["name"] === "string" && ["power-line", "bridge", "reflector"].includes(q["kind"] as string) && vecOk(q["a"]) && vecOk(q["b"]))),
    'Each structure needs a name, a kind ("power-line", "bridge" or "reflector") and two end points a and b.',
  );
  return errs;
}

export function scenarioToJson(sc: Scenario): string {
  return JSON.stringify({ format: SCENARIO_FORMAT, ...sc, description: sc.description ?? "" }, null, 2);
}

/** Parse and validate. Returns the scenario or the list of problems. */
export function scenarioFromJson(text: string): { scenario: Scenario } | { errors: string[] } {
  let x: unknown;
  try {
    x = JSON.parse(text);
  } catch (e) {
    return { errors: [`Not valid JSON: ${(e as Error).message}`] };
  }
  const errors = validateScenario(x);
  if (errors.length > 0) return { errors };
  const o = x as Obj;
  const { format: _format, ...rest } = o;
  void _format;
  const sc = rest as unknown as Scenario;
  return { scenario: { ...sc, description: sc.description ?? "", env: sc.env ?? {} } };
}
