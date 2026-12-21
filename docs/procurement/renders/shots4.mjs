import { createRequire } from "node:module";
const require = createRequire("/home/user/roc_arpa_simulator/package.json");
const { chromium } = require("playwright");
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const p = await ctx.newPage();
await p.goto("file:///home/user/roc_arpa_simulator/dist/radar-simulator.html");
await p.getByText("Free practice without names").click();
await p.waitForTimeout(800);
await p.evaluate(() => { const s = document.getElementById("scenario"); s.value = "9"; s.dispatchEvent(new Event("change", { bubbles: true })); });
await p.waitForTimeout(1500);

// Automatic acquisition on, so the screen shows tracked targets with vectors.
await p.evaluate(() => { const c = document.getElementById("arpaAuto"); if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); } });
await p.click("#rngUp");
await p.waitForTimeout(20000);
await p.screenshot({ path: "radar.png" });
await browser.close();
