import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
const require = createRequire("/home/user/roc_arpa_simulator/package.json");
const { chromium } = require("playwright");
const root = process.cwd();
const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };
const srv = createServer((q, r) => { const f = join(root, decodeURIComponent(q.url.split("?")[0])); if (!existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { "content-type": types[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise((r) => srv.listen(8399, r));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const errs = []; page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
for (const s of (process.argv[2] ?? "hero").split(",")) {
  await page.goto(`http://localhost:8399/scene.html?shot=${s}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 120000 });
  await page.screenshot({ path: `shot-${s}.png` });
  console.log("shot", s);
}
console.log("errors", errs.slice(0, 5));
await browser.close(); srv.close();
