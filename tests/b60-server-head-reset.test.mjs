import { describe, expect, it } from "vitest";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chainHead } from "../server/integrity.mjs";
import { handle, resetLogins, resetPassword, setDataDir, stationKey } from "../server/server.mjs";

const withServer = async (run) => {
  const dir = mkdtempSync(join(tmpdir(), "radar-sim-head-"));
  setDataDir(dir);
  resetLogins();
  const srv = createServer(handle);
  await new Promise((r) => srv.listen(0, r));
  try {
    await run(`http://127.0.0.1:${srv.address().port}`, dir);
  } finally {
    srv.close();
    rmSync(dir, { recursive: true, force: true });
  }
};

describe("record check and password reset on the classroom server", () => {
  it("shows the head of the chain after the check's own log line, so the head written down is current", async () => {
    await withServer(async (base, dir) => {
      const h = { "x-station-key": stationKey() };
      const put = await fetch(`${base}/api/store/state`, { method: "PUT", headers: h, body: JSON.stringify({ batches: [] }) });
      expect(put.status).toBe(200);
      const r = await (await fetch(`${base}/api/store/verify`, { headers: h })).json();
      expect(r.ok).toBe(true);
      // The head reported is the hash of the last line now in the log: the "verify" line itself.
      const log = readFileSync(join(dir, "audit.log"), "utf8");
      expect(r.chain.head).toBe(chainHead(log));
      const last = JSON.parse(log.trim().split("\n").pop());
      expect(last.action).toBe("verify");
      expect(r.chain.chained).toBe(log.trim().split("\n").length);
    });
  });

  it("resets a forgotten password from the server's computer, logs the account out, and writes it in the log", async () => {
    await withServer(async (base, dir) => {
      const h = { "x-station-key": stationKey(), "content-type": "application/json" };
      const made = await fetch(`${base}/api/store/users`, { method: "POST", headers: h, body: JSON.stringify({ name: "Asha", role: "admin", password: "first-password" }) });
      expect(made.status).toBe(200);
      const pw = resetPassword("asha");
      expect(pw).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
      const login = (password) => fetch(`${base}/api/login`, { method: "POST", body: JSON.stringify({ name: "Asha", password }) });
      expect((await login("first-password")).status).not.toBe(200);
      expect((await login(pw)).status).toBe(200);
      const log = readFileSync(join(dir, "audit.log"), "utf8");
      expect(log).toContain('"who":"server console","action":"reset password","detail":"Asha"');
      expect(() => resetPassword("nobody")).toThrow('No account named "nobody"');
    });
  });
});
