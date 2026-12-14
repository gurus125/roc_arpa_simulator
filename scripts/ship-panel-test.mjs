// Control box test: opens the built simulator in a headless browser with a simulated USB game controller (the
// browser's getGamepads is replaced), learns every ship control through SETTINGS as a technician would, then works
// each one and checks what the ship does. Also checks that the radar panel leaves the ship unit's inputs alone.
// Run with `npm run test:boxes` after `npm run build`. Needs Playwright with Chromium.
//
// A simulated box shows that the simulator reads a game controller as the browser reports it. It cannot show that
// a real box works with a real browser on a real PC: that is checked on the hardware (Windows test sheet, Part H).
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const { chromium } = await import("playwright");
const html = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist", "radar-simulator.html")).href;
const fails = [];
const check = (name, ok, detail = "") => {
  if (!ok) fails.push(`${name} ${detail}`);
  console.log(`${ok ? "ok  " : "FAIL"} ${name} ${ok ? "" : detail}`);
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
// The simulated boxes: the page reads them through navigator.getGamepads, as it reads a real one.
await ctx.addInitScript(() => {
  const pads = [];
  const w = window;
  w.__pads = pads;
  w.__addPad = (id, index, axes, buttons) => {
    pads[index] = { id, index, connected: true, mapping: "", timestamp: 0, axes: Array(axes).fill(0), buttons: Array.from({ length: buttons }, () => ({ pressed: false, touched: false, value: 0 })) };
  };
  Object.defineProperty(Navigator.prototype, "getGamepads", { configurable: true, value: () => pads.map((p) => p ?? null) });
});
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
await p.goto(html);
await p.getByText("Free practice without names").click();
await p.waitForTimeout(300);

const SHIP = "Test ship control unit (Vendor: 1234 Product: 5678)";
const axis = (i, v) => p.evaluate(([i, v]) => (window.__pads[0].axes[i] = v), [i, v]);
const button = (i, on) => p.evaluate(([i, on]) => (window.__pads[0].buttons[i].pressed = on), [i, on]);
const tap = async (i, ms = 60) => {
  await button(i, true);
  await p.waitForTimeout(ms);
  await button(i, false);
  await p.waitForTimeout(60);
};
const orders = () => p.evaluate(() => window.__simTest.ownOrders());
const text = (sel) => p.$eval(sel, (e) => e.textContent.replace(/\s+/g, " ").trim());
const menuOpen = () => p.evaluate(() => document.body.classList.contains("menu-open"));
const openSettings = async () => {
  if (!(await menuOpen())) await p.click("#menuKey");
  await p.click("#cMenu button[data-key=set]");
  await p.waitForTimeout(300);
};
const closeMenu = async () => {
  if (await menuOpen()) await p.click("#menuClose");
  await p.waitForTimeout(200);
};
const learn = async (id) => {
  await p.click(`button[data-sp-learn="${id}"]`);
  await p.waitForTimeout(80);
};
const record = async () => {
  await p.click("#spRecord");
  await p.waitForTimeout(60);
};

await p.evaluate((id) => window.__addPad(id, 0, 8, 32), SHIP);
await p.waitForTimeout(200);
await openSettings();

// Before anything is learnt, the radar panel takes the box as its own (as before).
check("radar panel finds the box", (await text("#pnPad")).includes(SHIP));
check("ship unit lists the box", (await text("#spPads")).includes("8 axes, 32 buttons"));

// ---- learn the wheel on axis 3 (index 2): amidships, hard to port, hard to starboard.
const ftc0 = await p.$eval("#ftc", (e) => e.value);
await learn("wheel");
check("learning shows the first step", (await text("#spStep")).includes("step 1 of 3"));
await axis(2, 0.0);
await record();
await axis(2, -0.95);
await p.waitForTimeout(60);
await record();
await axis(2, 0.97);
await p.waitForTimeout(60);
await record();
check("wheel learnt on axis 3", (await text("#spMsg")).includes("learnt as axis 3"), await text("#spMsg"));
check("the radar's rain clutter (axis 3 of a radar box) did not move while learning", (await p.$eval("#ftc", (e) => e.value)) === ftc0);
check("radar panel now leaves the ship unit alone", (await text("#pnPad")).includes("the box connected is the ship control unit"), await text("#pnPad"));
await axis(2, 0.485); // (0.485 - 0) / 0.97 = half of starboard: 17.5, rounded away from amidships
await p.waitForTimeout(250);
check("'Now' shows the wheel's angle", (await text('td[data-now="wheel"]')) === "starboard 18°", await text('td[data-now="wheel"]'));

// ---- learn the telegraph on axis 2 (index 1): a reading at each of the ten positions.
const TEL = [-0.9, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3, 0.5, 0.7, 0.9];
await learn("telegraph");
for (const v of TEL) {
  await axis(1, v);
  await p.waitForTimeout(40);
  await record();
}
check("telegraph learnt on axis 2", (await text("#spMsg")).includes("learnt as axis 2"), await text("#spMsg"));
await axis(1, 0.1); // D.SLOW
await p.waitForTimeout(250);
check("'Now' shows the telegraph position", (await text('td[data-now="telegraph"]')) === "D.SLOW", await text('td[data-now="telegraph"]'));

// ---- the steering selector on button 4 (index 3): released at AUTO, pressed at HAND.
await learn("mode");
await button(3, false);
await p.waitForTimeout(40);
await record();
await button(3, true);
await p.waitForTimeout(40);
await record();
check("selector learnt", (await text("#spMsg")).includes("button 4") && (await text("#spMsg")).includes("pressed = HAND"), await text("#spMsg"));
await button(3, false);
await p.waitForTimeout(60);

// ---- push buttons, each learnt by pressing it once.
const BTN = { courseUp: 5, courseDown: 6, courseSet: 7, whistle: 8, pump2: 9, stop: 10 };
for (const [id, b] of Object.entries(BTN)) {
  await learn(id);
  await tap(b);
  check(`${id} learnt on button ${b + 1}`, (await text("#spMsg")).includes(`learnt as button ${b + 1}`), await text("#spMsg"));
}
// One button never works two controls.
await learn("pump2");
await tap(BTN.stop);
check("a button learnt for a second control is taken from the first", (await text("#spMsg")).includes("Emergency stop of the exercise"), await text("#spMsg"));
await learn("stop");
await tap(BTN.stop);
await learn("pump2");
await tap(BTN.pump2);
check("learnt rows", (await p.$$eval("#spRows button[data-sp-forget]", (b) => b.length)) === 9);
const wheelCell = await p.$eval('#spRows td[data-as="wheel"]', (e) => ({ text: e.textContent, title: e.title }));
check("the table names the wheel's input and box shortly, the box's name on hover", wheelCell.text === "axis 3, box 1" && wheelCell.title.startsWith("axis 3 of \""), JSON.stringify(wheelCell));

// ---- working the ship.
await closeMenu();
// Telegraph: the lever takes over when it moves.
await axis(1, 0.5); // HALF
await p.waitForTimeout(150);
let o = await orders();
const half = await p.$eval('#telegraph button.on', (e) => e.dataset.k).catch(() => "");
check("telegraph lever to HALF gives HALF on the telegraph", half === "HF", half);
await axis(1, -0.1); // STOP
await p.waitForTimeout(150);
o = await orders();
check("telegraph lever to STOP gives no engine order", o.speed === 0, String(o.speed));
await axis(1, -0.3); // DS AST
await p.waitForTimeout(150);
o = await orders();
check("telegraph lever to DS AST gives an astern order", o.speed < 0, String(o.speed));
await axis(1, 0.7); // FULL
await p.waitForTimeout(150);

// Selector to HAND: hand steering, and the rudder goes at once to the wheel's angle (starboard 18).
await button(3, true);
await p.waitForTimeout(150);
o = await orders();
check("selector to HAND gives hand steering", o.steering === "hand", String(o.steering));
check("on going to HAND the rudder order is the wheel's angle", o.rudderOrder === 18, String(o.rudderOrder));
await axis(2, -0.95);
await p.waitForTimeout(150);
o = await orders();
check("wheel hard to port gives port 35", o.rudderOrder === -35, String(o.rudderOrder));
await axis(2, 0.0);
await p.waitForTimeout(150);
o = await orders();
check("wheel amidships gives 0", o.rudderOrder === 0, String(o.rudderOrder));
// The screen keys still work until the wheel moves again.
await p.evaluate(() => document.querySelector('#helmScale button[data-v="10"]').click());
await p.waitForTimeout(150);
check("a screen key works while the wheel is still", (await orders()).rudderOrder === 10);
await axis(2, 0.1); // 35 x 0.1 / 0.97 = 3.6 -> 4
await p.waitForTimeout(150);
check("the wheel takes over again when it moves", (await orders()).rudderOrder === 4, String((await orders()).rudderOrder));
// The course knob does nothing in hand steering.
const c0 = (await orders()).course;
await tap(BTN.courseUp);
check("course knob does nothing in hand steering", (await p.$eval("#apPreset", (e) => e.hidden)) === true);
// Selector back to AUTO.
await button(3, false);
await p.waitForTimeout(150);
o = await orders();
check("selector to AUTO gives the autopilot", o.steering === "auto", String(o.steering));
// Course knob: three clicks to starboard set a course; the push steers it.
const start = (await orders()).course;
for (let i = 0; i < 3; i++) await tap(BTN.courseUp);
check("knob clicks set a course, shown, not yet steered", (await p.$eval("#apPreset", (e) => !e.hidden && e.textContent)) === `Course knob: ${String((start + 3) % 360).padStart(3, "0")}° set. Push the knob to steer it.` && (await orders()).course === start,
  await p.$eval("#apPreset", (e) => e.textContent));
await tap(BTN.courseDown);
await tap(BTN.courseSet);
o = await orders();
check("the push steers the course set (3 to starboard, 1 back)", o.course === (start + 2) % 360, `${start} -> ${o.course}`);
check("the course set is no longer shown after the push", await p.$eval("#apPreset", (e) => e.hidden));
void c0;

// Pump 2.
const pumps0 = (await orders()).pumps;
await tap(BTN.pump2);
check("pump 2 button starts the second pump", (await orders()).pumps === (pumps0 === 2 ? 1 : 2), String((await orders()).pumps));
await tap(BTN.pump2);
check("and stops it again", (await orders()).pumps === pumps0);

// Whistle: two short blasts, then the signal is read 3 s after the last one.
await button(BTN.whistle, true);
await p.waitForTimeout(1000);
await button(BTN.whistle, false);
await p.waitForTimeout(700);
await button(BTN.whistle, true);
await p.waitForTimeout(1000);
await button(BTN.whistle, false);
await p.waitForTimeout(3400);
const wm = await text("#whistleMsg");
check("two short blasts on the whistle key are read as the port signal", wm.startsWith("Whistle key: 2 short blasts") && wm.includes("altering my course to port"), wm);

// In an exercise, the blasts are written in the record like a signal key (exercise 32 marks the doubt signal).
await p.evaluate(() => window.__simTest.startExercise("arpa-32"));
await p.waitForTimeout(400);
for (let i = 0; i < 5; i++) {
  await button(BTN.whistle, true);
  await p.waitForTimeout(450);
  await button(BTN.whistle, false);
  await p.waitForTimeout(350);
}
await p.waitForTimeout(3300);
const notes = (await orders()).notes;
check("five short blasts in an exercise are written in the record as the doubt signal", notes.some((n) => n.startsWith("Sound signal (whistle key): 5 short blasts") && n.includes("In doubt")), notes.slice(-3).join(" | "));

// Emergency stop. An exercise starts paused, for the briefing: run it first.
if (!(await orders()).running) await p.evaluate(() => document.getElementById("run").click());
await p.waitForTimeout(200);
check("the exercise is running", (await orders()).running === true);
await tap(BTN.stop);
check("emergency stop stops the exercise", (await orders()).running === false);
check("and the Run key says so", (await text("#run")) === "Run");
check("and the record says so", (await orders()).notes.includes("Exercise stopped with the emergency stop key."));

// ---- the radar's knobs on the same box: the radar then uses the inputs no ship control uses.
await openSettings();
await p.click("#spShared");
await p.waitForTimeout(150);
check("radar panel uses the shared box", (await text("#pnPad")).includes(SHIP), await text("#pnPad"));
const gain0 = Number(await p.$eval("#gain", (e) => e.value));
await axis(0, 0.6); // axis 1 is gain on a radar box: free here
await p.waitForTimeout(150);
check("gain knob (axis 1, not a ship control) works the gain", Number(await p.$eval("#gain", (e) => e.value)) === 80 && gain0 !== 80, String(await p.$eval("#gain", (e) => e.value)));
const ftc1 = await p.$eval("#ftc", (e) => e.value);
await axis(2, 0.6); // the wheel's axis: never rain clutter
await p.waitForTimeout(150);
check("the wheel's axis does not work the rain clutter", (await p.$eval("#ftc", (e) => e.value)) === ftc1);

// ---- what is learnt is kept in this browser.
await p.reload();
await p.getByText("Free practice without names").click();
await p.waitForTimeout(300);
await p.evaluate((id) => window.__addPad(id, 0, 8, 32), SHIP);
await openSettings();
check("learnt controls are kept after a reload", (await p.$$eval("#spRows button[data-sp-forget]", (b) => b.length)) === 9);
check("and the shared-box choice", await p.$eval("#spShared", (e) => e.checked));

// ---- a box that acts as a keyboard: a key set for the knob works the same way.
await p.click('#pnKeys button[data-pn="courseUp"]');
await p.keyboard.press("KeyK");
await p.waitForTimeout(100);
await closeMenu();
const k0 = (await orders()).course;
await p.keyboard.press("KeyK");
await p.keyboard.press("KeyK");
await p.waitForTimeout(100);
check("a key set for the knob sets a course too", (await p.$eval("#apPreset", (e) => e.textContent)).includes(`${String((k0 + 2) % 360).padStart(3, "0")}°`), await p.$eval("#apPreset", (e) => e.textContent));

check("no page errors", errs.length === 0, errs.join(" | "));
await browser.close();
if (fails.length) {
  console.log(`\n${fails.length} failed:\n  ${fails.join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll control box checks passed.");
