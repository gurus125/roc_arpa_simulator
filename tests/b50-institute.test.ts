import { afterEach, describe, expect, it } from "vitest";
import {
  PLACEHOLDER_SCORING, Store, buildLabel, defaultScoring, emptyStore, parseInstituteProfile, profileScoring, readEmbedded,
  setInstitute, withLetterhead, InstituteProfile, KeyValue,
} from "../src/train/index";
import { AlertHistory } from "../src/arpa/index";

// Expected values below are written out by hand from the placeholder table in src/train/session.ts
// (tol.cpaNm 0.5, tol.courseDeg 7, points.safety 20, passPercent null, substantialTurnDeg 30), not computed.

afterEach(() => setInstitute(null));

const memory = (): KeyValue => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};

describe("institute profile", () => {
  it("accepts a minimal profile and a full one", () => {
    expect(parseInstituteProfile({ name: "Example Maritime Academy" }).errors).toEqual([]);
    const full = parseInstituteProfile({
      name: "Example Maritime Academy", shortName: "EMA", address: ["Line 1", "Line 2"], reportFooter: "Course ref. X",
      logo: "data:image/png;base64,iVBORw0KGgo=",
      scoring: { passPercent: 70, tol: { cpaNm: 0.3 }, points: { safety: 30 }, substantialTurnDeg: 40, timeLimits: { "arpa-1": 45 } },
    });
    expect(full.errors).toEqual([]);
    expect(full.profile?.shortName).toBe("EMA");
  });

  it("refuses a profile with any mistake, and names each one", () => {
    expect(parseInstituteProfile("text").errors).toEqual(["The profile is not a JSON object."]);
    const r = parseInstituteProfile({ name: "", shortName: "A name much longer than twenty-four", colour: "red", scoring: { passPercent: 150, tol: { cpaNm: -1, bogus: 1 }, extra: 1 } });
    expect(r.profile).toBeNull();
    expect(r.errors).toEqual([
      `Unknown field "colour".`,
      `"name" must be the institute's name.`,
      `"shortName" must be text of at most 24 characters.`,
      `Unknown field "scoring.extra".`,
      `"scoring.tol.cpaNm" must be a number, 0 or more.`,
      `Unknown field "scoring.tol.bogus".`,
      `"scoring.passPercent" must be a percentage from 0 to 100, or null.`,
    ]);
    expect(parseInstituteProfile({ name: "X", logo: "http://example.com/logo.png" }).errors).toEqual([`"logo" must be a data: URL of a PNG, JPEG or SVG image, base64.`]);
    expect(parseInstituteProfile({ name: "X", scoring: { timeLimits: { a: 0 } } }).errors).toEqual([`"scoring.timeLimits.a" must be minutes, more than 0, or null.`]);
  });

  it("lays the institute's marking over the placeholders, leaving the rest", () => {
    const p: InstituteProfile = { name: "X", scoring: { passPercent: 70, tol: { cpaNm: 0.3 }, points: { safety: 30 } } };
    const s = profileScoring(p);
    expect(s.passPercent).toBe(70);
    expect(s.tol.cpaNm).toBe(0.3);
    expect(s.tol.courseDeg).toBe(7);
    expect(s.points.safety).toBe(30);
    expect(s.points.question).toBe(10);
    expect(s.substantialTurnDeg).toBe(30);
    // The placeholders themselves are untouched.
    expect(PLACEHOLDER_SCORING.tol.cpaNm).toBe(0.5);
    expect(PLACEHOLDER_SCORING.passPercent).toBeNull();
    // Part of the set-up limits: the rest are the program's set-up placeholders (0.02, 0.25, 6, 40, 5).
    expect(profileScoring({ name: "X", scoring: { setup: { tuningTol: 4 } } }).setup).toEqual({ speckleMin: 0.02, speckleMax: 0.25, tuningTol: 4, minBrilliance: 40, clutterZero: 5 });
    // No profile: the placeholders, with no pass mark.
    expect(profileScoring(null).passPercent).toBeNull();
  });

  it("gives a new store the institute's marking, and the placeholders without a profile", () => {
    expect(emptyStore().scoring.passPercent).toBeNull();
    setInstitute({ name: "X", scoring: { passPercent: 65, tol: { bearingDeg: 2 } } });
    expect(defaultScoring().passPercent).toBe(65);
    const st = new Store(memory());
    expect(st.data.scoring.passPercent).toBe(65);
    expect(st.data.scoring.tol.bearingDeg).toBe(2);
    expect(st.data.scoring.tol.speedKn).toBe(1.5);
  });

  it("reads the profile and the build stamp from the page, and refuses a broken profile", () => {
    const page = (profile: string, buildText: string | null) => (id: string) => (id === "institute-profile" ? profile : id === "build-info" ? buildText : null);
    const ok = readEmbedded(page(`{"name":"EMA"}`, `{"version":"0.2.0","date":"2026-11-30T10:00:00Z","commit":"abc1234"}`));
    expect(ok.profile?.name).toBe("EMA");
    expect(buildLabel(ok.build)).toBe("0.2.0 (2026-11-30, abc1234)");
    expect(readEmbedded(page("null", null))).toEqual({ profile: null, build: { version: "dev", date: "", commit: "" }, errors: [] });
    expect(readEmbedded(page("{broken", null)).errors).toEqual(["The institute profile is not valid JSON."]);
    expect(readEmbedded(page(`{"name":""}`, null)).errors).toEqual([`"name" must be the institute's name.`]);
  });

  it("puts the letterhead at the top and the version at the foot of a printed document", () => {
    const doc = "<!doctype html><html><head></head><body><h1>Report</h1></body></html>";
    const b = { version: "0.2.0", date: "2026-11-30T10:00:00Z", commit: "abc1234" };
    const plain = withLetterhead(doc, null, b);
    expect(plain).not.toContain("letterhead");
    expect(plain).toContain("version 0.2.0 (2026-11-30, abc1234)");
    expect(plain.indexOf("<h1>")).toBeLessThan(plain.indexOf("build-foot"));
    const p: InstituteProfile = { name: "Example <Academy>", address: ["Pier Road"], reportFooter: "Approval ref. 123" };
    const head = withLetterhead(doc, p, b);
    expect(head.indexOf("Example &lt;Academy&gt;")).toBeLessThan(head.indexOf("<h1>"));
    expect(head).toContain("Pier Road");
    expect(head.indexOf("Approval ref. 123")).toBeGreaterThan(head.indexOf("<h1>"));
    expect(head.endsWith("</body></html>")).toBe(true);
  });
});

describe("alert history", () => {
  const cpa = { key: "cpa-3", text: "CPA/TCPA target 3", priority: "alarm" as const };
  const lost = { key: "lost-5", text: "Lost target 5", priority: "warning" as const };
  const cap = { key: "cap", text: "Capacity nearly full", priority: "caution" as const };

  it("logs raised, acknowledged and cleared, newest first", () => {
    const h = new AlertHistory();
    h.update([], 0);
    h.update([{ ...cpa, acked: false }], 10);
    h.update([{ ...cpa, acked: false }, { ...lost, acked: false }], 20);
    h.update([{ ...cpa, acked: true }, { ...lost, acked: false }], 30);
    h.update([{ ...lost, acked: false }, { ...cap, acked: false }], 40);
    h.update([], 50);
    expect(h.entries().map((e) => `${e.t} ${e.key} ${e.event}`)).toEqual([
      "50 cap cleared",
      "50 lost-5 cleared",
      "40 cpa-3 cleared",
      "40 cap raised",
      "30 cpa-3 acknowledged",
      "20 lost-5 raised",
      "10 cpa-3 raised",
    ]);
  });

  it("logs an alert raised already acknowledged as raised then acknowledged, and nothing for an unchanged one", () => {
    const h = new AlertHistory();
    h.update([{ ...lost, acked: true }], 5);
    h.update([{ ...lost, acked: true }], 6);
    expect(h.entries().map((e) => e.event)).toEqual(["acknowledged", "raised"]);
  });

  it("starts again when the clock goes back, and keeps only the newest lines", () => {
    const h = new AlertHistory(3);
    h.update([{ ...cpa, acked: false }], 100);
    h.update([], 0);
    expect(h.entries()).toEqual([]);
    for (let t = 1; t <= 4; t++) h.update(t % 2 ? [{ ...cpa, acked: false }] : [], t);
    // Lines written: 1 raised, 2 cleared, 3 raised, 4 cleared; the newest three are kept.
    expect(h.entries().map((e) => `${e.t} ${e.event}`)).toEqual(["4 cleared", "3 raised", "2 cleared"]);
  });
});
