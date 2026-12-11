// Promotional demo video of the ROC / ARPA radar simulator, recorded from the real application.
//
//   node scripts/promo/make-promo-video.mjs [--contact "text"] [--out file.mp4] [--work folder] [--keep-frames]
//
// Opens the built page (dist/radar-simulator.html; built first with `npm run build` if it is missing) in a headless
// Chromium at 1920x1080, works it as a person would (a drawn pointer moves to every control before it is clicked),
// and records it with the Chrome DevTools screencast. Captions, the title card and the end card are drawn over
// the page while it is recorded (lib/overlay.mjs); the frames become an H.264 video with ffmpeg (lib/recorder.mjs).
// Besides the video it writes poster.png (one strong frame) and contact-sheet.png (one frame of each scene) beside it.
//
//   --contact  the contact line of the end card (default "[Your contact details]"); "\n" in it starts a new line
//   --out      the video (default release/promo/roc-arpa-simulator-demo-1080p.mp4)
//   --work     folder for the frames (default: roc-arpa-promo in the system's temporary folder)
//   --keep-frames  keep the frames after the video is made
//
// Needs Playwright with Chromium (import "playwright", or set PLAYWRIGHT_MODULE to its index.mjs) and ffmpeg.
// Nothing in the simulator is changed: what is seen is done with the page's own controls. Off camera the script
// also sets controls directly and uses the page's test hooks (window.__simTest: where a target's echo is, own
// ship placed nearer the Mumbai coast, the exercise clock, the exercises of two more trainees' displays).
// Everything runs in one browser, so the displays and the instructor station link through the same-computer
// channel, as tabs of one browser do; no classroom server is needed. The video shows a training simulator: its
// captions make no claim of approval, and the page's own "not type approved, not for navigation" line stays in view.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { overlayInit, PROMO_COLOURS } from "./lib/overlay.mjs";
import { Recorder, encode, grab, probe, run } from "./lib/recorder.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// ------------------------------------------------------------------ options
function options(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      if (i + 1 >= argv.length) throw new Error(`${a} needs a value`);
      return argv[++i];
    };
    if (a === "--contact") o.contact = val();
    else if (a.startsWith("--contact=")) o.contact = a.slice(10);
    else if (a === "--out") o.out = val();
    else if (a.startsWith("--out=")) o.out = a.slice(6);
    else if (a === "--work") o.work = val();
    else if (a.startsWith("--work=")) o.work = a.slice(7);
    else if (a === "--keep-frames") o.keep = true;
    else if (a === "--help" || a === "-h") o.help = true;
    else throw new Error(`unknown option ${a} (see --help)`);
  }
  return o;
}
let opt;
try {
  opt = options(process.argv.slice(2));
} catch (e) {
  console.error(String(e.message));
  process.exit(2);
}
if (opt.help) {
  console.log('node scripts/promo/make-promo-video.mjs [--contact "text"] [--out file.mp4] [--work folder] [--keep-frames]');
  process.exit(0);
}
const OUT = path.resolve(opt.out ?? path.join(ROOT, "release", "promo", "roc-arpa-simulator-demo-1080p.mp4"));
const OUT_DIR = path.dirname(OUT);
const WORK = path.resolve(opt.work ?? path.join(os.tmpdir(), "roc-arpa-promo"));
const FRAMES = path.join(WORK, "frames");
const CONTACT = (opt.contact ?? "").replace(/\\n/g, "\n").trim() || "[Your contact details]";
const DIST = path.join(ROOT, "dist", "radar-simulator.html");
const PAGE = pathToFileURL(DIST).href;
const VIEW = { width: 1920, height: 1080 };
/** Frame interval of the pages not being recorded (ms): enough for their live pictures at the station. */
const BG_RAF_MS = 100;
/** Caption and card font: DejaVu Sans is the font that is sure to be there; the same everywhere in the video. */
const FONT = '"DejaVu Sans", "Inter", "Segoe UI", sans-serif';

const t00 = Date.now();
const log = (s) => console.log(`${((Date.now() - t00) / 1000).toFixed(1).padStart(6)}  ${s}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ the page, Playwright, ffmpeg
if (!fs.existsSync(DIST)) {
  log("dist/radar-simulator.html is missing: npm run build");
  execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "build"], { cwd: ROOT, stdio: "inherit" });
}
const buildInfo = (() => {
  const m = /<script id="build-info" type="application\/json">([^<]*)<\/script>/.exec(fs.readFileSync(DIST, "utf8"));
  try {
    return m ? JSON.parse(m[1]) : null;
  } catch {
    return null;
  }
})();
log(`page: ${path.relative(ROOT, DIST)}, version ${buildInfo?.version ?? "?"} (${buildInfo?.commit ?? "?"})`);

async function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_MODULE, "playwright", "/opt/node22/lib/node_modules/playwright/index.mjs"].filter(Boolean);
  for (const t of tries) {
    try {
      const m = await import(t.startsWith("/") || /^[A-Za-z]:\\/.test(t) ? pathToFileURL(t).href : t);
      const pw = m.chromium ? m : m.default;
      if (pw?.chromium) return pw;
    } catch {
      // try the next one
    }
  }
  throw new Error("Playwright was not found: install it (npm i -D playwright; npx playwright install chromium) or set PLAYWRIGHT_MODULE");
}
await run("ffmpeg", ["-hide_banner", "-version"]).catch(() => {
  throw new Error("ffmpeg was not found on the PATH");
});
const { chromium } = await loadPlaywright();

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(WORK, { recursive: true });

// ------------------------------------------------------------------ browser and pages
const browser = await chromium.launch({ args: ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--autoplay-policy=no-user-gesture-required"] });
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await ctx.addInitScript(overlayInit, { font: FONT, colours: PROMO_COLOURS });
const pageErrors = [];

async function openPage(hash = "", viewport = null, name = hash || "display") {
  const p = await ctx.newPage();
  if (viewport) await p.setViewportSize(viewport);
  p.on("pageerror", (e) => {
    pageErrors.push(`${name}: ${e.message}`);
    log(`PAGE ERROR (${name}): ${e.message}`);
  });
  p.on("console", (m) => {
    if (m.type() === "error") log(`console error (${name}): ${m.text()}`);
  });
  p.on("dialog", (d) => d.accept().catch(() => {}));
  await p.goto(PAGE + hash);
  await p.waitForFunction(() => window.__promo && window.__promo.ready() && window.__simTest, null, { timeout: 20000 });
  return p;
}
/** Set a control by its id, as a choice in a menu would (used only off camera). */
const setVal = (p, id, v) => p.evaluate(([i, x]) => {
  const e = document.getElementById(i);
  if (!e) throw new Error(`no element #${i}`);
  if (e.type === "checkbox") e.checked = !!x;
  else e.value = x;
  e.dispatchEvent(new Event("input", { bubbles: true }));
  e.dispatchEvent(new Event("change", { bubbles: true }));
}, [id, v]);
const T = (p, fn, ...a) => p.evaluate(([f, args]) => window.__simTest[f](...args), [fn, a]);
const throttle = (p, ms) => p.evaluate((d) => { window.__promoRafMs = d; }, ms);
const caption = (p, head, sub = "", where = "bottom", solid = false) => p.evaluate(([h, s, w, o]) => window.__promo.caption(h, s, w, o), [head, sub, where, solid]);
const hideCaption = (p) => p.evaluate(() => window.__promo.hideCaption());
/**
 * Where an element is on the screen. Some panels rebuild their rows on every update (the trial table, the
 * target list), so a row found a moment ago can be gone by the time it is measured: look again for a while
 * before giving up.
 */
const box = async (p, sel, ms = 4000) => {
  const end = Date.now() + ms;
  for (;;) {
    const e = await p.$(sel);
    const b = e ? await e.boundingBox().catch(() => null) : null;
    if (b) return b;
    if (Date.now() > end) throw new Error(`not on the screen: ${sel}`);
    await sleep(50);
  }
};
const simTime = (p) => T(p, "time");
const waitFor = (p, fn, arg, ms = 30000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 50 });

// ------------------------------------------------------------------ the pointer: moved like a hand, then clicked
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
class Hand {
  constructor(page) {
    this.p = page;
    this.x = 960;
    this.y = 560;
    this.bend = 1;
  }
  async show(on = true) {
    await this.p.evaluate((s) => window.__promo.pointer(s), on);
  }
  async jump(x, y) {
    this.x = x;
    this.y = y;
    await this.p.mouse.move(x, y);
  }
  /**
   * Glide to a point along a gentle curve. The position follows the clock, not a count of steps, so a move
   * takes the time asked for however long each mouse event takes to reach a busy page.
   */
  async move(x, y, ms) {
    const x0 = this.x;
    const y0 = this.y;
    const d = Math.hypot(x - x0, y - y0);
    if (d < 1) return;
    ms ??= Math.min(880, Math.max(320, 250 + d * 0.42));
    this.bend = -this.bend;
    const cx = (x0 + x) / 2 + ((-(y - y0)) / d) * d * 0.1 * this.bend;
    const cy = (y0 + y) / 2 + ((x - x0) / d) * d * 0.1 * this.bend;
    const tStart = Date.now();
    for (;;) {
      const t = Date.now() - tStart;
      const k = ease(Math.min(1, t / ms));
      const px = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x;
      const py = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * cy + k * k * y;
      await this.p.mouse.move(px, py);
      if (t >= ms) break;
      const left = 15 - (Date.now() - tStart - t);
      if (left > 0) await sleep(left);
    }
    this.x = x;
    this.y = y;
  }
  async click(x, y, { ms, settle = 70, hold = 80 } = {}) {
    await this.move(x, y, ms);
    await sleep(settle);
    await this.p.mouse.down();
    await sleep(hold);
    await this.p.mouse.up();
  }
  async clickSel(sel, { fx = 0.5, fy = 0.5, ...o } = {}) {
    const b = await box(this.p, sel);
    await this.click(b.x + b.width * fx, b.y + b.height * fy, o);
  }
  async moveSel(sel, { fx = 0.5, fy = 0.5, ms } = {}) {
    const b = await box(this.p, sel);
    await this.move(b.x + b.width * fx, b.y + b.height * fy, ms);
  }
  /** Press, drag in a straight line, release (a slider). */
  async drag(x0, y0, x1, y1, ms = 1100) {
    await this.move(x0, y0);
    await sleep(80);
    await this.p.mouse.down();
    await sleep(70);
    const tStart = Date.now();
    for (;;) {
      const t = Date.now() - tStart;
      const k = ease(Math.min(1, t / ms));
      await this.p.mouse.move(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
      if (t >= ms) break;
      const left = 15 - (Date.now() - tStart - t);
      if (left > 0) await sleep(left);
    }
    this.x = x1;
    this.y = y1;
    await sleep(60);
    await this.p.mouse.up();
  }
  /** Click into a box, select what is there and type a new value, key by key. */
  async typeInto(sel, text) {
    await this.clickSel(sel, { fx: 0.3 });
    await sleep(80);
    await this.p.keyboard.press("Control+A");
    await this.p.keyboard.type(text, { delay: 70 });
  }
}

// ------------------------------------------------------------------ recording
const rec = new Recorder({ dir: FRAMES, quality: 90, log });
/** Wait until the video has reached this time (seconds); used only while recording is visible. */
async function until(t) {
  for (;;) {
    const left = t - rec.time();
    if (left <= 0.004) return;
    await sleep(Math.min(40, left * 1000));
  }
}
const scenes = [];
let scene = null;
function startScene(n, title, captionText) {
  scene = { n, title, caption: captionText, start: rec.time(), hero: null, end: null };
  scenes.push(scene);
  log(`scene ${n}: ${title} at ${scene.start.toFixed(2)} s`);
  return scene.start;
}
const hero = () => {
  scene.hero = rec.time();
};
const endScene = () => {
  scene.end = rec.time();
};

/**
 * Cross-fade to the next moment, on the same page or another one: the last frame recorded is laid over the
 * page that comes next, everything is set up off camera, and the still picture then fades into the live page
 * (or, with `dip`, through the navy of the panels, which reads better between two different pages).
 */
async function crossfade(from, getTo, { prepare, setup, ms = 750, badge = null, dip = false } = {}) {
  rec.hide();
  await sleep(180);
  const url = rec.lastFrameUrl();
  if (prepare) await prepare();
  const to = typeof getTo === "function" ? getTo() : getTo;
  if (to !== from) await throttle(to, 0);
  await to.evaluate((u) => window.__promo.freeze(u), url);
  if (setup) await setup(to);
  if (to !== from) {
    await rec.attach(to);
    await throttle(from, BG_RAF_MS);
    await rec.firstFrame();
  }
  await sleep(150);
  rec.show();
  if (badge) await to.evaluate((b) => window.__promo.badge(b), badge);
  if (dip) await to.evaluate(() => window.__promo.dip());
  else await to.evaluate((m) => window.__promo.unfreeze(m), ms);
  return to;
}

// ------------------------------------------------------------------ cards
const TITLE_CARD = {
  kind: "title",
  over: "Training simulator",
  titleLines: ["ROC / ARPA", "Radar Simulator"],
  subtitle: "Radar and ARPA training on ordinary PCs",
  foot: "Training simulator · not type approved · not for navigation",
};
const END_CARD = {
  kind: "end",
  title: "ROC / ARPA Radar Simulator",
  lines: [
    "33 marked exercises + 6 ROC exercises",
    "Mapped to STCW Table A-II/1 and IMO Model Course 1.07",
    "Runs in a web browser on standard PCs",
    "Instructor station, classroom server, records you can check",
  ],
  contact: CONTACT,
  foot: "Training simulator · not type approved · not for navigation",
  stepMs: 230,
  firstMs: 300,
};

// ================================================================== the storyboard
log("opening the trainee's display");
const M = await openPage("", null, "display 1");
await M.fill("#lgS0", "Trainee 1");
await M.click("#lgStart");
await sleep(300);
const hM = new Hand(M);
await hM.jump(215, 400);
// Scene 1 is set up behind the title card: the approaches to Mumbai, own ship 8 NM in from the scenario's start.
await setVal(M, "scenario", "8");
await setVal(M, "range", "24");
await T(M, "placeOwn", 8, 0, 80);
await M.evaluate(() => window.__promo.card({ kind: "title" }, true)); // the card's background only, for now
await sleep(3500);

log("recording");
await rec.attach(M);
await rec.firstFrame();

// ---------------------------------------------------------------- 0. title card
{
  const s = startScene(0, "Title card", "ROC / ARPA Radar Simulator — Radar and ARPA training on ordinary PCs");
  await throttle(M, BG_RAF_MS); // the display under the card draws fewer frames while it cannot be seen
  await sleep(150);
  await M.evaluate((c) => window.__promo.card(c, true), TITLE_CARD);
  await until(s + 2.4);
  hero();
  await until(s + 3.6);
  await throttle(M, 0);
  await M.evaluate(() => window.__promo.hideCard(900));
  await until(s + 4.5);
  endScene();
}

// ---------------------------------------------------------------- 1. a real coast: Mumbai
{
  const s = startScene(1, "Real coast: approaches to Mumbai", "Real Indian coastlines and terrain: Mumbai, Goa, Kochi, Gulf of Kutch");
  await caption(M, "Real Indian coastlines and terrain", "Mumbai · Goa · Kochi · Gulf of Kutch");
  await until(s + 0.9);
  await hM.jump(1240, 760);
  await hM.show(true);
  await hM.clickSel("#piMapKey");
  await sleep(450);
  await hM.clickSel("#coastOutline");
  await sleep(500);
  await hM.clickSel("#menuClose");
  await sleep(300);
  // Along the coast: the cursor readout gives the real latitude and longitude.
  const c = await box(M, "#ppi");
  await hM.move(c.x + c.width * 0.74, c.y + c.height * 0.36, 1000);
  await until(s + 6.6);
  hero();
  await hM.move(c.x + c.width * 0.76, c.y + c.height * 0.62, 1500);
  await until(s + 8.6);
  await hideCaption(M);
  await hM.show(false);
  await until(s + 9.2);
  endScene();
}

// ---------------------------------------------------------------- 2. the controls: sea clutter and pulse length
await crossfade(M, M, {
  setup: async () => {
    await setVal(M, "coastOutline", false);
    await setVal(M, "scenario", "0"); // Open sea traffic: sea state 3, small craft and a buoy close to the clutter
    await setVal(M, "range", "3");
    await setVal(M, "aisAssoc", "radar"); // a track that is also an AIS target keeps its radar symbol and vector
    await hM.jump(215, 400);
    await sleep(3200);
  },
});
{
  const s = startScene(2, "Controls: sea clutter and pulse length", "Every control changes the picture: gain, clutter, tuning, pulse length");
  await caption(M, "Every control changes the picture", "Gain, clutter, tuning, pulse length");
  await until(s + 0.6);
  await hM.show(true);
  const sea = await box(M, "#stc");
  const y = sea.y + sea.height / 2;
  const at = (v) => sea.x + 9 + (sea.width - 18) * (v / 100);
  // Sea clutter control up: the clutter round own ship goes as the sweep passes over it.
  await hM.drag(at(0), y, at(20), y, 1200);
  await until(s + 4.0);
  hero();
  await until(s + 4.6);
  // A long pulse puts more energy on the sea: more clutter. Back to the pulse the range scale chooses.
  await hM.clickSel('#pulseSeg button[data-v="long"]');
  await until(s + 6.9);
  await hM.clickSel('#pulseSeg button[data-v="auto"]');
  await until(s + 8.3);
  await hideCaption(M);
  endScene();
}

// ---------------------------------------------------------------- 3. ARPA: acquire, then three minutes later
let acqAt = 0;
{
  const s = startScene(3, "ARPA: acquisition, vectors, CPA/TCPA", "ARPA: acquisition, vectors, CPA and TCPA, past positions");
  await sleep(450);
  await caption(M, "ARPA: acquisition and vectors", "CPA and TCPA, past positions");
  await hM.clickSel("#rngUp");
  await sleep(500);
  await hM.clickSel("#rngUp");
  await until(s + 2.3);
  await hM.clickSel("#cmAcq");
  const c = await box(M, "#ppi");
  for (const i of [0, 1, 2, 3]) {
    // Cargo ship A, Tanker B, Ferry C, Fishing boat D: where each echo is now.
    const ts = await T(M, "targetsScreen");
    await hM.click(c.x + ts[i].x, c.y + ts[i].y, { ms: 640 });
    await sleep(180);
  }
  acqAt = await simTime(M);
  await until(s + 6.9);
  // Three minutes of exercise time pass off camera (the ARPA needs them for steady vectors).
  await crossfade(M, M, {
    badge: "3 minutes later",
    setup: async () => {
      await setVal(M, "pastMode", "true");
      await setVal(M, "trails", "true");
      await setVal(M, "vecTimeSel", "12");
      await setVal(M, "speed", "10");
      await waitFor(M, (t) => window.__simTest.time() >= t, acqAt + 195, 60000);
      await setVal(M, "speed", "1");
      await sleep(400);
    },
  });
  await sleep(900);
  await M.evaluate(() => window.__promo.hideBadge());
  await hM.clickSel('#vecSeg button[data-v="true"]');
  await sleep(1700);
  await hM.clickSel('#vecSeg button[data-v="relative"]');
  await sleep(1100);
  // Tanker B in the list of tracked targets: its data in the TARGET DATA panel.
  await hM.clickSel('#tdRows tr[data-id="2"] td', { fx: 0.6 });
  await sleep(900);
  hero();
  await until(s + 14.0);
  await hideCaption(M);
  endScene();
}

// ---------------------------------------------------------------- 4. trial manoeuvre
{
  const s = startScene(4, "Trial manoeuvre", "Trial manoeuvre: test an alteration before making it");
  await sleep(450);
  await caption(M, "Trial manoeuvre", "Test an alteration before making it");
  await hM.clickSel("#menuKey");
  await sleep(350);
  await hM.clickSel('#cMenu button[data-key="trial"]');
  await sleep(350);
  await hM.clickSel("#trialOn");
  await sleep(700);
  await hM.typeInto("#trialCourse", "40");
  await sleep(400);
  const c = await box(M, "#ppi");
  await hM.move(c.x + c.width * 0.62, c.y + c.height * 0.4, 1000);
  await sleep(900);
  // Tanker B's CPA if own ship came round to 040: the trial's table beside the picture.
  await hM.moveSel("#trialRows tr:nth-child(2) td:nth-child(2)", { fx: 0.35, fy: 0.6, ms: 900 });
  await until(s + 6.8);
  hero();
  await until(s + 8.6);
  await hideCaption(M);
  endScene();
}

// ---------------------------------------------------------------- 5. alarms
{
  const s = startScene(5, "Alarms: dangerous target, ALARM ACK", "Alarms and warnings after IMO MSC.302 and IEC 62288");
  await sleep(450);
  await caption(M, "Alarms and warnings", "after IMO MSC.302 and IEC 62288");
  await hM.clickSel("#trialOn");
  await sleep(250);
  await hM.clickSel('#cMenu button[data-key="alarm"]');
  await sleep(300);
  await hM.typeInto("#arpaCpaLim", "0.4");
  await sleep(250);
  await hM.typeInto("#arpaTcpaLim", "25");
  await sleep(500);
  await hM.clickSel("#menuClose");
  await sleep(250);
  await hM.moveSel("#ackKey", { fx: 0.5, fy: 0.5 });
  hero();
  await sleep(1150);
  await hM.clickSel("#ackKey");
  await sleep(750);
  await hM.clickSel("#ackKey");
  await sleep(500);
  await hM.move(hM.x - 40, hM.y - 150, 700);
  await until(s + 8.7);
  await hideCaption(M);
  endScene();
}

// ---------------------------------------------------------------- 6. night palette
{
  const s = startScene(6, "Night palette", "Day and night display palettes");
  await sleep(450);
  await caption(M, "Day and night display palettes", "");
  await hM.clickSel("#nightKey");
  await sleep(500);
  await hM.move(hM.x - 260, hM.y + 120, 900);
  await until(s + 2.9);
  hero();
  await until(s + 3.9);
  await hideCaption(M);
  await hM.show(false);
  await until(s + 4.4);
  endScene();
}

// ---------------------------------------------------------------- 7. the robot student (#demo)
let R = null;
let hR = null;
await crossfade(M, () => R, {
  dip: true,
  prepare: async () => {
    // Back to the day palette (it is kept for the next pages opened), then the robot student's display.
    await M.evaluate(() => document.querySelector('#modeKeys button[data-m="day"]').click());
    R = await openPage("#demo", null, "robot display");
    await R.selectOption("#rbEx", "arpa-1");
    await R.selectOption("#rbLevel", "5");
    await R.selectOption("#rbSpeed", "20");
    if (await R.isChecked("#rbTeach")) await R.uncheck("#rbTeach");
    hR = new Hand(R);
    await hR.jump(760, 600);
    await sleep(3200);
  },
});
{
  const s = startScene(7, "Robot student with TEACH", "Robot student: works the exercises and explains every step");
  // Over the robot bar, whose reason is the same as the one on the card above it: a caption with a solid ground.
  await caption(R, "Robot student", "Works the exercises and explains every step", "bottom", true);
  await until(s + 0.5);
  await hR.show(true);
  await hR.clickSel("#rbTeach");
  await sleep(350);
  await hR.clickSel("#rbStart");
  const nextReady = (title) => waitFor(R, (t) => !document.getElementById("rbNext").disabled && (document.querySelector("#rbCard .rbWhyTitle")?.textContent ?? "") !== t, title, 60000);
  const cardTitle = () => R.evaluate(() => document.querySelector("#rbCard .rbWhyTitle")?.textContent ?? "");
  await nextReady("");
  let t1 = await cardTitle();
  log(`  robot card: ${t1}`);
  await hR.moveSel("#rbCardNext", { ms: 900 });
  await sleep(1300);
  await hR.clickSel("#rbCardNext");
  await nextReady(t1);
  t1 = await cardTitle();
  log(`  robot card: ${t1}`);
  await sleep(1500);
  await hR.clickSel("#rbCardNext");
  await hR.move(hR.x + 160, hR.y + 120, 600);
  await nextReady(t1);
  t1 = await cardTitle();
  log(`  robot card: ${t1}`);
  hero();
  await until(Math.max(rec.time() + 1.8, s + 13.6));
  await hideCaption(R);
  await hR.show(false);
  await sleep(450);
  endScene();
}

// ---------------------------------------------------------------- 8. the instructor station (#instructor), CLASSROOM
let S = null;
let B2 = null;
let B3 = null;
let hS = null;
await crossfade(R, () => S, {
  dip: true,
  prepare: async () => {
    S = await openPage("#instructor", null, "instructor station");
    await S.fill("#stPin", "0000");
    await S.click("#stLoginBtn");
    await sleep(500);
    // The robot carries on by itself to the end of its exercise; its record then goes to the station.
    await R.evaluate(() => {
      const t = document.getElementById("rbTeach");
      if (t.checked) t.click();
      const n = document.getElementById("rbNext");
      if (!n.disabled) n.click();
    });
    // Two more trainees' displays, each with an exercise running.
    const small = { width: 1280, height: 800 };
    const trainee = async (name, ex) => {
      const p = await openPage("", small, name);
      await p.fill("#lgS0", name);
      await p.click("#lgStart");
      await sleep(300);
      await T(p, "startExercise", ex);
      await sleep(600);
      await p.evaluate(() => {
        document.body.classList.remove("menu-open");
        const b = document.getElementById("run");
        if (/run/i.test(b.textContent)) b.click();
        const ban = document.getElementById("banner");
        if (!ban.hidden) ban.click();
      });
      await setVal(p, "speed", "10");
      await throttle(p, BG_RAF_MS);
      return p;
    };
    B2 = await trainee("Trainee 2", "radar-25");
    B3 = await trainee("Trainee 3", "radar-28");
    await throttle(R, BG_RAF_MS);
    await waitFor(R, () => !document.getElementById("rbStart").disabled, null, 180000);
    log("  the robot has finished its exercise");
    await waitFor(S, () => /ARPA 1:/.test(document.getElementById("inRecs")?.textContent ?? ""), null, 30000);
    await waitFor(S, () => document.querySelectorAll("#inStations canvas").length >= 4, null, 30000);
    for (const p of [B2, B3]) await setVal(p, "speed", "1");
    hS = new Hand(S);
    await hS.jump(700, 640);
    await sleep(2500);
  },
});
{
  const s = startScene(8, "Instructor station: CLASSROOM, live pictures, Watch", "Instructor station: every display live; faults, weather and voice messages");
  await caption(S, "Instructor station: every display live", "Faults, weather and voice messages");
  await until(s + 0.6);
  await hS.show(true);
  await hS.move(520, 170, 1000);
  await sleep(700);
  await hS.move(760, 268, 900);
  await until(s + 3.2);
  hero();
  // "Watch" on Trainee 1's card: that display's own radar picture, sent every two seconds.
  const watch = await S.evaluate(() => {
    // A display's card is the largest box round its Watch key that holds no other display's keys.
    for (const b of document.querySelectorAll('#inStations button[data-cmd="watch"]')) {
      for (let e = b.parentElement; e && e.querySelectorAll('button[data-cmd="watch"]').length === 1; e = e.parentElement) {
        if (/^\s*Trainee 1\b/.test(e.innerText ?? "")) {
          const r = b.getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        }
      }
    }
    return null;
  });
  if (!watch) throw new Error("no Watch key for Trainee 1");
  await hS.click(watch.x, watch.y, { ms: 900 });
  await waitFor(S, () => (document.getElementById("watchImg")?.getAttribute("src") ?? "").startsWith("data:image"), null, 15000);
  await sleep(300);
  const top = await S.evaluate(() => {
    const page = document.getElementById("stationPage");
    const w = document.getElementById("watchBox");
    return page.scrollTop + w.getBoundingClientRect().top - 70;
  });
  await hS.move(hS.x + 120, hS.y - 200, 700);
  await S.evaluate((t) => window.__promo.scrollTo("#stationPage", t, 1500), top);
  const img = await box(S, "#watchImg");
  await hS.move(img.x + img.width * 0.58, img.y + img.height * 0.36, 1000);
  await until(s + 10.2);
  // The weather for the displays is set from here too.
  await hS.moveSel("#inWxSend", { fx: 0.55, fy: 0.55, ms: 1200 });
  await until(s + 12.7);
  await hideCaption(S);
  await until(s + 13.2);
  endScene();
}

// ---------------------------------------------------------------- 9. records: marking, replay, report
{
  const s = startScene(9, "Records: replay and automatic marking", "Automatic marking, replay and reports; limits and pass marks set by the institute");
  // The displays' pictures are not seen from here on: they run on, drawing very few frames.
  for (const p of [M, R, B2, B3]) await throttle(p, 1000);
  await caption(S, "Automatic marking, replay and reports", "Limits and pass marks set by the institute");
  await hS.clickSel('#topTabs button[data-st="recs"]', { ms: 900 });
  await S.evaluate(() => { document.getElementById("stationPage").scrollTop = 0; });
  await sleep(350);
  await hS.clickSel('#inRecs button[data-act="open"]', { ms: 900 });
  await waitFor(S, () => !document.getElementById("inRecView").hidden, null, 10000);
  await sleep(300);
  const picTop = await S.evaluate(() => {
    const page = document.getElementById("stationPage");
    return page.scrollTop + document.getElementById("inPic").getBoundingClientRect().top - 84;
  });
  await S.evaluate((t) => window.__promo.scrollTo("#stationPage", t, 1150), picTop);
  // The replay slider to a moment of the exercise: the trainee's radar picture of that moment. Then Play.
  const scrub = await box(S, "#inScrub");
  const sy = scrub.y + scrub.height / 2;
  await hS.drag(scrub.x + 8, sy, scrub.x + 8 + (scrub.width - 16) * 0.72, sy, 950);
  await sleep(400);
  await hS.clickSel("#inPlay", { ms: 750 });
  await sleep(1000);
  const resTop = await S.evaluate(() => {
    const page = document.getElementById("stationPage");
    return page.scrollTop + document.getElementById("inRecResult").getBoundingClientRect().top - 90;
  });
  await S.evaluate((t) => window.__promo.scrollTo("#stationPage", t, 1250), resTop);
  const res = await box(S, "#inRecResult");
  await hS.move(Math.min(1712, res.x + res.width * 0.91), res.y + 66, 900);
  hero();
  await until(Math.max(rec.time() + 1.4, s + 9.0));
  await hideCaption(S);
  await hS.show(false);
  await sleep(450);
  endScene();
}

// ---------------------------------------------------------------- 10. end card
{
  const s = startScene(10, "End card", "ROC / ARPA Radar Simulator — features, contact, not for navigation");
  await S.evaluate((c) => window.__promo.card(c), END_CARD);
  await until(s + 4.8);
  hero();
  await until(s + 7.4);
  endScene();
}
await rec.stop();
log(`recorded ${rec.time(rec.tEnd).toFixed(1)} s of video`);

// ------------------------------------------------------------------ assemble
const list = path.join(FRAMES, "frames.ffconcat");
const info = rec.writeList(list);
log(`${info.frames} frames, ${info.seconds.toFixed(2)} s, longest frame ${(info.longestGap * 1000).toFixed(0)} ms`);
await browser.close();
log(`encoding ${path.relative(ROOT, OUT) || OUT}`);
await encode(list, OUT, { fps: 30, crf: 18, preset: "slow" });
const pr = await probe(OUT);
const vs = pr.streams.find((x) => x.codec_type === "video");
const sizeMB = Number(pr.format.size) / 1e6;
log(`video: ${vs.width}x${vs.height} ${vs.codec_name} ${vs.pix_fmt} ${vs.avg_frame_rate} fps, ${Number(pr.format.duration).toFixed(2)} s, ${sizeMB.toFixed(1)} MB, audio ${pr.streams.some((x) => x.codec_type === "audio") ? "yes" : "none"}`);

// ------------------------------------------------------------------ poster and contact sheet
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const shots = path.join(WORK, "shots");
fs.mkdirSync(shots, { recursive: true });
/** The poster: the trial manoeuvre, the most telling picture of the ARPA. */
const posterScene = scenes.find((x) => x.n === 4);
await grab(OUT, posterScene.hero, path.join(OUT_DIR, "poster.png"));
for (const sc of scenes) await grab(OUT, sc.hero ?? (sc.start + sc.end) / 2, path.join(shots, `scene-${sc.n}.png`), 640);
{
  const esc = (x) => String(x).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const cells = scenes.map((sc) => `<figure><img src="${pathToFileURL(path.join(shots, `scene-${sc.n}.png`)).href}"><figcaption><b>${sc.n}. ${esc(sc.title)}</b><span>${fmt(sc.start)}–${fmt(sc.end)} (${(sc.end - sc.start).toFixed(1)} s) · frame at ${sc.hero.toFixed(1)} s</span><i>${esc(sc.caption)}</i></figcaption></figure>`).join("");
  // The last cell: what was checked, for whoever reviews the video.
  const facts = [
    `${vs.width}×${vs.height}, ${vs.codec_name} ${vs.pix_fmt}, ${vs.avg_frame_rate.replace("/1", "")} fps constant, ${Number(pr.format.duration).toFixed(2)} s, ${sizeMB.toFixed(1)} MB, ${pr.streams.some((x) => x.codec_type === "audio") ? "with sound" : "no sound track"}`,
    `${info.frames} screencast frames (${(info.frames / info.seconds).toFixed(1)} a second on average), each shown for as long as it was on the screen`,
    `Page errors while recording: ${pageErrors.length === 0 ? "none" : pageErrors.length}`,
    `Poster: scene ${posterScene.n} at ${posterScene.hero.toFixed(1)} s`,
    `Recorded from dist/radar-simulator.html: simulator ${buildInfo?.version ?? "?"} (${buildInfo?.commit ?? "?"})`,
    `Again with other contact details: node scripts/promo/make-promo-video.mjs --contact "…"`,
  ];
  const infoCell = `<figure class="info"><b>Checks</b><ul>${facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></figure>`;
  const html = `<!doctype html><meta charset="utf-8"><style>
    body { margin: 0; background: #061329; color: #eaf2ff; font-family: ${FONT}; padding: 28px 30px 30px; width: 2700px; }
    h1 { font-size: 30px; margin: 0 0 6px; } p { margin: 0 0 22px; color: #91a8c5; font-size: 19px; }
    .grid { display: grid; grid-template-columns: repeat(4, 640px); gap: 22px; }
    figure { margin: 0; background: #0a1d3a; border: 1px solid #24466f; border-radius: 8px; overflow: hidden; }
    img { width: 640px; height: 360px; display: block; }
    figcaption { padding: 10px 14px 13px; font-size: 18px; line-height: 1.35; }
    figcaption b { display: block; color: #fff; } figcaption span { display: block; color: #00bfff; font-size: 16px; } figcaption i { display: block; color: #91a8c5; font-size: 15px; font-style: normal; }
    figure.info { padding: 18px 22px; } figure.info b { font-size: 22px; color: #fff; display: block; margin-bottom: 10px; }
    figure.info ul { margin: 0; padding-left: 20px; } figure.info li { font-size: 17px; line-height: 1.45; color: #cfe2f7; margin-bottom: 9px; }
  </style><h1>ROC / ARPA Radar Simulator: promo video, one frame of each scene</h1>
  <p>${esc(path.basename(OUT))} · ${vs.width}×${vs.height} H.264, ${vs.avg_frame_rate.replace("/1", "")} fps, ${Number(pr.format.duration).toFixed(1)} s, ${sizeMB.toFixed(1)} MB · recorded from simulator ${esc(buildInfo?.version ?? "?")} (${esc(buildInfo?.commit ?? "?")}) · contact line: ${esc(CONTACT)}</p>
  <div class="grid">${cells}${infoCell}</div>`;
  const sheetHtml = path.join(shots, "contact-sheet.html");
  fs.writeFileSync(sheetHtml, html);
  const b2 = await chromium.launch();
  const pg = await b2.newPage({ viewport: { width: 2760, height: 800 }, deviceScaleFactor: 1 });
  await pg.goto(pathToFileURL(sheetHtml).href);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(OUT_DIR, "contact-sheet.png"), fullPage: true });
  await b2.close();
}
if (!opt.keep) {
  for (const f of fs.readdirSync(FRAMES)) if (/^f_\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(FRAMES, f));
}

// ------------------------------------------------------------------ report
console.log("\nScenes:");
for (const sc of scenes) console.log(`  ${String(sc.n).padStart(2)}  ${fmt(sc.start)}-${fmt(sc.end)}  ${(sc.end - sc.start).toFixed(1).padStart(5)} s  ${sc.title}`);
console.log(`\nWritten: ${OUT}\n         ${path.join(OUT_DIR, "poster.png")}\n         ${path.join(OUT_DIR, "contact-sheet.png")}`);
fs.writeFileSync(path.join(WORK, "timeline.json"), JSON.stringify({ video: OUT, scenes, marks: rec.marks, probe: pr }, null, 2));
if (pageErrors.length) {
  console.log(`\n${pageErrors.length} page error(s) while recording:`);
  for (const e of pageErrors) console.log(`  ${e}`);
  process.exitCode = 1;
} else console.log("No page errors while recording.");
