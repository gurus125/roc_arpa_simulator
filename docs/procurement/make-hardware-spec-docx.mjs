// Writes HARDWARE-REQUIREMENT-SPECIFICATION.docx, the Word version of the hardware requirement specification,
// with the same text, tables and figures as the PDF (it reads them from make-hardware-spec.py via spec-to-json.py).
//   node docs/procurement/make-hardware-spec-docx.mjs
// Square-bracketed fields are for the institute to fill in. Training simulator equipment, not type approved.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

// The docx package may be installed globally (found through NODE_PATH), which only require() searches.
const {
  AlignmentType, BorderStyle, Document, Footer, Header, ImageRun, LevelFormat, Packer, PageBreak, PageNumber,
  Paragraph, ShadingType, Table, TableCell, TableRow, TabStopType, TextRun, WidthType,
} = createRequire(import.meta.url)("docx");

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "HARDWARE-REQUIREMENT-SPECIFICATION.docx");
const json = join(mkdtempSync(join(tmpdir(), "hwspec-")), "spec.json");
execFileSync("python3", [join(HERE, "spec-to-json.py"), json], { stdio: ["ignore", "ignore", "inherit"] });
const spec = JSON.parse(readFileSync(json, "utf8"));

const NAVY = "0A1D3A", ACCENT = "0B7FD0", LINE = "B8C7DA", SHADE = "EEF3F9", MUTED = "55657A";
const FONT = "Arial";
const DXA_PER_MM = 1440 / 25.4;
const CONTENT_DXA = Math.round(170 * DXA_PER_MM); // A4 less 20 mm margins
const SIZE = { base: 19, small: 16, cell: 17, h1: 27, h2: 21, title: 44, subtitle: 25, rfq: 22 }; // half-points

/** "<b>bold</b> text<br/>more" -> TextRuns. */
function runs(html, opts = {}) {
  const out = [];
  let bold = false;
  for (const tok of html.split(/(<b>|<\/b>|<br\/>)/)) {
    if (tok === "<b>") bold = true;
    else if (tok === "</b>") bold = false;
    else if (tok === "<br/>") out.push(new TextRun({ break: 1 }));
    else if (tok) {
      const text = tok.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
      out.push(new TextRun({ text, bold: bold || opts.bold, color: opts.color, size: opts.size, font: FONT }));
    }
  }
  return out;
}

function para(el, keepNext = false) {
  const st = el.style;
  if (st === "h1") return new Paragraph({ heading: "Heading1", children: runs(el.text), keepNext: true });
  if (st === "h2") return new Paragraph({ heading: "Heading2", children: runs(el.text), keepNext: true });
  if (st === "title") return new Paragraph({ children: runs(el.text, { bold: true, color: NAVY, size: SIZE.title }), spacing: { after: 60 } });
  if (st === "subtitle") return new Paragraph({ children: runs(el.text, { color: ACCENT, size: SIZE.subtitle }), spacing: { after: 80, line: 320 } });
  if (st === "rfq") return new Paragraph({ children: runs(el.text, { color: NAVY, size: SIZE.rfq }) });
  if (st === "small") return new Paragraph({ children: runs(el.text, { color: MUTED, size: SIZE.small }), spacing: { after: 100 }, keepNext });
  return new Paragraph({ children: runs(el.text, { size: SIZE.base }), spacing: { after: 100, line: 276 }, keepNext });
}

const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border };

function table(el) {
  const widths = el.widths.map((w) => Math.round(w * DXA_PER_MM));
  const fix = CONTENT_DXA - widths.reduce((a, b) => a + b, 0);
  widths[widths.length - 1] += fix; // the PDF tables are 170 mm; keep the sum exact
  const rows = el.rows.map((r, i) => {
    const isHead = el.header && i === 0;
    const shade = isHead ? NAVY : el.header && i >= 2 && i % 2 === 0 ? SHADE : null;
    return new TableRow({
      tableHeader: isHead,
      cantSplit: true,
      children: r.map((c, j) => new TableCell({
        width: { size: widths[j], type: WidthType.DXA },
        borders,
        shading: shade ? { fill: shade, type: ShadingType.CLEAR, color: "auto" } : undefined,
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        children: [new Paragraph({
          children: c ? runs(c, { size: SIZE.cell, bold: isHead || (el.first_bold && j === 0), color: isHead ? "FFFFFF" : undefined }) : [],
          spacing: { line: 252 },
        })],
      })),
    });
  });
  return new Table({ width: { size: CONTENT_DXA, type: WidthType.DXA }, columnWidths: widths, rows });
}

function image(el, keepNext) {
  const px = (mm) => Math.round((mm / 25.4) * 96);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    keepNext,
    spacing: { before: 120, after: 60 },
    children: [new ImageRun({
      type: "png",
      data: readFileSync(join(HERE, el.path)),
      transformation: { width: px(el.w_mm), height: px(el.h_mm) },
      altText: { title: el.path, description: "Indicative drawing for the hardware requirement specification", name: el.path },
    })],
  });
}

function convert(items, keep = false) {
  const out = [];
  items.forEach((el, i) => {
    const last = i === items.length - 1;
    const kn = keep && !last;
    switch (el.t) {
      case "p": out.push(para(el, kn)); break;
      case "bullet": out.push(new Paragraph({ numbering: { reference: "dots", level: 0 }, children: runs(el.text, { size: SIZE.base }), spacing: { after: 60, line: 276 }, keepNext: kn })); break;
      case "table": out.push(table(el)); if (!keep) out.push(new Paragraph({ children: [], spacing: { after: 60 } })); break;
      case "space": out.push(new Paragraph({ children: [new TextRun({ text: "", size: 2 })], spacing: { before: 0, after: Math.round(el.mm * DXA_PER_MM), line: 20, lineRule: "exact" }, keepNext: kn })); break;
      case "pagebreak": out.push(new Paragraph({ children: [new PageBreak()] })); break;
      case "keep": out.push(...convert(el.items, true)); break;
      case "image": out.push(image(el, kn)); break;
      default: throw new Error(`unknown element ${el.t}`);
    }
  });
  return out;
}

const small = (text) => new TextRun({ text, size: 15, color: MUTED, font: FONT });
const doc = new Document({
  title: spec.meta.title,
  subject: spec.meta.subject,
  creator: spec.meta.author,
  styles: {
    default: { document: { run: { font: FONT, size: SIZE.base } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: SIZE.h1, bold: true, color: NAVY, font: FONT }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: SIZE.h2, bold: true, color: ACCENT, font: FONT }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [{ reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 340, hanging: 220 } } } }] }],
  },
  sections: [{
    properties: {
      page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134, header: 600, footer: 500 } },
    },
    headers: { default: new Header({ children: [new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_DXA }],
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 2 } },
      children: [small("Radar simulator — Hardware requirement specification"), small(`\t${spec.ref} · v${spec.version} · ${spec.date}`)],
    })] }) },
    footers: { default: new Footer({ children: [new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_DXA }],
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 2 } },
      children: [small("Training simulator equipment. The simulator is not type approved and is not for navigation."),
        small("\tPage "), new TextRun({ children: [PageNumber.CURRENT], size: 15, color: MUTED, font: FONT })],
    })] }) },
    children: convert(spec.story),
  }],
});

writeFileSync(OUT, await Packer.toBuffer(doc));
// Folder entries in the zip stop some cloud services from opening the file; remove them where zip is installed.
try { execFileSync("zip", ["-dq", OUT, "*/"], { stdio: "ignore" }); } catch { /* none present, or no zip */ }
console.log(`Wrote ${OUT}`);
