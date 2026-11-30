import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * scripts/import-chart-area.mjs on the INVENTED fixture in tests/fixtures/chart-area/ (plain JavaScript: the script
 * runs in node). What the imported area holds is checked in b51-chart-import.test.ts.
 */
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = path.join(ROOT, "scripts", "import-chart-area.mjs");
const FIX = path.join(ROOT, "tests", "fixtures", "chart-area");
const ARGS = [
  path.join(FIX, "layers"), "--id", "fixture-island", "--title", "Invented Island (test fixture)",
  "--source", "INVENTED test fixture, not from any chart", "--edition", "none: invented", "--licence", "none needed: invented test data",
  "--streams", path.join(FIX, "streams.json"), "--heights", path.join(FIX, "heights.json"), "--origin", "60,-30", "--box", "59.9,60.1,-30.2,-29.8",
];
const run = (args) => spawnSync("node", [SCRIPT, ...args], { encoding: "utf8" });
const drop = (args, name) => {
  const k = args.indexOf(name);
  return [...args.slice(0, k), ...args.slice(k + 2)];
};

describe("scripts/import-chart-area.mjs", () => {
  it("refuses to run without the data's source, edition and licence, and writes nothing", () => {
    for (const name of ["--source", "--edition", "--licence"]) {
      const out = mkdtempSync(path.join(tmpdir(), "chart-refused-"));
      const r = run([...drop(ARGS, name), "--out-dir", out]);
      expect(r.status, name).not.toBe(0);
      expect(r.stderr).toMatch(new RegExp(`Refused: ${name} is required`));
      expect(r.stderr).toMatch(/licen[cs]e/i);
      expect(readdirSync(out)).toEqual([]);
    }
    // A blank licence is no licence.
    const out = mkdtempSync(path.join(tmpdir(), "chart-refused-"));
    const r = run([...drop(ARGS, "--licence"), "--licence", "  ", "--out-dir", out]);
    expect(r.status).not.toBe(0);
    expect(readdirSync(out)).toEqual([]);
  });

  it("writes the area module and the list of areas: the same as the checked-in copy of the fixture's", () => {
    const out = mkdtempSync(path.join(tmpdir(), "chart-area-"));
    const log = execFileSync("node", [SCRIPT, ...ARGS, "--out-dir", out], { encoding: "utf8" });
    expect(log).toMatch(/Not used: RESARE 1/);
    const fresh = readFileSync(path.join(out, "fixture-island.ts"), "utf8");
    const kept = readFileSync(path.join(FIX, "generated", "fixture-island.ts"), "utf8");
    const sameImports = (t) => t.replace(/from "[^"]*chart-area"/g, 'from "chart-area"');
    expect(sameImports(fresh)).toBe(sameImports(kept));
    expect(fresh).toMatch(/^\/\/ Data source: INVENTED test fixture, not from any chart$/m);
    expect(fresh).toMatch(/^\/\/ Edition: {5}none: invented$/m);
    expect(fresh).toMatch(/^\/\/ Licence: {5}none needed: invented test data$/m);
    expect(fresh).toMatch(/not for navigation/);
    const index = readFileSync(path.join(out, "index.ts"), "utf8");
    expect(index).toMatch(/import \{ CHART_AREA as area_fixture_island \} from "\.\/fixture-island";/);
    expect(index).toMatch(/IMPORTED_CHART_AREAS: ChartArea\[\] = \[area_fixture_island\];/);
  });

  it("refuses bad tide tables with a plain message and writes nothing", () => {
    const out = mkdtempSync(path.join(tmpdir(), "chart-badtide-"));
    const r = run([...drop(ARGS, "--streams"), "--streams", path.join(FIX, "heights.json"), "--out-dir", out]);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toMatch(/Tidal stream file: "format" must be "roc-arpa-tidal-streams\/1"/);
    expect(existsSync(path.join(out, "fixture-island.ts"))).toBe(false);
  });
});
