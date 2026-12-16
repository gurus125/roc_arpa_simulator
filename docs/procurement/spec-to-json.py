"""Prints the content of the hardware requirement specification as JSON, for the Word version.

Run: python3 docs/procurement/spec-to-json.py spec.json
It runs make-hardware-spec.py's build() with the PDF building blocks replaced by recorders, so the Word file
(make-hardware-spec-docx.mjs) has exactly the same text, tables and figures as the PDF.
"""
import importlib.util
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("hwspec", HERE / "make-hardware-spec.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
MM = m.mm
NAMES = {id(getattr(m, n)): n for n in ("base", "small", "h1", "h2", "title", "subtitle", "cell", "cellb", "head", "bullet")}


def style_name(st):
    return NAMES.get(id(st), getattr(st, "name", "base"))


m.P = lambda text, style=m.base: {"t": "p", "style": style_name(style), "text": text}
m.bullets = lambda items: [{"t": "bullet", "text": x} for x in items]
m.table = lambda rows, widths, header=True, first_bold=False: {
    "t": "table", "rows": rows, "widths": widths, "header": header, "first_bold": first_bold}
m.Spacer = lambda w, h: {"t": "space", "mm": h / MM}
m.PageBreak = lambda: {"t": "pagebreak"}
m.KeepTogether = lambda items: {"t": "keep", "items": items}
m.Image = lambda path, width, height: {"t": "image", "path": str(Path(path).relative_to(HERE)),
                                       "w_mm": width / MM, "h_mm": height / MM}


class Recorder:
    def __init__(self, *args, **kw):
        self.kw = {k: v for k, v in kw.items() if isinstance(v, str)}

    def build(self, story, **kw):
        with open(sys.argv[1], "w", encoding="utf-8") as f:
            json.dump({"ref": m.REF, "version": m.VERSION, "date": m.DATE, "meta": self.kw, "story": story},
                      f, ensure_ascii=False, indent=1)


m.SimpleDocTemplate = Recorder
m.OUT = Path(sys.argv[1])  # only used in build()'s closing message
m.build()
