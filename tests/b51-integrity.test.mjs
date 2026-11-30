import { describe, expect, it } from "vitest";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GENESIS, chainEntry, checkRecords, lineHash, sha256, verifyChain } from "../server/integrity.mjs";
import { handle, setDataDir, stationKey, verifyStore } from "../server/server.mjs";

const e = (n) => ({ t: `2026-01-01T00:00:0${n}Z`, who: "a", action: "x", detail: String(n), from: "" });
const chain = (entries) => {
  let prev = GENESIS;
  return entries.map((x) => {
    const c = chainEntry(prev, x);
    prev = c.h;
    return JSON.stringify(c);
  });
};

describe("audit log chain", () => {
  it("hashes a line over its fields in order (value worked out separately in Python's hashlib)", () => {
    const c = chainEntry(GENESIS, { t: "2026-01-01T00:00:00Z", who: "a", action: "x", detail: "", from: "" });
    expect(c.h).toBe("dd53b46b0751e22165c087d9c48dbc46a9acfe0a30f9320ce0947de52330c865");
    expect(lineHash(c)).toBe(c.h);
  });

  it("passes an unbroken chain, and allows older unchained lines only before it", () => {
    const old = JSON.stringify({ t: "2025", who: "a", action: "old", detail: "" });
    const lines = [old, old, ...chain([e(1), e(2), e(3)])];
    const r = verifyChain(lines.join("\n") + "\n");
    expect(r).toMatchObject({ ok: true, chained: 3, unchained: 2, badLine: null });
    expect(r.head).toBe(JSON.parse(lines[4]).h);
    expect(verifyChain([...chain([e(1)]), old].join("\n"))).toMatchObject({ ok: false, badLine: 2 });
    expect(verifyChain("")).toMatchObject({ ok: true, chained: 0, head: GENESIS });
  });

  it("finds a changed line, a removed line, lines swapped and a line that cannot be read", () => {
    const lines = chain([e(1), e(2), e(3), e(4)]);
    const changed = [...lines];
    changed[1] = changed[1].replace('"detail":"2"', '"detail":"9"');
    expect(verifyChain(changed.join("\n"))).toMatchObject({ ok: false, badLine: 2, reason: "the line has been changed" });
    expect(verifyChain([lines[0], lines[2], lines[3]].join("\n"))).toMatchObject({ ok: false, badLine: 2 });
    expect(verifyChain([lines[0], lines[2], lines[1], lines[3]].join("\n"))).toMatchObject({ ok: false, badLine: 2 });
    expect(verifyChain([lines[0], "{oops", lines[1]].join("\n"))).toMatchObject({ ok: false, badLine: 2, reason: "the line is not readable" });
  });
});

describe("records against their digests", () => {
  const light = { id: "r1", startedIso: "2026-11-01" };
  const full = '{"id":"r1","frames":[]}';
  const seal = { action: "save record", detail: "r1", digest: { light: sha256(JSON.stringify(light)), full: sha256(full) } };

  it("passes a record as saved, and counts records saved before digests apart", () => {
    const r = checkRecords([{ light }, { light: { id: "r0", startedIso: "2025" } }], [seal], () => full);
    expect(r).toEqual({ checked: 1, unsealed: 1, problems: [] });
  });
  it("finds a changed entry, a changed or missing replay, and a record gone without a deletion", () => {
    expect(checkRecords([{ light: { ...light, startedIso: "2026-11-02" } }], [seal], () => full).problems.map((p) => p.problem)).toEqual(["the record in the list differs from the one saved"]);
    expect(checkRecords([{ light }], [seal], () => full.replace("[]", "[1]")).problems.map((p) => p.problem)).toEqual(["the replay file differs from the one saved"]);
    expect(checkRecords([{ light }], [seal], () => null).problems.map((p) => p.problem)).toEqual(["the replay file saved with the record is missing"]);
    expect(checkRecords([], [seal], () => null).problems.map((p) => p.problem)).toEqual(["the record was saved but is missing from the list, and its deletion is not in the log"]);
    expect(checkRecords([], [seal, { action: "delete record", detail: "r1" }], () => null).problems).toEqual([]);
    expect(checkRecords([], [seal, { action: "restore backup", detail: "2026-11-01" }], () => null).problems).toEqual([]);
  });
});

describe("the classroom server keeps its records checkable", () => {
  it("chains its log, seals each record it saves, and finds a record changed on its disk", async () => {
    const dir = mkdtempSync(join(tmpdir(), "radar-sim-integrity-"));
    setDataDir(dir);
    const srv = createServer(handle);
    await new Promise((r) => srv.listen(0, r));
    const base = `http://127.0.0.1:${srv.address().port}`;
    try {
      const h = { "x-station-key": stationKey() };
      const rec = { id: "2026-11-30T10:00:00.000Z-arpa-1", startedIso: "2026-11-30T10:00:00.000Z", students: ["Asha"], frames: [], events: [], title: "ARPA 1" };
      for (const score of [50, 80]) {
        const put = await fetch(`${base}/api/store/record`, { method: "PUT", headers: h, body: JSON.stringify({ light: { ...rec, score }, full: { ...rec, score } }) });
        expect(put.status).toBe(200);
      }
      const good = await (await fetch(`${base}/api/store/verify`, { headers: h })).json();
      expect(good.ok).toBe(true);
      expect(good.records).toEqual({ checked: 1, unsealed: 0, problems: [] });
      expect(good.chain.chained).toBeGreaterThanOrEqual(2);

      // Someone changes the score in the replay file, outside the simulator.
      const file = readdirSync(join(dir, "records")).find((f) => f.endsWith(".json"));
      const path = join(dir, "records", file);
      writeFileSync(path, readFileSync(path, "utf8").replace('"score":80', '"score":95'));
      const bad = verifyStore();
      expect(bad.ok).toBe(false);
      expect(bad.records.problems).toEqual([{ id: rec.id, problem: "the replay file differs from the one saved" }]);

      // And someone edits a line of the log.
      const log = join(dir, "audit.log");
      writeFileSync(log, readFileSync(log, "utf8").replace('"save record"', '"save recorD"'));
      expect(verifyStore().chain.ok).toBe(false);
    } finally {
      srv.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
