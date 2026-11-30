import { describe, expect, it } from "vitest";
import { createServer } from "node:http";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkLicenceFile, licenceState, makeKeys, signLicence } from "../server/licence.mjs";
import { handle, resetStations, setDataDir, setPublicKeyFile } from "../server/server.mjs";
import { licenceBadge } from "../src/ui/institute-boot.ts";

const seller = makeKeys();
const other = makeKeys();
const L = { id: "L-1", institute: "Example Maritime Academy", stations: 2, issued: "2026-11-30", expires: "2027-11-30" };

describe("licence files", () => {
  it("signs a licence that the seller's public key accepts, and no other key", () => {
    const f = signLicence(L, seller.privatePem);
    expect(checkLicenceFile(f, seller.publicPem)).toEqual({ ok: true, reason: "" });
    expect(checkLicenceFile(f, other.publicPem).ok).toBe(false);
  });
  it("refuses a licence changed after signing: more stations, a later date, another institute", () => {
    const f = signLicence(L, seller.privatePem);
    for (const change of [{ stations: 20 }, { expires: "2099-01-01" }, { institute: "Another Academy" }]) {
      expect(checkLicenceFile({ ...f, licence: { ...f.licence, ...change } }, seller.publicPem).ok).toBe(false);
    }
    expect(checkLicenceFile({ ...f, kind: "x" }, seller.publicPem)).toEqual({ ok: false, reason: "not a licence file" });
  });
  it("will not issue a licence with missing or wrong fields", () => {
    expect(() => signLicence({ ...L, stations: 0, expires: "next year" }, seller.privatePem)).toThrow("stations: must be a whole number, 1 or more; expires: must be a date, YYYY-MM-DD");
  });
});

describe("licence state", () => {
  const f = signLicence(L, seller.privatePem);
  const st = (more) => licenceState({ publicPem: seller.publicPem, licenceFile: f, today: "2027-01-01", active: 1, profileName: "Example Maritime Academy", ...more });
  it("is off in a build with no key, and says when there is no licence or a bad one", () => {
    expect(st({ publicPem: null }).state).toBe("off");
    expect(st({ licenceFile: null }).state).toBe("none");
    expect(st({ licenceFile: { ...f, signature: "AAAA" } }).state).toBe("invalid");
  });
  it("is good up to and including the expiry date, and expired the day after", () => {
    expect(st({ today: "2027-11-30" }).state).toBe("ok");
    expect(st({ today: "2027-12-01" })).toMatchObject({ state: "expired", text: "LICENCE EXPIRED 2027-11-30" });
  });
  it("counts the displays, and checks the profile's name against the licence (case aside)", () => {
    expect(st({ active: 2 }).state).toBe("ok");
    expect(st({ active: 3 })).toMatchObject({ state: "over", text: "3 DISPLAYS, LICENSED FOR 2" });
    expect(st({ profileName: "example maritime academy" }).state).toBe("ok");
    expect(st({ profileName: "Other Academy" }).state).toBe("mismatch");
    expect(st({ profileName: undefined }).state).toBe("ok");
  });
  it("shows nothing in the header when all is well or licensing is off, and the reason otherwise", () => {
    expect(licenceBadge({ state: "ok", text: "" }).text).toBe("");
    expect(licenceBadge(null).text).toBe("");
    expect(licenceBadge({ state: "over", text: "3 DISPLAYS, LICENSED FOR 2", active: 3, stations: 2 })).toEqual({ text: "3 DISPLAYS, LICENSED FOR 2", title: "3 displays are working; the licence is for 2." });
  });
});

describe("the classroom server and its licence", () => {
  it("counts each display that sends its status, and tells the pages the state", async () => {
    const dir = mkdtempSync(join(tmpdir(), "radar-sim-licence-"));
    setDataDir(dir);
    resetStations();
    writeFileSync(join(dir, "seller.pem"), seller.publicPem);
    setPublicKeyFile(join(dir, "seller.pem"));
    const srv = createServer(handle);
    await new Promise((r) => srv.listen(0, r));
    const base = `http://127.0.0.1:${srv.address().port}`;
    const state = async () => (await (await fetch(`${base}/api/licence`)).json());
    const status = (station) => fetch(`${base}/api/post`, { method: "POST", body: JSON.stringify({ kind: "status", status: { station } }) });
    try {
      expect((await state()).state).toBe("none");
      writeFileSync(join(dir, "licence.json"), JSON.stringify(signLicence({ ...L, expires: "2999-12-31" }, seller.privatePem)));
      await status("S1");
      await status("S2");
      await status("S1");
      expect(await state()).toMatchObject({ state: "ok", active: 2, stations: 2 });
      await status("S3");
      expect((await state()).state).toBe("over");
    } finally {
      srv.close();
      setPublicKeyFile(join(dir, "none.pem"));
      resetStations();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
