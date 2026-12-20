import { afterEach, describe, expect, it, vi } from "vitest";
import { Link, MAX_QUEUED } from "../src/ui/link";

/**
 * Messages that must arrive (exercise records, new accounts, class settings) are kept while the classroom server is
 * out of reach and sent, in order, once it answers again; statuses and commands are not kept.
 */
type Posted = { kind: string; record?: { id: string }; status?: unknown };

function fakeServer() {
  let up = true;
  const posted: Posted[] = [];
  const fetchMock = vi.fn(async (url: string, init?: { body?: string }) => {
    if (!up) throw new TypeError("network down");
    if (url.startsWith("/api/post")) {
      posted.push(JSON.parse(init!.body!) as Posted);
      return { ok: true, status: 200, json: async () => ({ seq: posted.length }) };
    }
    return { ok: true, status: 200, json: async () => ({ seq: posted.length, messages: [] }) };
  });
  return { fetchMock, posted, setUp: (v: boolean) => (up = v) };
}

const rec = (id: string, n = 0) => ({ id, exerciseId: "arpa-1", title: "t", kind: "arpa", students: [], batch: "", startedIso: "2026-12-11T10:00:00Z", simSeconds: n, names: {}, coasts: [], frames: [], events: [], result: null, summary: [] });
const flushPromises = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => vi.unstubAllGlobals());

/** A display's status with every field the link checks (0.9.0 drops a message of the wrong shape). */
const FULL_STATUS = (station: string) => ({
  station, students: [], batch: "", exercise: "", time: 0, running: true, hdg: 0, spd: 0, ordC: 0, ordS: 0, rangeNm: 6, tracks: 0, alarms: [], answered: "",
  scenario: "", joint: false, own: { e: 0, n: 0, cog: 0, sog: 0 }, tg: [], at: 0,
});

describe("classroom link while the server is out of reach", () => {
  it("keeps records and sends them, oldest first and the latest copy of each, when the server answers again", async () => {
    const srv = fakeServer();
    vi.stubGlobal("fetch", srv.fetchMock);
    const link = new Link();
    const l = link as unknown as { http: boolean; poll: () => Promise<void>; fails: number };
    l.http = true;
    srv.setUp(false);
    // Three failures in a row and the server counts as out of reach.
    for (let i = 0; i < 3; i++) await l.poll();
    expect(l.fails).toBeGreaterThanOrEqual(3);
    link.sendRecord(rec("A") as never);
    link.sendStatus({ station: "S1" } as never);
    link.sendRecord(rec("B") as never);
    link.sendRecord(rec("A", 99) as never); // a newer copy of A replaces the kept one
    link.sendCommand({ to: "all", cmd: "pause" });
    await flushPromises();
    expect(srv.posted).toEqual([]);
    expect(link.waiting).toBe(2);
    // Back again: the next poll (after the retry wait) sends what was kept.
    srv.setUp(true);
    (link as unknown as { lastTry: number }).lastTry = 0;
    await l.poll();
    await flushPromises();
    await flushPromises();
    expect(srv.posted.map((m) => `${m.kind}:${m.record?.id}`)).toEqual(["record:B", "record:A"]);
    expect(link.waiting).toBe(0);
  });

  it("keeps a record whose sending failed, and never more than MAX_QUEUED messages", async () => {
    const srv = fakeServer();
    vi.stubGlobal("fetch", srv.fetchMock);
    const link = new Link();
    (link as unknown as { http: boolean }).http = true;
    srv.setUp(false);
    link.sendRecord(rec("C") as never);
    await flushPromises();
    await flushPromises();
    expect(link.waiting).toBe(1);
    for (let i = 0; i < MAX_QUEUED + 10; i++) link.sendRecord(rec(`R${i}`) as never);
    await flushPromises();
    expect(link.waiting).toBe(MAX_QUEUED);
  });
});

describe("first contact with the classroom server", () => {
  it("skips commands sent before this page opened, and carries out those sent after (server clock only)", async () => {
    const serverNow = 5_000_000; // the server's clock, unrelated to this computer's
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        seq: 3,
        now: serverNow,
        messages: [
          { kind: "command", command: { to: "all", cmd: "pause" }, serverAt: serverNow - 60_000 }, // a minute before the page opened
          { kind: "command", command: { to: "all", cmd: "run" }, serverAt: serverNow - 100 }, // just now: this page's
          { kind: "status", status: FULL_STATUS("S9"), serverAt: serverNow - 60_000 }, // not a command: always taken
        ],
      }),
    })));
    const link = new Link();
    const l = link as unknown as { http: boolean; poll: () => Promise<void> };
    l.http = true;
    const cmds: string[] = [];
    const statuses: string[] = [];
    link.onCommand = (c) => cmds.push(c.cmd);
    link.addStatusListener((s) => statuses.push(s.station));
    await l.poll();
    expect(cmds).toEqual(["run"]);
    expect(statuses).toEqual(["S9"]);
  });

  it("keeps the old rule (skip every waiting command) with a server that sends no time", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ seq: 1, messages: [{ kind: "command", command: { to: "all", cmd: "run" } }] }) })));
    const link = new Link();
    (link as unknown as { http: boolean }).http = true;
    const cmds: string[] = [];
    link.onCommand = (c) => cmds.push(c.cmd);
    await (link as unknown as { poll: () => Promise<void> }).poll();
    expect(cmds).toEqual([]);
  });
});
