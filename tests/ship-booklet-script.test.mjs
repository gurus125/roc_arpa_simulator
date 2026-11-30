import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { shipTypeById } from "../src/core/shipmodel";
import { compareWithBooklet } from "../src/core/manoeuvre-trials";
import { sheetFromJson, validateSheet } from "../src/core/ship-data";

/** Plain JavaScript (node APIs): the template file and scripts/ship-booklet.mjs. */
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("docs/certification/15-SHIP-DATA-TEMPLATE.json", () => {
  it("parses, needs only type and name, and compares to nothing until filled in", () => {
    const tpl = JSON.parse(readFileSync(path.join(root, "docs", "certification", "15-SHIP-DATA-TEMPLATE.json"), "utf8"));
    expect(validateSheet(tpl)).toEqual(["type is required", "name is required"]);
    const filled = sheetFromJson({ ...tpl, type: "Bulk carrier", name: "MV Example", modelId: "bulk" });
    const r = compareWithBooklet(filled, shipTypeById("bulk"));
    expect(r.rows).toEqual([]);
    expect(r.verifyingRows).toBe(0);
    expect(() => sheetFromJson({ type: "x", name: "y", speed: { fullAheadKn: { value: 1, source: "guess" } } })).toThrow(/unknown source/);
  });
  it("a filled-in turning circle is compared with the model's trial at the booklet's speed", () => {
    const tpl = JSON.parse(readFileSync(path.join(root, "docs", "certification", "15-SHIP-DATA-TEMPLATE.json"), "utf8"));
    tpl.type = "General cargo";
    tpl.name = "MV Example";
    tpl.manoeuvring.turning[0].approachSpeedKn.value = 12;
    tpl.manoeuvring.turning[0].tacticalDiameterM.value = 330;
    const r = compareWithBooklet(sheetFromJson(tpl), shipTypeById("coaster"));
    expect(r.rows.length).toBe(1);
    expect(r.rows[0].item).toContain("starboard, 12 kn");
    expect(r.rows[0].verifies).toBe(true);
    expect(r.verifyingRows).toBe(1);
  });
});

describe("scripts/ship-booklet.mjs", () => {
  it("writes a booklet and a poster with the banner and source tags, and a verification page", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "booklet-"));
    const json = path.join(dir, "ship.json");
    writeFileSync(json, JSON.stringify({ type: "General cargo", name: "Example", modelId: "coaster", speed: { fullAheadKn: { value: 12.5, source: "trial" } } }));
    const out = execFileSync("node", [path.join(root, "scripts", "ship-booklet.mjs"), "--ship", "coaster", "--out", dir, "--compare", json], { encoding: "utf8" });
    expect(out).toContain("coaster-booklet.html");
    const booklet = readFileSync(path.join(dir, "coaster-booklet.html"), "utf8");
    const poster = readFileSync(path.join(dir, "coaster-poster.html"), "utf8");
    for (const html of [booklet, poster]) {
      expect(html).toContain("Simulator model data — not a real ship's data; not for navigation");
      expect(html).toContain(">estimate<");
      expect(html).toContain(">simulated<");
      expect(html).toContain("<svg");
      expect(html).not.toContain("NaN");
    }
    expect(booklet).toContain("A.601(15)");
    const ver = readFileSync(path.join(dir, "coaster-verification.html"), "utf8");
    expect(ver).toContain("Full speed ahead");
    expect(ver).toContain("not judged");
  }, 30000);
});
