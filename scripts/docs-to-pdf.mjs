// Turns the project's Markdown documents into PDFs for sending: npm run docs:pdf [-- file.md ...]
// With no arguments it converts every document in docs/certification, docs/course and docs/legal, and the user
// and instructor manuals. Output: docs/pdf/<folder>/<name>.pdf. Needs Playwright with its Chromium (as the screen
// tests do). Every page carries the document's title, its page number and "training simulator, not type approved".
import { marked } from "marked";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// Placeholders written in the text, such as <name>, <server> or <title>, are words, not HTML. Passed on as tags they
// vanished from the PDF, and a <title> swallowed the rest of the document. So a tag inside a paragraph passes only if
// it is one the documents use for markup; HTML blocks (the room drawing's SVG and styles) pass as they are.
const INLINE_TAGS = new Set(["a", "abbr", "b", "br", "code", "del", "em", "i", "img", "ins", "kbd", "mark", "small", "span", "strong", "sub", "sup", "u", "wbr"]);
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
marked.use({
  renderer: {
    html(html, block) {
      if (block) return false; // the default: as written
      const tag = /^<\/?([A-Za-z][A-Za-z0-9-]*)/.exec(html)?.[1]?.toLowerCase();
      return tag !== undefined && INLINE_TAGS.has(tag) ? false : escapeHtml(html);
    },
  },
});

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_DIRS = ["docs/certification", "docs/course", "docs/legal"];
const DEFAULT_FILES = ["docs/USER-MANUAL.md", "docs/INSTRUCTOR-MANUAL.md", "docs/INSTALL.md"];

const args = process.argv.slice(2);
const files = args.length > 0
  ? args
  : [
      ...DEFAULT_DIRS.flatMap((d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).filter((f) => f.endsWith(".md")).map((f) => `${d}/${f}`) : [])),
      ...DEFAULT_FILES,
    ];

const CSS = `
@page { size: A4; margin: 20mm 17mm 18mm 17mm; }
body { font: 10pt/1.45 "DejaVu Sans", "Segoe UI", Arial, sans-serif; color: #111; }
h1 { font-size: 19pt; color: #0a1d3a; margin: 0 0 10pt; padding-bottom: 5pt; border-bottom: 2px solid #0b7fd0; }
h2 { font-size: 13.5pt; color: #0a1d3a; margin: 16pt 0 6pt; break-after: avoid; }
h3 { font-size: 11pt; color: #0b7fd0; margin: 12pt 0 4pt; break-after: avoid; }
h4 { font-size: 10pt; margin: 10pt 0 3pt; break-after: avoid; }
p, li { orphans: 3; widows: 3; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 10pt; font-size: 8.8pt; break-inside: auto; }
tr { break-inside: avoid; }
thead:not(:has(th:not(:empty))) { display: none; }
th { background: #0a1d3a; color: #fff; text-align: left; font-weight: 600; }
th, td { border: 1px solid #b8c7da; padding: 3.5pt 5pt; vertical-align: top; }
tbody tr:nth-child(even) td { background: #eef3f9; }
code { font: 8.8pt "DejaVu Sans Mono", Consolas, monospace; background: #eef3f9; padding: 0 2pt; }
pre { background: #eef3f9; padding: 6pt; font-size: 8.5pt; white-space: pre-wrap; }
blockquote { border-left: 3px solid #0b7fd0; margin: 6pt 0; padding: 2pt 10pt; color: #333; background: #f6f9fc; }
a { color: #0b4f90; text-decoration: none; }
svg { max-width: 100%; height: auto; break-inside: avoid; }
hr { border: 0; border-top: 1px solid #b8c7da; margin: 12pt 0; }
`;

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("Playwright is needed: npm i -D playwright, then npx playwright install chromium.");
  process.exit(1);
}
const browser = await chromium.launch();
const page = await browser.newPage();
let done = 0;
for (const file of files) {
  const abs = join(root, file);
  if (!existsSync(abs) || !statSync(abs).isFile()) {
    console.error(`Not found: ${file}`);
    continue;
  }
  const md = readFileSync(abs, "utf8");
  const title = (/^#\s+(.+)$/m.exec(md)?.[1] ?? basename(file, ".md")).replace(/[`*_]/g, "");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>${marked.parse(md, { gfm: true })}</body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  const folder = relative(join(root, "docs"), dirname(abs)) || "manuals";
  const outDir = join(root, "docs", "pdf", folder.startsWith("..") ? "other" : folder);
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, `${basename(file, ".md")}.pdf`);
  const small = "font-family:'DejaVu Sans',Arial,sans-serif;font-size:7.5pt;color:#55657a;width:100%;padding:0 17mm;display:flex;justify-content:space-between;";
  await page.pdf({
    path: out,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    margin: { top: "20mm", bottom: "18mm", left: "17mm", right: "17mm" },
    headerTemplate: `<div style="${small}"><span>${esc(title)}</span><span>ROC / ARPA radar simulator</span></div>`,
    footerTemplate: `<div style="${small}"><span>Training simulator · not type approved · not for navigation</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  done++;
  console.log(`${relative(root, out)}`);
}
await browser.close();
console.log(`${done} PDF${done === 1 ? "" : "s"} made.`);

