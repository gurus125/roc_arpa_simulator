"""Builds HARDWARE-REQUIREMENT-SPECIFICATION.pdf: the hardware requirement for suppliers to quote against.

Run: python3 docs/procurement/make-hardware-spec.py
Needs reportlab and the DejaVu fonts. Square-bracketed fields are for the institute to fill in.
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table,
                                TableStyle)

HERE = Path(__file__).resolve().parent
OUT = HERE / "HARDWARE-REQUIREMENT-SPECIFICATION.pdf"
FONTS = Path("/usr/share/fonts/truetype/dejavu")
pdfmetrics.registerFont(TTFont("Sans", str(FONTS / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("Sans-Bold", str(FONTS / "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFontFamily("Sans", normal="Sans", bold="Sans-Bold", italic="Sans", boldItalic="Sans-Bold")

NAVY = colors.HexColor("#0A1D3A")
ACCENT = colors.HexColor("#0B7FD0")
LINE = colors.HexColor("#B8C7DA")
SHADE = colors.HexColor("#EEF3F9")
MUTED = colors.HexColor("#55657A")

REF = "[Institute reference]"
DATE = "14 December 2026"
VERSION = "1.1"

base = ParagraphStyle("base", fontName="Sans", fontSize=9.2, leading=13, textColor=colors.black, alignment=TA_LEFT)
small = ParagraphStyle("small", parent=base, fontSize=8, leading=10.5, textColor=MUTED)
cell = ParagraphStyle("cell", parent=base, fontSize=8.4, leading=11)
cellb = ParagraphStyle("cellb", parent=cell, fontName="Sans-Bold")
head = ParagraphStyle("head", parent=cell, fontName="Sans-Bold", textColor=colors.white)
h1 = ParagraphStyle("h1", parent=base, fontName="Sans-Bold", fontSize=13.5, leading=17, textColor=NAVY, spaceBefore=10, spaceAfter=5)
h2 = ParagraphStyle("h2", parent=base, fontName="Sans-Bold", fontSize=10.5, leading=14, textColor=ACCENT, spaceBefore=8, spaceAfter=3)
title = ParagraphStyle("title", parent=base, fontName="Sans-Bold", fontSize=22, leading=27, textColor=NAVY)
subtitle = ParagraphStyle("subtitle", parent=base, fontSize=12.5, leading=17, textColor=ACCENT)
bullet = ParagraphStyle("bullet", parent=base, leftIndent=12, bulletIndent=2)


def P(text, style=base):
    return Paragraph(text, style)


def bullets(items):
    return [Paragraph(t, bullet, bulletText="•") for t in items]


def table(rows, widths, header=True, first_bold=False):
    data = []
    for i, r in enumerate(rows):
        if header and i == 0:
            data.append([P(c, head) for c in r])
        else:
            data.append([P(c, cellb if (first_bold and j == 0) else cell) for j, c in enumerate(r)])
    t = Table(data, colWidths=[w * mm for w in widths], repeatRows=1 if header else 0)
    style = [
        ("GRID", (0, 0), (-1, -1), 0.5, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ]
    if header:
        style += [("BACKGROUND", (0, 0), (-1, 0), NAVY)]
        style += [("BACKGROUND", (0, i), (-1, i), SHADE) for i in range(2, len(rows), 2)]
    t.setStyle(TableStyle(style))
    return t


def on_page(canvas, doc):
    canvas.saveState()
    w, h = A4
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.6)
    canvas.line(18 * mm, h - 14 * mm, w - 18 * mm, h - 14 * mm)
    canvas.setFont("Sans", 7.8)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, h - 12 * mm, "Radar simulator — Hardware requirement specification")
    canvas.drawRightString(w - 18 * mm, h - 12 * mm, f"{REF} · v{VERSION} · {DATE}")
    canvas.line(18 * mm, 14 * mm, w - 18 * mm, 14 * mm)
    canvas.drawString(18 * mm, 9.5 * mm, "Training simulator equipment. The simulator is not type approved and is not for navigation.")
    canvas.drawRightString(w - 18 * mm, 9.5 * mm, f"Page {doc.page}")
    canvas.restoreState()


def build():
    s = []
    # ------------------------------------------------------------------ cover
    s += [Spacer(1, 30 * mm), P("Hardware Requirement Specification", title), Spacer(1, 3 * mm),
          P("ROC / ARPA radar simulator classroom: own-ship stations, ship control, instructor station and network", subtitle),
          Spacer(1, 4 * mm), P("<b>Request for quotation</b>", ParagraphStyle("rfq", parent=base, fontSize=11, textColor=NAVY)),
          Spacer(1, 14 * mm)]
    s.append(table([
        ["Issued by", "[Institute name]<br/>[Address]"],
        ["Contact", "[Name, designation]<br/>[Telephone] · [E-mail]"],
        ["Reference", REF],
        ["Date of issue", DATE],
        ["Version", VERSION],
        ["Quotations due by", "[Date]"],
        ["Quotation to be sent to", "[E-mail or postal address]"],
    ], [45, 125], header=False, first_bold=True))
    s += [Spacer(1, 12 * mm), P(
        "This document states the hardware the institute needs for a classroom of the ROC / ARPA radar simulator. "
        "The simulator software is supplied separately by the institute; the supplier quotes for the hardware, its "
        "delivery, installation and support. Where a figure is marked <b>minimum</b>, the supplier may offer better "
        "equipment and should say so. Where the supplier proposes an alternative, the reason must be stated.", base)]
    s.append(PageBreak())

    # ------------------------------------------------------------------ 1
    s += [P("1. Purpose and scope", h1), P(
        "The institute is setting up a radar simulator room for training in the use of radar and ARPA "
        "(STCW Table A-II/1, Radar Observation and Plotting and ARPA courses). Each trainee position (an "
        "<b>own-ship station</b>) has a radar display with a hardware radar control panel and ship controls, in a "
        "cubicle of its own. An <b>instructor station</b> runs and monitors the exercises. A <b>classroom server</b> "
        "keeps the records. All are linked by a private wired network.")]
    s += [P("The quotation shall cover:", base)] + bullets([
        "the computers, monitors, control panels, ship control units, audio, UPS and network equipment of section 3;",
        "the furniture and cubicles of section 7, if the supplier offers them (to be priced separately);",
        "delivery, installation, cabling and commissioning at the institute;",
        "warranty, spare parts and an annual maintenance contract (section 10).",
    ])
    s += [P("Two configurations are to be priced:", base)]
    s.append(table([
        ["Configuration", "Own-ship stations", "Instructor station", "Classroom server", "Purpose"],
        ["A. Pilot room", "2", "1", "1", "Trial installation, first"],
        ["B. Full room", "8", "1", "1", "A full class of 24 (at most 3 trainees per display)"],
    ], [32, 28, 28, 28, 54]))

    # ------------------------------------------------------------------ 2
    s += [P("2. Software environment (supplied by the institute)", h1)] + bullets([
        "The simulator runs in a web browser (current <b>Google Chrome or Microsoft Edge</b>) on <b>Windows 11</b>. "
        "The classroom server runs <b>Node.js 18 or later</b> on Windows 11.",
        "All hardware controls must work as standard <b>USB HID devices with no special driver</b>: a radar control "
        "panel that acts as a <b>USB keyboard</b> (keys, and rotary knobs that send one key per click each way) "
        "and/or as a <b>USB game controller</b> (analogue knobs and levers as axes, push keys as buttons); the "
        "trackball acts as the <b>mouse</b>. The simulator maps the keys and axes to its functions; the key codes "
        "can be changed in the software.",
        "No internet connection is needed in the classroom. The network is private.",
        "The supplier shall not install other software on the trainee computers beyond the operating system, "
        "the browser and drivers for the hardware supplied, without the institute's agreement.",
    ])

    # ------------------------------------------------------------------ 3
    s += [P("3. Equipment list and quantities", h1)]
    s.append(table([
        ["No.", "Item", "Per own-ship station", "Instructor station", "Server", "Config. A", "Config. B"],
        ["3.1", "Desktop computer (4.1)", "1", "1", "1", "4", "10"],
        ["3.2", "Radar display monitor, 32 inch (4.2)", "1", "–", "–", "2", "8"],
        ["3.3", "Ship control monitor, 15–22 inch, touch (4.3)", "1", "–", "–", "2", "8"],
        ["3.4", "Instructor monitors, 27 inch (5)", "–", "2", "–", "2", "2"],
        ["3.5", "Radar control panel with trackball (8)", "1", "1", "–", "3", "9"],
        ["3.6", "Ship control unit (9)", "1", "–", "–", "2", "8"],
        ["3.7", "Speakers (4.4)", "1 pair", "1 pair", "–", "3", "9"],
        ["3.8", "Headset with microphone, USB (4.4)", "1", "1", "–", "3", "9"],
        ["3.9", "UPS, line-interactive (4.5)", "1", "1", "1", "4", "10"],
        ["3.10", "Network switch, gigabit, managed (6)", "–", "–", "–", "1", "1"],
        ["3.11", "Network cabling and points, Cat 6 (6)", "1 point", "1 point", "1 point", "4", "10"],
        ["3.12", "Laser printer, A4, network (5)", "–", "1", "–", "1", "1"],
        ["3.13", "External backup drive, 2 TB (6)", "–", "–", "1", "1", "1"],
        ["3.14", "Keyboard and mouse (spare, for set-up)", "1", "1", "1", "4", "10"],
    ], [12, 50, 24, 22, 18, 22, 22]))
    s += [Spacer(1, 2 * mm), P("Figures in brackets refer to the section with the specification. Spares: see section 10.", small)]

    # ------------------------------------------------------------------ 4
    s += [P("4. Own-ship station", h1), P("4.1 Computer (minimum)", h2)]
    s.append(table([
        ["Item", "Minimum requirement"],
        ["Processor", "Current-generation desktop processor, 6 cores or more"],
        ["Memory", "16 GB RAM"],
        ["Storage", "512 GB SSD (NVMe)"],
        ["Graphics", "Able to drive one 2560 × 1440 and one 1920 × 1080 display at 60 Hz at the same time "
                     "(integrated graphics acceptable if this is met; state the model)"],
        ["Ports", "At least 4 USB ports (panel, ship control unit, headset, spare); gigabit Ethernet"],
        ["Operating system", "Windows 11 Pro, licensed, activated"],
        ["Form factor", "Small-form-factor or tower that fits under the cubicle desk; quiet in use"],
        ["Note", "The institute will confirm performance with its own test on the first unit delivered "
                 "(the simulator must run 100 ship targets smoothly)."],
    ], [38, 132], first_bold=True))
    s += [P("4.2 Radar display monitor", h2)]
    s.append(table([
        ["Item", "Requirement"],
        ["Size and resolution", "<b>32 inch, 2560 × 1440</b> (QHD), 16:9"],
        ["Reason", "IMO resolution MSC.192(79), Table 2, sets the smallest radar picture diameter: <b>320 mm</b> for "
                   "ships of 10,000 gt and more. On a 32 inch QHD screen the simulator's picture is larger than "
                   "320 mm; on 27 inch it is smaller."],
        ["Panel", "IPS or VA, <b>matte (anti-glare)</b> surface, wide viewing angle"],
        ["Brightness", "Must dim to a low level for night use in a darkened cubicle (state the minimum brightness)"],
        ["Mounting", "Height and tilt adjustable stand, or VESA 100 mount for an arm"],
        ["Inputs", "DisplayPort or HDMI to suit the computer"],
    ], [38, 132], first_bold=True))
    s += [P("4.3 Ship control monitor", h2), P(
        "A second, smaller screen beside the radar display for the simulator's ship control window (steering, "
        "engine telegraph, rudder indicator, own ship data). 15 to 22 inch, 1920 × 1080, <b>touch screen preferred</b> "
        "(USB touch, no special driver). Mounted at the side of the radar monitor or in the ship control unit (section 9).")]
    s += [P("4.4 Audio", h2)] + bullets([
        "<b>Speakers:</b> desktop pair, enough for alarm sounds and ship's whistle to be heard clearly in the cubicle; "
        "volume control within reach.",
        "<b>Headset with microphone (USB):</b> for voice messages between trainees and the instructor; noise-cancelling "
        "microphone; comfortable for a 3-hour session.",
    ])
    s += [P("4.5 Power", h2), P(
        "<b>UPS</b>, line-interactive, sized for the computer and both monitors for at least <b>10 minutes</b> at full "
        "load, so that an exercise can be saved and the computer shut down in a power failure. State the VA rating "
        "and battery runtime offered.")]

    # ------------------------------------------------------------------ 5
    s += [P("5. Instructor station", h1)] + bullets([
        "Computer as 4.1.",
        "<b>Two 27 inch monitors</b>, 2560 × 1440, matte: one for the class table and the trainees' live pictures, "
        "one for the instructor's own radar.",
        "Radar control panel as section 8 (for the instructor's own radar).",
        "Speakers and a USB headset with microphone, as 4.4.",
        "<b>A4 network laser printer</b> for exercise reports, marking sheets and examination results.",
        "UPS as 4.5, sized for the computer and both monitors.",
    ])

    # ------------------------------------------------------------------ 6
    s += [P("6. Classroom server and network", h1)]
    s.append(table([
        ["Item", "Requirement"],
        ["Server computer", "As 4.1 (a small-form-factor PC is enough). Always on during classes. Keeps the "
                            "trainees' records: <b>RAID 1 (two mirrored drives)</b> or an equivalent preferred."],
        ["Backup", "External USB drive, 2 TB, for the institute's own copies of the records"],
        ["UPS", "As 4.5, for the server and the network switch, at least 20 minutes"],
        ["Switch", "Gigabit Ethernet, managed, enough ports for all computers and the printer plus 4 spare"],
        ["Cabling", "Cat 6, one point at every station, tested and labelled; a private classroom network with "
                    "no connection to the internet or the institute's office network unless the institute asks"],
        ["Rack", "Small wall-mounted cabinet for the switch and the server, lockable"],
    ], [38, 132], first_bold=True))

    # ------------------------------------------------------------------ 7
    s += [P("7. Room, cubicles and furniture (price separately)", h1), P(
        "The following follows the Directorate General of Shipping's requirements for radar simulator courses "
        "(Training Circular 5 of 2004 and DGS Order 05 of 2016, as the institute reads them). The institute will "
        "confirm the final layout.")] + bullets([
        "Each own-ship station in a <b>cubicle of at least 4 m²</b>, sound-insulated from the others, with an entry the "
        "instructor can see into.",
        "A <b>chart table</b> in every cubicle for manual plotting, at least A1 in size (A0 preferred), with a lamp.",
        "<b>Dimmable lighting</b> in every cubicle, so that the simulator's night palette can be used.",
        "Desk for the radar monitor, control panel and ship control unit, and seating for <b>3 trainees</b>.",
        "Instructor desk placed so that the instructor can reach every cubicle quickly.",
        "<b>Air-conditioning</b> for the room (the DGS order asks for it where the room would exceed 30 °C).",
        "Electrical points for every station on a circuit that the UPS units can carry.",
    ])

    # ------------------------------------------------------------------ 8
    s += [P("8. Radar control panel: functional specification", h1), P(
        "A desktop panel, of the kind fitted to ship's radar consoles, with a trackball, knobs and keys. "
        "It must <b>not</b> copy the appearance, name or labels of any radar maker's product. Generic labels as in "
        "the table below. The supplier may offer a ready-made panel or build one to this specification.")]
    s += [P("8.1 Construction", h2)] + bullets([
        "Robust desktop enclosure (metal preferred), non-slip feet, about 450 × 200 mm, angled top.",
        "Connection by a single <b>USB</b> cable to the computer; <b>no driver</b>: it presents itself as a USB keyboard "
        "and/or USB game controller, and the trackball as a USB mouse.",
        "<b>Trackball</b> about 50 mm, smooth, with two keys (left and right click) beside it.",
        "<b>Backlit keys and labels</b>, with the brightness of the backlight adjustable down to off (night use).",
        "Key labels engraved or printed so that they do not wear off; layout drawing to be approved by the institute "
        "before manufacture.",
        "Keys with a positive click; rotary knobs with detents (encoders) except where an analogue knob is stated.",
    ])
    s += [P("8.2 Controls", h2)]
    s.append(table([
        ["Control", "Type", "Function in the simulator", "Sends"],
        ["GAIN", "Analogue knob", "Receiver gain", "Game-controller axis 1"],
        ["SEA (STC)", "Analogue knob", "Sea clutter", "Axis 2"],
        ["RAIN (FTC)", "Analogue knob", "Rain clutter", "Axis 3"],
        ["BRILL", "Analogue knob", "Screen brilliance", "Axis 4"],
        ["EBL", "Large rotary encoder, push", "Electronic bearing line round / on-off", "Keys (one per click), key on push"],
        ["VRM", "Large rotary encoder, push", "Variable range marker in-out / on-off", "Keys, key on push"],
        ["RANGE + / –", "2 keys", "Range scale longer / shorter", "Keys"],
        ["ACQ, SEL, CNCL", "3 keys", "Cursor mode: acquire, select, cancel target", "Keys"],
        ["ENTER", "Key (near trackball)", "Act at the cursor", "Key"],
        ["ALARM ACK", "Key, illuminated", "Acknowledge the alert", "Key"],
        ["STBY / TX", "Key, guarded", "Radar standby / transmit", "Key"],
        ["X BAND, S BAND", "2 keys", "Radar band", "Keys"],
        ["RINGS", "Key", "Range rings on / off", "Key"],
        ["DAY / NIGHT", "Key", "Display palette", "Key"],
        ["HL OFF", "Key (momentary)", "Heading line and graphics off while held", "Key"],
        ["Spare", "At least 10 keys", "To be assigned by the institute (e.g. vectors, trial manoeuvre, menu)", "Keys"],
    ], [27, 35, 63, 45]))
    s += [Spacer(1, 2 * mm), P(
        "Analogue knobs: about 270° travel, smooth, 10 kΩ linear or equivalent, read as game-controller axes. "
        "The exact key codes will be agreed with the institute; the simulator lets them be changed.", small)]

    # ------------------------------------------------------------------ 9
    s += [P("9. Ship control unit: functional specification", h1), P(
        "A unit beside the radar control panel with the controls of the ship. It must work as a USB game controller "
        "with no driver (axes and buttons). The ship control monitor (4.3) may be built into it.")]
    s.append(table([
        ["Control", "Type", "Requirement"],
        ["Steering", "Wheel (about 25 cm) or tiller lever", "Hand steering, ±35° rudder, centre detent; one analogue axis "
                                                              "over the whole travel"],
        ["Autopilot course", "Rotary encoder with push", "Set the course to steer; push to confirm. Each click one press of a "
                                                        "button (one button for each direction), lasting at least 50 ms with "
                                                        "at least 50 ms between presses; the push a third button"],
        ["Steering mode", "Selector, 2 positions", "AUTO / HAND: a button held pressed in one position, or one button for "
                                                  "each position"],
        ["Engine telegraph", "Lever with detents", "10 positions: FULL ASTERN to FULL AHEAD with STOP in the middle; analogue axis "
                                                    "or one button per position"],
        ["Whistle", "Push button, momentary", "Ship's whistle (sound signals of the collision regulations): sounds while "
                                              "held, so the button must give a clean press and release"],
        ["Steering gear", "Key, momentary", "Second steering pump on / off"],
        ["Emergency stop of the exercise", "Key, guarded, momentary", "For the instructor's use"],
    ], [34, 44, 92]))
    s += [Spacer(1, 2 * mm), P(
        "The radar control panel (section 8) and, since version 0.8.0 of the simulator (December 2026), the ship control "
        "unit are supported. Each control of the unit is learnt on the institute's PC at commissioning, so the order of "
        "the axes and buttons does not matter; the supplier shall still give the axis and button numbering of the unit "
        "offered. All the controls of the unit shall be on one USB game controller (it may also carry the radar control "
        "panel's knobs and keys). The 50 ms of the course knob is the institute's own cautious figure, so that no click is "
        "lost between two readings of the unit; an interface board that lets the pulse length be set is preferred. The "
        "support has so far been tried with simulated inputs only: commissioning on the real unit is part of acceptance "
        "(section 10).", small)]

    # ------------------------------------------------------------------ 10
    s += [P("10. Delivery, installation, warranty and support", h1)] + bullets([
        "<b>Installation:</b> the supplier installs and connects all equipment, the network and the cabling, labels "
        "every cable, and hands over a drawing of the layout and the network.",
        "<b>Commissioning:</b> in the presence of the institute, every panel key, knob and the trackball is shown to "
        "work in the simulator, on every station, and every control of the ship control unit is learnt and shown to "
        "work (wheel to both hard-over positions, every telegraph position, the course knob turned fast and slow). The "
        "institute will then run its own Windows installation test.",
        "<b>Warranty:</b> at least <b>3 years on site</b> for computers, monitors and UPS; at least 2 years for the "
        "control panels and ship control units, with repair or replacement within [5] working days.",
        "<b>Spares:</b> one complete radar control panel and one ship control unit as spares (price separately), and a "
        "spare trackball.",
        "<b>Annual maintenance contract</b> after the warranty: quote per year.",
        "<b>Documentation:</b> user and service manuals, wiring diagrams of the panels, and the USB key and axis "
        "assignment of every control.",
        "<b>Compliance:</b> equipment shall carry the safety and EMC registrations required for sale in India "
        "(BIS registration where applicable).",
        "<b>Training:</b> a short handover session for the institute's technician on the hardware.",
    ])

    # ------------------------------------------------------------------ 11
    s += [P("11. Format of the quotation", h1)] + bullets([
        "Item-wise prices for every line of section 3, for Configuration A and for Configuration B, with make and model.",
        "Furniture and cubicles (section 7), spares, and the annual maintenance contract, priced separately.",
        "Taxes (GST) shown separately; delivery and installation charges stated.",
        "Delivery time from order, and validity of the offer.",
        "Data sheets of the computers, monitors and UPS; a drawing or photograph of the radar control panel and the "
        "ship control unit offered.",
        "A list of any point where the offer differs from this specification, with the reason.",
    ])
    s += [Spacer(1, 8 * mm), KeepTogether([
        P("Issued for the institute", h2),
        table([["Name", "", "Designation", ""], ["Signature", "", "Date", ""]], [25, 60, 25, 60], header=False, first_bold=False),
    ])]

    doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=20 * mm,
                            bottomMargin=20 * mm, title="Hardware Requirement Specification — ROC / ARPA radar simulator",
                            author="[Institute name]", subject="Request for quotation")
    doc.build(s, onFirstPage=on_page, onLaterPages=on_page)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()
