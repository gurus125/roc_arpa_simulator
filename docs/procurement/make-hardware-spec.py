"""Builds HARDWARE-REQUIREMENT-SPECIFICATION.pdf: the hardware requirement for suppliers to quote against.

Run: python3 docs/procurement/make-hardware-spec.py
Needs reportlab and the DejaVu fonts. Square-bracketed fields are for the institute to fill in.
The figures come from docs/procurement/pictures/ (node docs/procurement/make-hardware-pictures.mjs).
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table,
                                TableStyle)

HERE = Path(__file__).resolve().parent
OUT = HERE / "HARDWARE-REQUIREMENT-SPECIFICATION.pdf"
PICS = HERE / "pictures"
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
DATE = "23 December 2026"
VERSION = "2.2"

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


FIGS = []


def fig(name, caption):
    """A full-width figure with a numbered caption, kept on one page."""
    from reportlab.lib.utils import ImageReader
    path = PICS / f"{name}.png"
    w, h = ImageReader(str(path)).getSize()
    FIGS.append(caption)
    width = 170 * mm
    return [Spacer(1, 3 * mm), KeepTogether([Image(str(path), width=width, height=width * h / w),
                                             P(f"<b>Figure {len(FIGS)}.</b> {caption}", small)])]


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
          P("Turnkey supply of a complete ROC / ARPA radar simulator classroom: own-ship consoles with radar control panels and ship controls, instructor station, computers, network, installation and commissioning", subtitle),
          Spacer(1, 4 * mm), P("<b>Request for quotation (turnkey)</b>", ParagraphStyle("rfq", parent=base, fontSize=11, textColor=NAVY)),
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
        "This document states what the institute needs for a classroom of the ROC / ARPA radar simulator. The "
        "simulator software belongs to the institute and is supplied by it. The supplier designs, builds, delivers, "
        "installs and commissions the <b>complete working room</b> around that software, as one turnkey contract, and "
        "supports it afterwards. Where a figure is marked <b>minimum</b>, the supplier may offer better "
        "equipment and should say so. Where the supplier proposes an alternative, the reason must be stated. "
        "The figures are indicative drawings made by the institute to show what is wanted; they are not to scale "
        "unless dimensioned, and the supplier proposes the final design for approval.", base)]
    s.append(PageBreak())

    # ------------------------------------------------------------------ 1
    s += [P("1. Purpose and scope", h1), P(
        "The institute is setting up a radar simulator room for training in the use of radar and ARPA "
        "(STCW Table A-II/1, Radar Observation and Plotting and ARPA courses). Each trainee position (an "
        "<b>own-ship station</b>) has a radar display with a hardware radar control panel and ship controls, in a "
        "cubicle of its own. An <b>instructor station</b> runs and monitors the exercises. A <b>classroom server</b> "
        "keeps the records. All are linked by a private wired network.")]
    s += [P("<b>Turnkey.</b> One supplier is responsible for the whole system working with the institute's software. "
          "The supplier may use subcontractors (for example for the panels, the consoles or the cubicles) but shall "
          "name them in the offer and remains responsible for their work.", base)]
    s += [P("The quotation shall cover:", base)] + bullets([
        "the own-ship consoles (4.6), with the radar control panel (8) and the ship control unit (9) built in;",
        "the computers, monitors, audio, UPS and network equipment of section 3;",
        "the furniture and cubicles of section 7, if the supplier offers them (to be priced separately);",
        "delivery, installation, cabling and commissioning at the institute;",
        "a sample console for approval, a test at the supplier's works and a test on site (section 13);",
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
        ["3.15", "Own-ship console, integrated (4.6)", "1", "–", "–", "2", "8"],
        ["3.16", "Instructor desk with cable management (5)", "–", "1", "–", "1", "1"],
    ], [12, 50, 24, 22, 18, 22, 22]))
    s += [Spacer(1, 2 * mm), P("Figures in brackets refer to the section with the specification. Spares: see section 10.", small)]

    s += fig("fig1-equipment-items-a", "Equipment items 3.1 to 3.8: computers, screens, panels and audio (generic icons).")
    s += fig("fig2-equipment-items-b", "Equipment items 3.9 to 3.16: power, network, furniture and accessories (generic icons).")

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

    s += [P("4.6 Own-ship console (integrated)", h2), P(
        "Each own-ship station is one <b>console</b> that holds everything the trainees work with, built and wired by "
        "the supplier, so that the station is delivered complete and only needs mains power and the network cable.")]
    s.append(table([
        ["Item", "Requirement"],
        ["Form", "Desk console in the style of a ship's bridge radar console: a desk top at seated height with a sloping "
                 "control area in front of the trainee. Overall about 1200–1400 mm wide, 800–900 mm deep. Final size to "
                 "fit the cubicle of section 7; supplier to propose a drawing"],
        ["Radar monitor", "The 32 inch monitor (4.2) mounted at the back of the console on an adjustable VESA arm or "
                          "bracket, centre of the screen at eye height of a seated trainee"],
        ["Radar control panel", "Built into the sloping area in front of the radar monitor (section 8), trackball "
                                "within easy reach of the right hand"],
        ["Ship control area", "To the right of the radar panel (or as a separate wing): the ship control unit "
                              "(section 9) and the ship control monitor (4.3)"],
        ["Computer", "Inside the console in a ventilated, lockable compartment, with access for service; or under the "
                     "desk on a shelf. Not reachable by trainees without a key"],
        ["Cabling", "All cables inside the console, tied and labelled. One USB cable each from the radar panel and the "
                    "ship control unit to the computer (a powered USB hub inside the console is acceptable). One mains "
                    "inlet from the UPS, one network socket"],
        ["Space", "Writing space of at least A3 on the desk top; a keyboard drawer for set-up use"],
        ["Seating and use", "Comfortable for 3 trainees side by side for a 3-hour session; the controls reachable "
                            "from the centre seat"],
        ["Finish", "Durable laminate or powder-coated metal, dark matt colour (no glare onto the screens). Edges "
                   "rounded. Lighting of the control area dimmable to off for night exercises"],
        ["Appearance", "Generic. It must not copy the appearance, name or labels of any radar or simulator maker's product"],
    ], [38, 132], first_bold=True))

    s += fig("fig3-own-ship-console", "Own-ship console, side and plan views (indicative).")

    # ------------------------------------------------------------------ 5
    s += [P("5. Instructor station", h1)] + bullets([
        "Computer as 4.1.",
        "<b>Two 27 inch monitors</b>, 2560 × 1440, matte: one for the class table and the trainees' live pictures, "
        "one for the instructor's own radar.",
        "Radar control panel as section 8 (for the instructor's own radar).",
        "Speakers and a USB headset with microphone, as 4.4.",
        "<b>A4 network laser printer</b> for exercise reports, marking sheets and examination results.",
        "UPS as 4.5, sized for the computer and both monitors.",
        "<b>Instructor desk</b> for the two monitors, the panel and the printer, with cable management, placed so that "
        "the instructor can see into every cubicle.",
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
    s += [P("7. Room, cubicles and furniture (part of the turnkey offer, priced as its own lines)", h1), P(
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

    s += fig("fig4-room-pilot", "Proposed room layout, Configuration A (pilot room, 2 own-ship stations).")
    s += fig("fig5-room-full", "Proposed room layout, Configuration B (full room, 8 own-ship stations).")

    # ------------------------------------------------------------------ 8
    s += [P("8. Radar control panel: functional specification", h1), P(
        "A control panel, of the kind fitted to ship's radar consoles, with a trackball, knobs and keys, built into the "
        "own-ship console (4.6). "
        "It must <b>not</b> copy the appearance, name or labels of any radar maker's product. Generic labels as in "
        "the table below. The supplier may offer a ready-made panel or build one to this specification.")]
    s += [P("8.1 Construction", h2)] + bullets([
        "Built into the sloping area of the console (4.6), or a robust metal enclosure of about 450 × 200 mm fixed "
        "to it; serviceable from behind or below.",
        "Connection by a single <b>USB</b> cable to the computer; <b>no driver</b>: it presents itself as a USB keyboard "
        "and/or USB game controller, and the trackball as a USB mouse.",
        "<b>Trackball</b> about 50 mm, smooth, with two keys (left and right click) beside it.",
        "<b>Backlit keys and labels</b>, with the brightness of the backlight adjustable down to off (night use) by a "
        "dimmer on the panel. The simulator sends nothing to the panel: no lamp is switched by the software.",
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
        ["ALARM ACK", "Key, amber (backlit as the others)", "Acknowledge the alert", "Key"],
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

    s += fig("fig6-radar-control-panel", "Radar control panel, indicative layout with generic labels.")

    # ------------------------------------------------------------------ 9
    s += [P("9. Ship control unit: functional specification", h1), P(
        "The controls of the ship, built into the console (4.6) beside the radar control panel. All the controls of one "
        "unit shall be read through <b>one USB game controller</b> (analogue axes and buttons) with <b>no driver</b>, "
        "for example an interface board with 8 analogue axes and 32 buttons. The simulator learns which axis or button "
        "each control is, so the numbering does not matter, but it must be stated in the documentation.")]
    s += [P("9.1 Controls", h2)]
    s.append(table([
        ["Control", "Type", "Requirement"],
        ["Steering wheel", "Wheel about 25–30 cm, on a shaft with bearings",
         "Hand steering, ±35° rudder. <b>No spring return</b>: the wheel stays where it is left, with adjustable "
         "friction. A felt centre mark or light centre detent. Mechanical end stops (about ±120° to ±180° of wheel "
         "travel for hard over). Read as one analogue axis over the whole travel; contactless (Hall-effect) sensor "
         "preferred, or a good-quality potentiometer"],
        ["Engine telegraph (thrust lever)", "Single lever, 10 detented positions",
         "Positions in this order: FULL ASTERN, HALF ASTERN, SLOW ASTERN, DEAD SLOW ASTERN, <b>STOP</b>, DEAD SLOW AHEAD, "
         "SLOW AHEAD, HALF AHEAD, FULL AHEAD, SEA FULL. Firm detents that hold the lever, clearly felt; a printed or "
         "engraved scale with the position names. Read as one analogue axis whose reading is clearly different at "
         "each detent (Hall-effect sensor preferred), <b>or</b> one button per position (a button closed only while "
         "the lever is in that detent)"],
        ["Autopilot course knob", "Rotary encoder with push",
         "Detented knob. Each click one press of a button (one button for clockwise, one for anticlockwise) lasting "
         "<b>at least 50 ms</b>, with at least 50 ms between presses; the push a third button"],
        ["Steering mode selector", "Rotary or toggle switch, 2 positions, latching",
         "AUTO / HAND: a button held closed in one position (or one button for each position)"],
        ["Whistle", "Large push button (mushroom type), momentary",
         "Ship's whistle: the simulator sounds it for as long as the button is held, so it must give a clean press "
         "and release (no bounce longer than 0.1 s)"],
        ["Steering gear", "Push button, momentary",
         "Second steering pump on / off (the state is shown on the ship control monitor)"],
        ["Emergency stop of the exercise", "Push button under a flip-up guard, momentary",
         "For the instructor's use: stops the exercise on that station. It is <b>not</b> a mains emergency stop and "
         "must not cut power to anything"],
    ], [36, 40, 94]))
    s += fig("fig7-ship-control-unit", "Ship control unit, indicative layout seen from above.")
    s += fig("fig8-engine-telegraph-lever", "Engine telegraph lever (thrust lever) with 10 detents, side view.")
    s += [P("9.2 Construction", h2)] + bullets([
        "Robust, for daily use by trainees for years: metal mechanism, no plastic gears in the wheel or the lever.",
        "Labels engraved or printed so that they do not wear off; layout drawing to be approved by the institute "
        "before manufacture (section 13).",
        "Control lighting, if fitted, dimmable to off with the console lighting (the simulator does not switch lights).",
        "The radar control panel's knobs and keys may be on the same USB game controller as the ship controls, or on "
        "a controller of their own; the simulator supports both.",
        "Only the controls listed are used by the simulator. A rudder indicator, engine instruments and the like are "
        "shown on the ship control monitor and are not wanted as hardware.",
    ])
    s += [Spacer(1, 2 * mm), P(
        "The radar control panel (section 8) and the ship control unit are supported by the simulator (version 0.8.0, "
        "December 2026). The 50 ms of the course knob is the institute's own cautious figure, so that no click is lost "
        "between two readings of the unit; an interface board that lets the pulse length be set is preferred. The "
        "support has so far been tried with simulated inputs only: the supplier's test with the real unit is part of "
        "acceptance (section 13).", small)]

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
        "A <b>turnkey total</b> for Configuration A and for Configuration B, and item-wise prices for every line of "
        "section 3, with make and model.",
        "Furniture and cubicles (section 7), spares, and the annual maintenance contract, priced separately.",
        "Taxes (GST) shown separately; delivery and installation charges stated.",
        "Delivery time from order, and validity of the offer.",
        "Data sheets of the computers, monitors and UPS; a drawing or photograph of the radar control panel and the "
        "ship control unit offered.",
        "A drawing of the own-ship console (4.6) and of the instructor desk.",
        "The names of any subcontractors and what each does; references of similar consoles or simulators supplied "
        "(customer, year, contact).",
        "A delivery programme: sample approval, works test, delivery, installation and site test.",
        "A list of any point where the offer differs from this specification, with the reason.",
    ])

    # ------------------------------------------------------------------ 12
    s += [P("12. Software, confidentiality and intellectual property", h1)] + bullets([
        "The simulator software and its documents belong to the institute. The supplier receives only the release "
        "package needed for installation and testing, never the source code.",
        "The supplier shall not copy, keep, reuse, study for its own products, show or give the software, its "
        "documents or this specification to anyone, except its named subcontractors under the same terms. A "
        "non-disclosure agreement is signed before the software is handed over.",
        "On completion, or if the contract ends, the supplier deletes every copy it holds and confirms so in writing.",
        "The supplier installs only the operating system, the browser, the drivers for the hardware supplied and the "
        "institute's software on the computers.",
        "Drawings, wiring diagrams and the control layout made for this contract are delivered to the institute, which "
        "may use them to maintain, repair or extend the system.",
    ])

    # ------------------------------------------------------------------ 13
    s += [P("13. Sample approval and acceptance tests", h1)] + bullets([
        "<b>Sample approval:</b> before building all units, the supplier shows the institute one complete own-ship "
        "console (or the radar control panel and ship control unit with a drawing of the console). Manufacture of the "
        "rest starts only after the institute approves it in writing.",
        "<b>Works test (before delivery):</b> at the supplier's works, every station is shown working with the "
        "institute's software: every key and knob of the radar control panel; the wheel to both hard-over positions; "
        "every telegraph position; the course knob turned slowly and fast with no click lost; the selector, whistle, "
        "pump and emergency-stop buttons. Each control is learnt and checked in the simulator's SETTINGS, \"Ship "
        "control unit\" and \"Control panel\".",
        "<b>Site test (after installation):</b> the institute's Windows test sheet, parts A to H, on the delivered "
        "system, with the supplier present. Faults found are corrected and that part tested again.",
        "<b>Handover</b> when the site test passes: documents (section 10), keys of the consoles, spares, and the "
        "training session.",
    ])

    # ------------------------------------------------------------------ 14
    s += [P("14. Proposed payment terms", h1), P(
        "The supplier may propose other terms in its offer.")]
    s.append(table([
        ["Stage", "Payment"],
        ["With the order", "30%"],
        ["On delivery to site of all equipment", "50%"],
        ["After the site test has passed and the handover is complete", "20%"],
    ], [120, 50]))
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
