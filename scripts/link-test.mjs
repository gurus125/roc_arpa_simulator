// Link test: several displays working together through the classroom server.
// Starts the server, opens the instructor station (/instructor) and four student displays in SEPARATE browser
// profiles (so they can only reach each other through the server, as separate PCs would),
// and checks monitoring, a linked exercise, pause/run, messages and recovery after the
// server is stopped and started again. Run with `npm run test:link` after `npm run build`.
// It runs on one machine: it does not replace a trial on the classroom's own PCs and network.
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { handle, setDataDir, stationKey } from "../server/server.mjs";

// The server's store goes to a folder of its own for the test, never to the project's "data" folder.
const dataDir = mkdtempSync(join(tmpdir(), "radar-sim-link-"));
setDataDir(dataDir);

const { chromium } = await import("playwright");
const PORT = 8137;
const STUDENTS = 4;
const fails = [];
const check = (name, ok, detail = "") => {
  if (!ok) fails.push(`${name} ${detail}`);
  console.log(`${ok ? "ok  " : "FAIL"} ${name} ${ok ? "" : detail}`);
};
const listen = () => new Promise((res) => {
  const s = createServer(handle);
  s.listen(PORT, () => res(s));
});
let server = await listen();
const browser = await chromium.launch();
const open = async (station = false) => {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const p = await ctx.newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/${station ? "instructor" : ""}`);
  if (station) {
    // The instructor station asks for the PIN, then shows its CLASSROOM.
    await p.fill("#stPin", "0000");
    await p.click("#stLoginBtn");
  } else await p.getByText("Free practice without names").click();
  await p.waitForTimeout(200);
  return p;
};
const text = (p, sel) => p.$eval(sel, (e) => e.innerText.replace(/\s+/g, " "));
const key = async (p, k) => {
  // The menu is a drawer: open it first.
  if (!(await p.evaluate(() => document.body.classList.contains("menu-open")))) await p.click("#menuKey");
  await p.click(`#cMenu button[data-key=${k}]`);
  await p.waitForTimeout(300);
};
const until = async (fn, ms = 15000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await fn()) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
};

const instr = await open(true);
const students = [];
for (let i = 0; i < STUDENTS; i++) students.push(await open());
const stations = () => instr.$$eval("#inStations canvas", (c) => c.length);

check("instructor display is linked through the server", (await text(instr, "#inLinkMode")).includes("server"), await text(instr, "#inLinkMode"));
check(`instructor sees all ${STUDENTS} student displays`, await until(async () => (await stations()) === STUDENTS), `${await stations()} seen`);

// A linked exercise: every display loads the scenario and sees the other own ships as targets.
const before = await students[0].evaluate(() => window.__simTest.targetCount());
await instr.click("#inLinked");
const counts = async () => Promise.all(students.map((p) => p.evaluate(() => window.__simTest.targetCount())));
// The station is not a ship: each display sees the other displays' own ships.
check("linked exercise: every student display shows the other own ships as targets", await until(async () => (await counts()).every((n) => n >= before + STUDENTS - 1)), `targets before ${before}, now ${(await counts()).join(",")}`);

// Pause and run all displays.
const running = async () => Promise.all(students.map((p) => text(p, "#run")));
await instr.click("#inAllPause");
check("pause all reaches every student display", await until(async () => (await running()).every((t) => /run/i.test(t))), (await running()).join(","));
await instr.click("#inAllRun");
check("run all reaches every student display", await until(async () => (await running()).every((t) => /pause/i.test(t))), (await running()).join(","));

// A typed message from the instructor.
await instr.fill("#inMsgText", "Reduce to 3 NM range");
await instr.click("#inMsgSend");
const banners = async () => Promise.all(students.map((p) => text(p, "#banner")));
check("instructor's message is shown on every student display", await until(async () => (await banners()).every((t) => t.includes("Reduce to 3 NM range"))), (await banners()).join(" | "));

// The station starts an exercise on every display; a display's finished exercise comes back to the station's records.
await instr.selectOption("#inExSel", "arpa-1");
await instr.click("#inExAll");
const titles = async () => Promise.all(students.map((p) => p.$eval("#exTitle", (e) => e.textContent)));
check("an exercise started from the station runs on every display", await until(async () => (await titles()).every((t) => /^1\. /.test(t))), (await titles()).join(" | "));
await key(students[0], "ex");
await students[0].click("#exFinish");
await instr.click('#topTabs button[data-st="recs"]');
const recs = () => text(instr, "#inRecs");
check("the finished exercise's record reaches the station", await until(async () => /ARPA 1:/.test(await recs())), await recs());
// The record brings what the assessor weighs: the criteria in force on the display, and what it measured.
await instr.click('#inRecs button[data-act="open"]');
const evid = () => text(instr, "#inRecEvid");
check("the record brings the criteria in force and the measured facts through the server", await until(async () => /criteria in force/.test(await evid()) && /Measured/.test(await evid()) && /Range scales used/.test(await evid())), (await evid()).slice(0, 300));
await instr.click('#topTabs button[data-st="class"]');
// Through the server, while the exercise runs: the station adds a target on every display, alters one, and sends random traffic.
{
  const names = async () => Promise.all(students.map((p) => p.evaluate(() => window.__simTest.targets().map((t) => t.name).join(","))));
  await instr.fill("#rtNewName", "Sudden threat");
  await instr.click("#rtAdd");
  check("the station adds a target on every display through the server", await until(async () => (await names()).every((n) => n.includes("Sudden threat"))), (await names()).join(" | "));
  await until(async () => (await instr.$$eval("#rtTg option", (o) => o.length)) > 0);
  const id = Number(await instr.$eval("#rtTg option", (o) => o.value));
  await instr.selectOption("#rtTg", String(id));
  await instr.fill("#rtC", "77");
  await instr.click("#rtAlter");
  const courses = async () => Promise.all(students.map((p) => p.evaluate((i) => window.__simTest.targets().find((t) => t.id === i)?.course ?? -1, id)));
  check("the station alters a target's course on every display through the server", await until(async () => (await courses()).every((c) => c === 77)), (await courses()).join(","));
  await instr.fill("#rgCount", "7");
  await instr.fill("#rgSeed", "555");
  await instr.check("#rgReplace");
  await instr.click("#rgSend");
  const tc = async () => Promise.all(students.map((p) => p.evaluate(() => window.__simTest.targetCount())));
  // Seven new ships in place of the exercise's ships; the other displays' own ships stay as targets.
  check("random traffic with one seed gives every display the same number of ships", await until(async () => (await tc()).every((n) => n === 7 + STUDENTS - 1)), (await tc()).join(","));
  // What the instructor follows: a row for every display, and one display's own radar picture, through the server.
  const rows = async () => instr.$$eval("#classRows tr", (r) => r.length);
  check("the class table has a row for every display", await until(async () => (await rows()) === STUDENTS), String(await rows()));
  await instr.click('#inStations button[data-cmd="watch"]');
  const src = async () => (await instr.$eval("#watchImg", (e) => e.getAttribute("src"))) ?? "";
  check("the live radar picture of a display reaches the station through the server", await until(async () => (await src()).startsWith("data:image/jpeg"), 20000), (await src()).slice(0, 30));
  await instr.click("#watchClose");
  // The checklist shows what a display has measured, through the server.
  await instr.click('#inStations button[data-cmd="obs"]');
  const obs = () => text(instr, "#obsItems");
  check("the measured facts of a display reach the instructor's checklist through the server", await until(async () => /Measured: Range/.test(await obs()), 20000), (await obs()).slice(0, 200));
  await instr.click("#obsClose");
  // The changeover time set at the station reaches every display.
  await instr.click('#topTabs button[data-st="batch"]');
  await instr.fill("#inChange", "3");
  await instr.click("#inBatchSave");
  const change = async () => Promise.all(students.map((p) => p.evaluate(() => window.__simTest.changeover())));
  check("the changeover time set at the station reaches every display", await until(async () => (await change()).every((c) => c === 3), 20000), (await change()).join(","));
  await instr.fill("#inChange", "");
  await instr.click("#inBatchSave");
  await instr.click('#topTabs button[data-st="class"]');
}

// The station keeps its records and its class on the server's disk, once it has the station key.
{
  await instr.click('#topTabs button[data-st="batch"]');
  await instr.fill("#inBatchName", "L1");
  await instr.click("#inBatchAdd");
  await instr.fill("#inStudents", "Asha\nRavi");
  await instr.click("#inBatchSave");
  await instr.click('#topTabs button[data-st="recs"]');
  const sv = (p = instr) => text(p, "#svState");
  check("without the station key the server keeps nothing for the station", await until(async () => /Type the station key/.test(await sv())), await sv());
  await instr.fill("#svKey", "AAAA-AAAA-AAAA-AAAA");
  await instr.click("#svKeySet");
  check("a wrong station key is refused", await until(async () => /does not accept this key/.test(await sv())), await sv());
  await instr.fill("#svKey", stationKey());
  await instr.click("#svKeySet");
  check("with the key, the station's records and class are kept on the server", await until(async () => /Kept on the classroom server: [1-9]\d* exercises? \([1-9]\d* with their replay\)/.test(await sv()), 40000), await sv());
  const h = { "x-station-key": stationKey() };
  const list = await (await fetch(`http://localhost:${PORT}/api/store/history`, { headers: h })).json();
  const state = await (await fetch(`http://localhost:${PORT}/api/store/state`, { headers: h })).json();
  check("the server's disk holds the record with its replay, and the batch", Array.isArray(list) && list.some((e) => /ARPA 1:/.test(e.light.title) && e.replay) && Array.isArray(state.batches) && state.batches.some((b) => b.name === "L1"), `${JSON.stringify(list).slice(0, 120)} ${JSON.stringify(state).slice(0, 120)}`);
  check("nothing of the store is given without the key", (await fetch(`http://localhost:${PORT}/api/store/history`)).status === 401);
  // From now on the link is protected: only the station sends commands; a record goes to the station alone.
  check("once the station has used the key, the classroom link is protected", existsSync(join(dataDir, "link-protected.json")));
  const forged = await students[0].evaluate(() => fetch("/api/post", { method: "POST", headers: { "x-display-token": "d".repeat(32) }, body: JSON.stringify({ kind: "command", command: { to: "all", cmd: "pause" } }) }).then((r) => r.status));
  check("a trainee display cannot send a command to the class", forged === 403, String(forged));
  const seen = await students[1].evaluate(async () => {
    const h = { "x-display-token": "e".repeat(32) };
    const before = (await (await fetch("/api/poll?since=0", { headers: h })).json()).seq;
    await fetch("/api/post", { method: "POST", headers: { "x-display-token": "f".repeat(32) }, body: JSON.stringify({ kind: "record", record: { id: "x", title: "x", students: [] } }) });
    return (await (await fetch(`/api/poll?since=${before}`, { headers: h })).json()).messages.filter((m) => m.kind === "record").length;
  });
  check("a trainee display does not receive another display's record", seen === 0, String(seen));
  // Backups, the first administrator's account, a login, the log and an export, from the station's screen.
  await instr.click("#svMore summary");
  await instr.click("#svBkNow");
  check("the server is backed up from the station", await until(async () => (await instr.$$eval("#svBackups option", (o) => o.length)) > 0), String(await instr.$$eval("#svBackups option", (o) => o.length)));
  await instr.fill("#svNewName", "Rao");
  await instr.selectOption("#svNewRole", "admin");
  await instr.fill("#svNewPass", "longenough1");
  await instr.click("#svAddUser");
  // Made: the station says so, and the accounts are then for an administrator to see (the key no longer is one).
  check("with the key and no administrator yet, the station makes the first administrator's account", await until(async () => /Account added/.test(await text(instr, "#inMsg")) && !(await instr.isVisible("#svUsers"))), `${await text(instr, "#inMsg")} ${await instr.isVisible("#svUsers")}`);
  await instr.fill("#svUser", "Rao");
  await instr.fill("#svPass", "longenough1");
  await instr.click("#svLogin");
  check("the instructor logs in to the server with the account", await until(async () => /Logged in to the server as Rao/.test(await text(instr, "#svWho")) && /Working as Rao \(administrator\)/.test(await sv())), `${await text(instr, "#svWho")} | ${await sv()}`);
  await instr.click("#svMore summary");
  await instr.click("#svMore summary");
  check("the server's log shows the login", await until(async () => /Rao: log in/.test(await text(instr, "#svAudit"))), (await text(instr, "#svAudit")).slice(0, 200));
  check("logged in as the administrator, the station lists the accounts", await until(async () => /Rao\s*Administrator/.test(await text(instr, "#svUsers"))), await text(instr, "#svUsers"));
  const [dl] = await Promise.all([instr.waitForEvent("download"), instr.click("#svExport")]);
  const exported = JSON.parse(readFileSync(await dl.path(), "utf8"));
  check("everything on the server is exported to one file", exported.kind === "radar-sim-classroom" && exported.history.length > 0, `${exported.kind} ${exported.history?.length}`);
  await instr.click("#svLogout");
  check("logged out, the station works with its key again", await until(async () => /Working as the station key/.test(await sv())), await sv());
  // An exercise of last month that only the server still holds (no browser has its replay any more).
  const frame = (t) => ({ t, own: { e: 0, n: t / 300, hdg: 0, spd: 12, ordC: 0, ordS: 12 }, tg: [], tracks: 0, alarms: [] });
  const old = { id: "2026-10-01T09:00:00.000Z-arpa-6", exerciseId: "arpa-6", title: "ARPA 6: Trial manoeuvre", kind: "arpa", students: ["Asha"], batch: "L1", startedIso: "2026-10-01T09:00:00.000Z", simSeconds: 60, names: {}, coasts: [], frames: [frame(0), frame(60)], events: [], result: null, summary: [] };
  await fetch(`http://localhost:${PORT}/api/store/record`, { method: "PUT", headers: h, body: JSON.stringify({ light: { ...old, frames: [] }, sig: "old", full: old }) });
  // A station opened in another browser (as on another PC) takes the class from the server and brings that exercise back with its replay.
  const st2 = await open(true);
  await st2.click('#topTabs button[data-st="recs"]');
  await st2.fill("#svKey", stationKey());
  await st2.click("#svKeySet");
  const ready = await until(async () => (await st2.isVisible("#svRestore")) && (await st2.isVisible("#svOpen")), 40000);
  await st2.click("#svRestore");
  const gotBatch = await until(async () => (await st2.$$eval("#inBatch option", (o) => o.map((x) => x.textContent).join(","))).includes("L1"));
  await st2.selectOption("#svOld", old.id);
  await st2.click("#svOpen");
  const opened = await until(async () => (await st2.isVisible("#inRecView")) && /ARPA 6:/i.test(await text(st2, "#inRecTitle")));
  // Its trainee is now in the second station's list, from the server's records.
  const names = await st2.$$eval("#tfWho option", (o) => o.map((x) => x.textContent).join(","));
  check("a station on another PC takes the class from the server and brings a record back with its replay", ready && gotBatch && opened && names.includes("Asha (L1)"), `${ready} ${gotBatch} ${opened} ${names} ${await sv(st2)}`);
  check("no script errors on the second station", st2.errs.length === 0, st2.errs.join("; "));
  await st2.context().close();
  await instr.click('#topTabs button[data-st="class"]');
}

// The server stops (power cut, cable out) and comes back: the displays find it again by themselves.
// Connections still open are cut at once (waiting for them to end could hang the test).
await new Promise((r) => {
  server.close(r);
  server.closeAllConnections?.();
});
await new Promise((r) => setTimeout(r, 9000));
check("with the server stopped, the display says it is out of reach", (await text(instr, "#inLinkMode")).includes("out of reach"), await text(instr, "#inLinkMode"));
server = await listen();
check("after the server is started again, the instructor display is linked again", await until(async () => /Link: server\./.test(await text(instr, "#inLinkMode")), 30000), await text(instr, "#inLinkMode"));
check("and sees the student displays again", await until(async () => (await stations()) === STUDENTS, 40000), `${await stations()} seen`);
await instr.fill("#inMsgText", "Back on line");
await instr.click("#inMsgSend");
check("messages get through again", await until(async () => (await banners()).every((t) => t.includes("Back on line")), 30000), (await banners()).join(" | "));

// A copy hosted on a web site (as on Vercel) serves the page only: no /api. The station says so plainly.
const pageHtml = readFileSync(new URL("../dist/radar-simulator.html", import.meta.url));
const hosted = createServer((req, res) => {
  const path = new URL(req.url || "/", "http://x").pathname;
  if (path === "/" || path === "/instructor") res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(pageHtml);
  else res.writeHead(404).end("Not found");
});
await new Promise((r) => hosted.listen(PORT + 1, r));
const hctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const hst = await hctx.newPage();
hst.errs = [];
hst.on("pageerror", (e) => hst.errs.push(e.message));
await hst.goto(`http://localhost:${PORT + 1}/instructor`);
await hst.fill("#stPin", "0000");
await hst.click("#stLoginBtn");
check("a hosted copy (no classroom server): the station opens at /instructor and says there is no server", await until(async () => /no classroom server at this address/.test(await text(hst, "#inLinkMode")), 15000), await text(hst, "#inLinkMode"));

for (const p of [instr, ...students, hst]) check("no script errors on a display", p.errs.length === 0, p.errs.join("; "));
await browser.close();
await new Promise((r) => hosted.close(r));
await new Promise((r) => server.close(r));
rmSync(dataDir, { recursive: true, force: true });
console.log(fails.length ? `\n${fails.length} FAILED` : "\nAll link checks passed");
process.exit(fails.length ? 1 : 0);
