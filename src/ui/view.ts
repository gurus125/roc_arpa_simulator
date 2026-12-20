import { G, K, bgOuter, echoColour, landEchoColour, pic, ppiGradient } from "./palette";
import { Vec2, bearingOf, fromPolar, normalizeDeg, sub } from "../core/vec";
import { tssStrip } from "../core/tss";
import { rangeBearing } from "../core/nav";
import { pulseFor, radarPower, warmUpLeftSec, ringInterval, worldToDisplayNm, displayNmToWorld, toScreenNm, centreRef, toRef, screenRotation, measuredRotation, measuredHeading, logSpeed, routeAhead, radarSignalsLostText, depthContours, depthGridById, seaMarksOf, SeaMark, areaTideOf, tideClockH } from "../engine/index";
import { diamondStream } from "../core/tide";
import { AppState, ECHO_LIFETIME_S } from "./app";
import { ShipType, shipTypeById } from "../core/shipmodel";

/**
 * Sizes of own ship's symbol. IEC 62288 gives them in millimetres at a viewing distance of 1 m;
 * they are taken here at 96 pixels to the inch (3.78 pixels to the millimetre), the size a CSS
 * pixel is defined to be.
 */
export const ownShipSymbol = {
  /** Beam line: at least 5 mm each side of the reference point (symbol 1.4). */
  beamLineHalfPx: 19,
  /** The outline is not used when the ship's beam would be less than 3 mm on the screen (symbol 1.1a). */
  minBeamPx: 11.3,
};

/**
 * The radar antenna mark (IEC 62288 Annex A, symbol 1.2): crossed lines 1 to 2 mm long in all, at the
 * antenna's place on own ship's outline. Returns its centre in pixels from the reference point (x to
 * starboard, y ahead) and the half-length of each line, or null when the outline is not shown.
 */
export function antennaMarkPx(offsetM: { ahead: number; stbd: number }, type: Pick<ShipType, "lengthM" | "beamM"> | null, pxPerNm: number): { x: number; y: number; halfPx: number } | null {
  if (!ownOutline(type, pxPerNm)) return null;
  // 6 pixels in all: 1.6 mm at 3.78 pixels to the millimetre.
  return { x: (offsetM.stbd / 1852) * pxPerNm, y: (offsetM.ahead / 1852) * pxPerNm, halfPx: 3 };
}

/**
 * Own ship's outline to the scale of the picture, as points in pixels (x to starboard, y ahead)
 * round the middle of the ship, or null when the ship's beam would show smaller than 3 mm or the
 * ship's size is not known. `pxPerNm` is the scale of the picture.
 */
export function ownOutline(type: Pick<ShipType, "lengthM" | "beamM"> | null, pxPerNm: number): { x: number; y: number }[] | null {
  if (!type) return null;
  const L = (type.lengthM / 1852) * pxPerNm;
  const B = (type.beamM / 1852) * pxPerNm;
  if (B < ownShipSymbol.minBeamPx) return null;
  // A ship's plan: square stern, parallel sides, the bow tapering over the forward fifth of the length.
  return [
    { x: -B / 2, y: -L / 2 }, { x: -B / 2, y: L * 0.3 }, { x: 0, y: L / 2 }, { x: B / 2, y: L * 0.3 }, { x: B / 2, y: -L / 2 },
  ];
}
import { drawArpa, drawArpaHud, hudText } from "./arpa-view";
import { HitKind } from "../engine/scan";

type Ctx = CanvasRenderingContext2D;

const MARGIN = 34;
const KIND_COLOUR: Record<HitKind, string> = {
  target: "#9dffb0",
  coast: "#7dff9f",
  multiple: "#6fe08a",
  sidelobe: "#6fe08a",
  "sea-clutter": "#4fbf70",
  "rain-clutter": "#58c47a",
  noise: "#3f9f5c",
  racon: "#c8ff9d",
  sart: "#c8ff9d",
  ramark: "#c8ff9d",
  "second-trace": "#9dffb0",
  interference: "#8fe8a8",
  false: "#9dffb0",
  indirect: "#9dffb0",
  "power-line": "#9dffb0",
};

function fmtNm(x: number): string {
  return x < 1 ? x.toFixed(2).replace(/0$/, "") : String(x);
}

export function radarGeometry(size: number, rangeNm: number): { cx: number; cy: number; R: number; k: number } {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - MARGIN;
  return { cx, cy, R, k: R / rangeNm };
}

/** Draw the whole PPI into a square canvas of `size` CSS pixels. */
export function drawPpi(ctx: Ctx, size: number, app: AppState): void {
  const w = app.world;
  const ds = app.display;
  const c = w.radar.controls;
  const { cx, cy, R, k } = radarGeometry(size, c.rangeNm);
  /** True frame to screen. */
  const orient = screenRotation(w, ds);
  /** Gyro (measured) frame to screen: EBL and bearing scale. */
  const orientM = measuredRotation(w, ds);
  const px = (v: { x: number; y: number }): { x: number; y: number } => ({ x: cx + v.x * k, y: cy - v.y * k });
  const ownNm = worldToDisplayNm(w, ds, w.own.pos);
  const own = px(ownNm);
  const brill = Math.min(1.4, c.brilliance / 70);
  const dirOf = (screenDeg: number): { dx: number; dy: number } => {
    const a = (screenDeg * Math.PI) / 180;
    return { dx: Math.sin(a), dy: -Math.cos(a) };
  };

  ctx.save();
  ctx.fillStyle = bgOuter();
  ctx.fillRect(0, 0, size, size);
  // Switched off, or warming up: the display shows nothing but the state of the radar.
  const pwr = radarPower(w);
  if (pwr === "off" || pwr === "warming") {
    const hudM = hudText(size);
    ctx.textAlign = "center";
    ctx.fillStyle = G("#ffb347");
    ctx.font = `bold ${hudM.big}px monospace`;
    const left = Math.ceil(warmUpLeftSec(w));
    ctx.fillText(pwr === "off" ? "RADAR OFF" : `WARMING UP ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`, size / 2, size / 2);
    ctx.font = `${hudM.fs}px monospace`;
    ctx.fillStyle = G("#8fd9a6");
    ctx.fillText(pwr === "off" ? "Press the RADAR key to switch on" : "Then STANDBY: press the RADAR key to transmit", size / 2, size / 2 + 2 * hudM.lh);
    ctx.restore();
    return;
  }
  const PC = pic();
  {
    const [inner, outer] = ppiGradient();
    const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    gr.addColorStop(0, inner);
    gr.addColorStop(1, outer);
    ctx.fillStyle = gr;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  // Range rings
  const step = ringInterval(c.rangeNm);
  ctx.strokeStyle = PC.ring;
  ctx.lineWidth = 1;
  ctx.fillStyle = PC.ringText;
  ctx.font = "11px monospace";
  // While the "graphics off" key is held, everything drawn over the radar video is left out, so that only the
  // video and the trails remain (IEC 62288 6.2.2.1; IEC 62388 8.2.3.1 lets the heading line go with the rest).
  const gfx = !app.hlOff;
  // Rings are centred on own ship, so they follow it when the picture is off-centred or in true motion.
  for (let r = step; gfx && app.ringsOn && r <= c.rangeNm * 2 + 1e-9; r += step) {
    ctx.beginPath();
    ctx.arc(own.x, own.y, r * k, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillText(fmtNm(Math.round(r * 100) / 100), own.x + 4, own.y - r * k - 3);
  }

  // Blind (shadow) sectors, as a study aid
  if (app.showShadow) {
    ctx.fillStyle = G("rgba(255,90,90,0.16)");
    for (const s of w.radar.shadowSectors) {
      const a0 = (w.own.heading - orient + s.from - 90) * (Math.PI / 180);
      let width = normalizeDeg(s.to - s.from);
      if (width === 0) width = 1;
      ctx.beginPath();
      ctx.moveTo(own.x, own.y);
      ctx.arc(own.x, own.y, R * 2, a0, a0 + (width * Math.PI) / 180);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Trails
  if (app.trailMode !== "off") {
    ctx.fillStyle = PC.trail;
    const ctr = centreRef(w, ds);
    for (const t of w.targets) {
      const dots = app.trails.recent(t.id, w.time, app.trailMinutes);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]!;
        const age = (w.time - d.time) / (app.trailMinutes * 60);
        const v =
          app.trailMode === "relative"
            ? toScreenNm({ e: d.rel.e, n: d.rel.n }, orient)
            : toScreenNm({ e: d.ref.e - ctr.e, n: d.ref.n - ctr.n }, orient);
        const p =
          app.trailMode === "relative" ? px({ x: ownNm.x + v.x, y: ownNm.y + v.y }) : px(v);
        ctx.globalAlpha = Math.max(0.15, 0.8 * (1 - age));
        ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Echoes
  const named = new Map<number, { x: number; y: number }>();
  // The display's spot: the smallest mark an echo of a vessel, buoy or other solid target makes on the screen, however
  // small the target is at this range (as a real display's dot makes it visible). Clutter and noise keep their true
  // size, so their grain stays fine. Display only: the radar picture's physics (beamwidth, pulse length) are unchanged.
  const spot = Math.max(4.5, R * 0.012);
  // Echoes are drawn in batches: the shapes of one colour and one brightness level together, so that the canvas
  // changes its colour and transparency a few dozen times a frame instead of once for every echo (thousands). Each
  // shape is still filled on its own, so overlapping echoes still add up in brightness as before. The brightness is
  // rounded to 1/64 (invisible); arcs are filled as ring sectors, the same shape as the stroked arc they replace.
  /** Echoes fade with the time since they were painted (afterglow). */
  const fade = 1 / (ECHO_LIFETIME_S * 0.38);
  const LEVELS = 64;
  /** Draw order: clutter and noise first, land next, then the rest, solid targets last (on top). */
  const layer = (kind: HitKind): number => (kind === "sea-clutter" || kind === "rain-clutter" || kind === "noise" || kind === "interference" ? 0 : kind === "coast" ? 1 : kind === "target" ? 3 : 2);
  type Batch = { colour: string; alpha: number; order: number; shapes: number[] };
  const batches = new Map<number, Batch>();
  const colourCache = new Map<HitKind, string>();
  const colourOf = (kind: HitKind): string => {
    let c = colourCache.get(kind);
    if (c === undefined) {
      c = kind === "coast" ? landEchoColour(KIND_COLOUR[kind]) : echoColour(KIND_COLOUR[kind]);
      colourCache.set(kind, c);
    }
    return c;
  };
  const kindIndex = new Map<HitKind, number>();
  /** Put one echo into its batch; returns its position on the screen, or null when it has faded out. */
  const addEcho = (lh: (typeof app.hits)[number], into: Map<number, Batch>): { x: number; y: number } | null => {
    const h = lh.hit;
    const land = h.kind === "coast";
    const a = Math.min(land ? 0.8 : 1, h.strength * brill * Math.exp(-(app.wall - lh.born) * fade));
    if (a < 0.03) return null;
    const level = Math.min(LEVELS, Math.max(1, Math.round(a * LEVELS)));
    let ki = kindIndex.get(h.kind);
    if (ki === undefined) {
      ki = kindIndex.size;
      kindIndex.set(h.kind, ki);
    }
    const key = ki * (LEVELS + 1) + level;
    let b = into.get(key);
    if (!b) {
      b = { colour: colourOf(h.kind), alpha: level / LEVELS, order: layer(h.kind) * 1000 + level, shapes: [] };
      into.set(key, b);
    }
    const p = px(worldToDisplayNm(w, ds, h.pos));
    if (h.arcDeg !== undefined && h.depthNm !== undefined) {
      // Painted as the radar would: an arc as wide as the beam (plus the target), as deep as the pulse (plus the target).
      const dx = p.x - own.x;
      const dy = p.y - own.y;
      const r = Math.hypot(dx, dy);
      const solid = h.kind === "target";
      const depth = Math.max(solid ? spot : 2, h.depthNm * k);
      const half = Math.max((h.arcDeg * Math.PI) / 360, (solid ? spot / 2 : 1.2) / Math.max(r, 1));
      const ang = Math.atan2(dy, dx);
      const rMid = Math.max(h.outward ? r + depth / 2 : r, depth / 2);
      b.shapes.push(1, rMid - depth / 2, rMid + depth / 2, ang - half, ang + half);
    } else {
      const s = h.size;
      b.shapes.push(0, p.x - s / 2, p.y - s / 2, s, s);
    }
    return p;
  };
  const paintBatches = (list: Map<number, Batch>): void => {
    for (const b of [...list.values()].sort((x, y) => x.order - y.order)) {
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = b.colour;
      const sh = b.shapes;
      ctx.beginPath();
      for (let i = 0; i < sh.length; i += 5) {
        if (sh[i] === 0) {
          ctx.rect(sh[i + 1]!, sh[i + 2]!, sh[i + 3]!, sh[i + 4]!);
        } else {
          const ro = sh[i + 2]!, a0 = sh[i + 3]!, a1 = sh[i + 4]!;
          ctx.moveTo(own.x + ro * Math.cos(a0), own.y + ro * Math.sin(a0));
          ctx.arc(own.x, own.y, ro, a0, a1);
          ctx.arc(own.x, own.y, Math.max(0, sh[i + 1]!), a1, a0, true);
          ctx.closePath();
        }
      }
      ctx.fill("nonzero");
    }
  };
  const solidTargets = new Map<number, Batch>();
  for (const lh of app.hits) {
    const p = addEcho(lh, batches);
    if (p && lh.hit.kind === "target") {
      if (lh.hit.targetId !== undefined) named.set(lh.hit.targetId, p);
      addEcho(lh, solidTargets);
    }
  }
  paintBatches(batches);
  ctx.globalAlpha = 1;

  if (app.showNames) {
    ctx.fillStyle = G("#e8ffee");
    ctx.font = "11px sans-serif";
    for (const t of w.targets) {
      const p = named.get(t.id);
      if (p) ctx.fillText(t.name, p.x + 8, p.y - 6);
    }
  }

  // Heading line (can be suppressed for a moment to look for a small echo under it)
  // A heading marker error (instructor fault) paints the line off the ship's head.
  const hd = dirOf(w.own.heading - orient + (w.sensors.headingMarkerErrorDeg ?? 0));
  // Nav marks (radar map symbols), fixed to the ground.
  ctx.strokeStyle = G("#ff9cf0");
  ctx.lineWidth = 1.4;
  for (const m of gfx ? app.navMarks : []) {
    const s2 = px(worldToDisplayNm(w, ds, m));
    ctx.beginPath();
    ctx.moveTo(s2.x, s2.y - 7);
    ctx.lineTo(s2.x + 7, s2.y);
    ctx.lineTo(s2.x, s2.y + 7);
    ctx.lineTo(s2.x - 7, s2.y);
    ctx.closePath();
    ctx.stroke();
  }
  // Performance monitor: a plume of arcs astern whose length shows transmitter and receiver performance.
  if (app.pmOn) {
    const perf = Math.max(0, Math.min(1, w.radar.performance ?? 1));
    const full = 0.45 * R; // plume length with the set as new
    const base = (w.own.heading - orient + 180 - 90) * (Math.PI / 180);
    ctx.strokeStyle = G("#c8ff9d");
    ctx.lineWidth = 2;
    for (let r = 0.08 * R; r <= 0.08 * R + full * perf; r += 6) {
      ctx.beginPath();
      ctx.arc(own.x, own.y, r, base - 0.26, base + 0.26);
      ctx.stroke();
    }
    ctx.strokeStyle = G("rgba(200,255,157,0.45)");
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(own.x, own.y, 0.08 * R + full, base - 0.3, base + 0.3);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // The heading line is not painted while the heading marker signal is lost.
  if (!app.hlOff && !w.sensors.radarSignalsLost?.includes("heading-marker")) {
    ctx.strokeStyle = PC.heading;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(own.x, own.y);
    ctx.lineTo(own.x + hd.dx * R * 2, own.y + hd.dy * R * 2);
    ctx.stroke();
    // Stern line (IEC 62288 Annex A, symbol 1.5, optional): thin and dotted, from the reference point astern to the bearing scale.
    if (app.sternLine) {
      ctx.lineWidth = 1;
      ctx.setLineDash([1.5, 3]);
      ctx.beginPath();
      ctx.moveTo(own.x, own.y);
      ctx.lineTo(own.x - hd.dx * R * 2, own.y - hd.dy * R * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  if (gfx) {
  // EBL and VRM: EBL 1 and VRM 1 in teal, EBL 2 and VRM 2 in light blue (clear of the amber echoes and the alarm colours).
  ctx.strokeStyle = K("#00d6c9");
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 4]);
  if (app.ebl.on) {
    const d = dirOf(app.ebl.bearing - orientM);
    // EBL 1 may start from a fixed point instead of own ship (offset EBL).
    const o = app.eblOrigin ? px(worldToDisplayNm(w, ds, app.eblOrigin)) : own;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(o.x + d.dx * R * 4, o.y + d.dy * R * 4);
    ctx.stroke();
    if (app.eblOrigin) ctx.strokeRect(o.x - 3, o.y - 3, 6, 6);
  }
  // A VRM error (instructor fault) paints the ring at the wrong radius for its readout.
  const vrmK = 1 + (w.sensors.vrmErrorPct ?? 0) / 100;
  if (app.vrm.on) {
    ctx.beginPath();
    ctx.arc(own.x, own.y, app.vrm.range * vrmK * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = K("#8fb8ff");
  ctx.setLineDash([2, 4]);
  if (app.ebl2.on) {
    const d = dirOf(app.ebl2.bearing - orientM);
    ctx.beginPath();
    ctx.moveTo(own.x, own.y);
    ctx.lineTo(own.x + d.dx * R * 2, own.y + d.dy * R * 2);
    ctx.stroke();
  }
  if (app.vrm2.on) {
    ctx.beginPath();
    ctx.arc(own.x, own.y, app.vrm2.range * vrmK * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Radar map: navigation lines fixed to the ground (they need a ground-stabilised picture to stay on the land).
  ctx.strokeStyle = G("#ff9cf0");
  ctx.setLineDash([]);
  for (const ln of app.navLines) {
    ctx.beginPath();
    ln.forEach((q, i) => {
      const s = px(worldToDisplayNm(w, ds, q));
      if (i === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
      ctx.strokeRect(s.x - 2, s.y - 2, 4, 4);
    });
    ctx.stroke();
  }
  // Traffic separation schemes of the scenario (a radar map): the lane limits, the separation zone and the flow.
  for (const t of gfx ? w.tss : []) {
    const poly = (pts: Vec2[], fill: string | null, dash: number[]): void => {
      ctx.beginPath();
      pts.forEach((q, i) => {
        const s = px(worldToDisplayNm(w, ds, q));
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.setLineDash(dash);
      ctx.stroke();
    };
    ctx.strokeStyle = G("#ff9cf0");
    ctx.lineWidth = 1;
    const outer = t.zoneHalfWidthNm + t.laneWidthNm;
    poly(tssStrip(t, -outer, outer), null, [6, 5]);
    poly(tssStrip(t, -t.zoneHalfWidthNm, t.zoneHalfWidthNm), "rgba(255,156,240,0.13)", []);
    // Arrows down the middle of each lane, every 3 NM, pointing with the flow.
    const ab = bearingOf(sub(t.b, t.a));
    const axisLen = Math.hypot(t.b.e - t.a.e, t.b.n - t.a.n);
    const at = (off: number, along: number): Vec2 => {
      const s = tssStrip(t, off, off);
      const f = axisLen > 0 ? along / axisLen : 0;
      return { e: s[0]!.e + (s[1]!.e - s[0]!.e) * f, n: s[0]!.n + (s[1]!.n - s[0]!.n) * f };
    };
    for (let along = 1.5; along < axisLen; along += 3) for (const [off, brg] of [[t.zoneHalfWidthNm + t.laneWidthNm / 2, ab], [-(t.zoneHalfWidthNm + t.laneWidthNm / 2), ab + 180]] as const) {
      const c = px(worldToDisplayNm(w, ds, at(off, along)));
      const d = dirOf(brg - orient);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(c.x - d.dx * 14, c.y - d.dy * 14);
      ctx.lineTo(c.x + d.dx * 14, c.y + d.dy * 14);
      ctx.lineTo(c.x + d.dx * 6 - d.dy * 5, c.y + d.dy * 6 + d.dx * 5);
      ctx.moveTo(c.x + d.dx * 14, c.y + d.dy * 14);
      ctx.lineTo(c.x + d.dx * 6 + d.dy * 5, c.y + d.dy * 6 - d.dx * 5);
      ctx.stroke();
    }
  }
  // The charted coastline over the picture (a radar map), for comparing the echoes with the chart.
  if (gfx && app.coastOutline) {
    ctx.strokeStyle = G("#7fe0c8");
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    for (const c of w.coasts) {
      ctx.beginPath();
      c.points.forEach((q, i) => {
        const s = px(worldToDisplayNm(w, ds, q));
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      if (c.closed) ctx.closePath();
      ctx.stroke();
    }
  }
  // Approximate depth contours of a real area (engine/depth.ts), drawn as a radar map: a guide, not a chart. The
  // shallower lines are solid, the deeper ones dashed, each labelled with its depth in metres here and there.
  const dg = gfx && app.areaMap ? depthGridById(w.area) : null;
  const marks = gfx && app.areaMap ? seaMarksOf(w.area) : [];
  if (dg) {
    const mid = displayNmToWorld(w, ds, 0, 0);
    const reach = c.rangeNm * 1.45;
    ctx.strokeStyle = G("#6fa8dc");
    ctx.fillStyle = G("#6fa8dc");
    ctx.lineWidth = 0.9;
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const set of depthContours(dg)) {
      ctx.setLineDash(set.levelM <= 10 ? [] : [5, 4]);
      set.lines.forEach((line, li) => {
        const [bw, bs, be, bn] = set.boxes[li]!;
        if (bw > mid.e + reach || be < mid.e - reach || bs > mid.n + reach || bn < mid.n - reach) return;
        ctx.beginPath();
        line.forEach((q, i) => {
          const s = px(worldToDisplayNm(w, ds, q));
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        });
        ctx.stroke();
        // A label every 60 points along the line (about 15 NM of contour), on the screen only.
        for (let i = 20; i < line.length; i += 60) {
          const s = px(worldToDisplayNm(w, ds, line[i]!));
          if (Math.hypot(s.x - cx, s.y - cy) > R - 12) continue;
          ctx.fillStyle = "rgba(0,0,0,0.4)";
          ctx.fillRect(s.x - 9, s.y - 6, 18, 12);
          ctx.fillStyle = G("#6fa8dc");
          ctx.fillText(String(set.levelM), s.x, s.y);
        }
      });
    }
    ctx.setLineDash([]);
    ctx.textBaseline = "alphabetic";
  }
  // The area's buoys, beacons and lights (engine/seamarks.ts) as small symbols; names and lights on the short ranges.
  if (marks.length) {
    const mid = displayNmToWorld(w, ds, 0, 0);
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
    ctx.font = "10px monospace";
    ctx.textAlign = "left";
    for (const m of marks) {
      if (Math.hypot(m.pos.e - mid.e, m.pos.n - mid.n) > c.rangeNm * 1.45) continue;
      const s = px(worldToDisplayNm(w, ds, m.pos));
      drawSeaMark(ctx, s.x, s.y, m);
      if (c.rangeNm <= 3 && m.shape !== "danger") {
        ctx.fillStyle = K("#d8c8ff");
        ctx.fillText(m.name, s.x + 9, s.y - 3);
        if (m.light || m.racon) ctx.fillText([m.light, m.racon ? `Racon (${m.racon})` : ""].filter(Boolean).join("  "), s.x + 9, s.y + 9);
      }
    }
  }
  // Tidal diamonds of the scenario or the real area (core/tide.ts), as a chart shows them: a lettered diamond; with the
  // tide on, an arrow for the stream running there now (its length 12 px a knot).
  const tideDiamonds = gfx && app.areaMap ? (w.env.tide?.diamonds ?? areaTideOf(w.area)?.diamonds ?? []) : [];
  if (tideDiamonds.length) {
    ctx.setLineDash([]);
    ctx.lineWidth = 1.2;
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const col = K("#e070e0");
    for (const d of tideDiamonds) {
      const s = px(worldToDisplayNm(w, ds, d.pos));
      if (Math.hypot(s.x - cx, s.y - cy) > R - 8) continue;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - 8);
      ctx.lineTo(s.x + 7, s.y);
      ctx.lineTo(s.x, s.y + 8);
      ctx.lineTo(s.x - 7, s.y);
      ctx.closePath();
      ctx.stroke();
      ctx.fillText(d.id, s.x, s.y + 0.5);
      if (w.env.tide && w.env.tide.streams !== false) {
        const v = diamondStream(d, tideClockH(w), w.env.tide.springs);
        const len = Math.hypot(v.e, v.n) * 12;
        if (len > 2) {
          // The arrow in the display's frame: turn the stream as the picture is turned (heading or course up).
          const tip = px(worldToDisplayNm(w, ds, { e: d.pos.e + v.e, n: d.pos.n + v.n }));
          const dx = tip.x - s.x, dy = tip.y - s.y;
          const k = len / Math.max(1e-6, Math.hypot(dx, dy));
          const ux = dx * k / len, uy = dy * k / len;
          const x2 = s.x + ux * len, y2 = s.y + uy * len;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x2 - 5 * ux + 3 * uy, y2 - 5 * uy - 3 * ux);
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 5 * ux - 3 * uy, y2 - 5 * uy + 3 * ux);
          ctx.stroke();
        }
      }
    }
    ctx.textBaseline = "alphabetic";
  }
  // Own ship's route: legs dashed, waypoints as numbered circles, the next waypoint bold (IEC 62288 Annex A: waypoint and route).
  if (gfx && app.route.length > 0) {
    ctx.strokeStyle = G("#ffa24d");
    ctx.fillStyle = G("#ffa24d");
    ctx.lineWidth = 1.2;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    app.route.forEach((q, i) => {
      const s = px(worldToDisplayNm(w, ds, q));
      if (i === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "11px monospace";
    ctx.textAlign = "left";
    app.route.forEach((q, i) => {
      const s = px(worldToDisplayNm(w, ds, q));
      ctx.lineWidth = i === app.routeLeg + 1 ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillText(String(i + 1), s.x + 8, s.y - 6);
    });
  }
  // Man overboard mark: fixed to the ground where the key was pressed.
  if (app.mob) {
    const s = px(worldToDisplayNm(w, ds, app.mob.pos));
    ctx.strokeStyle = G("#ff5a5a");
    ctx.fillStyle = G("#ff5a5a");
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
    ctx.moveTo(s.x - 10, s.y);
    ctx.lineTo(s.x + 10, s.y);
    ctx.moveTo(s.x, s.y - 10);
    ctx.lineTo(s.x, s.y + 10);
    ctx.stroke();
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "left";
    ctx.fillText("MOB", s.x + 11, s.y - 8);
  }
  // Instructor only: tracks programmed for the targets, and the track being programmed now.
  if (app.showRoutes || app.routeEdit) {
    const track = (from: { e: number; n: number }, pts: { e: number; n: number }[], colour: string, numbered: boolean): void => {
      if (pts.length === 0) return;
      ctx.strokeStyle = colour;
      ctx.fillStyle = colour;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      const a = px(worldToDisplayNm(w, ds, from));
      ctx.moveTo(a.x, a.y);
      for (const q of pts) {
        const s = px(worldToDisplayNm(w, ds, q));
        ctx.lineTo(s.x, s.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      pts.forEach((q, i) => {
        const s = px(worldToDisplayNm(w, ds, q));
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
        ctx.stroke();
        if (numbered) ctx.fillText(String(i + 1), s.x + 5, s.y - 5);
      });
    };
    if (app.showRoutes) for (const t of w.targets) if (t.route && t.id !== app.routeEdit?.targetId) track(t.pos, routeAhead(t), G("#7fb7ff"), false);
    const ed = app.routeEdit;
    const edT = ed ? w.targets.find((t) => t.id === ed.targetId) : undefined;
    if (ed && edT) track(edT.pos, ed.points, "#ffb347", true);
  }
  // Parallel index lines: fixed to own ship, parallel to a chosen bearing, at a chosen distance off.
  ctx.strokeStyle = G("#7ad1ff");
  ctx.setLineDash([10, 4, 2, 4]);
  ctx.font = "10px monospace";
  ctx.fillStyle = G("#7ad1ff");
  app.pi.forEach((p, i) => {
    if (!p.on) return;
    const d = dirOf(p.bearing - orientM);
    const nx = -d.dy, ny = d.dx; // starboard side of the line's direction, on the screen
    const cxp = own.x + nx * p.range * k, cyp = own.y + ny * p.range * k;
    // A truncated line runs only the set distances from the point abeam of own ship.
    const fwd = p.ahead === null ? R * 3 : p.ahead * k;
    const back = p.astern === null ? R * 3 : p.astern * k;
    ctx.beginPath();
    ctx.moveTo(cxp - d.dx * back, cyp - d.dy * back);
    ctx.lineTo(cxp + d.dx * fwd, cyp + d.dy * fwd);
    ctx.stroke();
    ctx.fillText(`PI${i + 1}`, cxp + 4, cyp - 4);
  });
  ctx.setLineDash([]);

  // ARPA symbols, vectors and zones
  drawArpa(ctx, app, px, ownNm, k, size);
  // The echoes of solid targets once more, over the ARPA and AIS symbols: a symbol must not hide the echo it marks
  // (IMO A.823(19) 3.4.7, IEC 62288: radar video is not to be obscured by graphics).
  if (app.arpa.settings.showData !== false) {
    paintBatches(solidTargets);
    ctx.globalAlpha = 1;
  }

  // Own ship, as on a radar display (IEC 62288 Annex A, symbols 1.1a, 1.1c and 1.4): the minimised symbol, which
  // is the heading line with a beam line across it through the reference point; and, when the range scale is
  // short enough for the ship's beam to show, the ship's outline to scale. No circle is drawn round own ship.
  ctx.strokeStyle = PC.own;
  ctx.fillStyle = PC.own;
  ctx.lineWidth = 1.4;
  const beamHalf = ownShipSymbol.beamLineHalfPx;
  ctx.beginPath();
  ctx.moveTo(own.x - hd.dy * beamHalf, own.y + hd.dx * beamHalf);
  ctx.lineTo(own.x + hd.dy * beamHalf, own.y - hd.dx * beamHalf);
  ctx.stroke();
  const ownType = w.own.model ? shipTypeById(w.own.model.typeId) : null;
  const shape = ownOutline(ownType, k);
  // Radar antenna position (symbol 1.2, optional): only with the outline. The picture itself stays referenced to the reference point.
  const ant = app.antennaMark ? antennaMarkPx(app.antennaOffsetM, ownType, k) : null;
  if (ant) {
    const ax = own.x + hd.dx * ant.y - hd.dy * ant.x;
    const ay = own.y + hd.dy * ant.y + hd.dx * ant.x;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ax - ant.halfPx, ay);
    ctx.lineTo(ax + ant.halfPx, ay);
    ctx.moveTo(ax, ay - ant.halfPx);
    ctx.lineTo(ax, ay + ant.halfPx);
    ctx.stroke();
  }
  if (shape) {
    ctx.lineWidth = 2;
    ctx.beginPath();
    shape.forEach((q, i) => {
      // q.x to starboard, q.y ahead, pixels; hd is the direction of the ship's head on the screen.
      const sx = own.x + hd.dx * q.y - hd.dy * q.x;
      const sy = own.y + hd.dy * q.y + hd.dx * q.x;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.stroke();
  }

  // Cursor
  if (app.cursor) {
    const p = px(app.cursor);
    ctx.strokeStyle = G("rgba(255,255,255,0.7)");
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y);
    ctx.lineTo(p.x + 8, p.y);
    ctx.moveTo(p.x, p.y - 8);
    ctx.lineTo(p.x, p.y + 8);
    ctx.stroke();
  }

  }

  // Sweep line with a smooth fading tail. Not drawn while a radar signal is lost: there is no picture to paint.
  if (!radarSignalsLostText(w.sensors)) {
  const sweepScreen = w.own.heading - orient + app.sweep;
  const toCanvasRad = (screenDeg: number): number => ((screenDeg - 90) * Math.PI) / 180;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = PC.sweep(0.13 * (1 - i / 16));
    ctx.beginPath();
    ctx.moveTo(own.x, own.y);
    ctx.arc(own.x, own.y, R * 2, toCanvasRad(sweepScreen - (i + 1) * 2), toCanvasRad(sweepScreen - i * 2));
    ctx.closePath();
    ctx.fill();
  }
  const sd = dirOf(sweepScreen);
  ctx.strokeStyle = PC.sweepLine;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(own.x, own.y);
  ctx.lineTo(own.x + sd.dx * R * 2, own.y + sd.dy * R * 2);
  ctx.stroke();
  }
  ctx.restore();

  // Bearing scale (outside the clip)
  // The edge of the picture: by day a cyan ring with a soft glow.
  ctx.strokeStyle = PC.edge;
  ctx.lineWidth = 1.5;
  ctx.save();
  ctx.shadowColor = PC.edge;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PC.tick;
  ctx.fillStyle = PC.scaleText;
  ctx.lineWidth = 1;
  ctx.font = `600 ${Math.max(11, Math.min(14, Math.round(size / 80)))}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Numbered every 30 degrees, with a mark every 5 degrees; the 5 and 10 degree marks differ in length
  // (IEC 62388 9.10.2.1, IEC 62288 5.9.4.1).
  // Head-up: relative bearings, so the marks are fixed on the screen. North-up and course-up: the marks are at whole
  // true bearings (000, 005 ...), placed where those bearings are on the screen; with a course-up reference of 047.3
  // the mark labelled 060 is at 060, not at 060.3.
  const relative = ds.orientation === "head-up";
  for (let b = 0; b < 360; b += 5) {
    const d = dirOf(relative ? b : b - orientM);
    const major = b % 30 === 0;
    const len = major ? 10 : b % 10 === 0 ? 7 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + d.dx * R, cy + d.dy * R);
    ctx.lineTo(cx + d.dx * (R + len), cy + d.dy * (R + len));
    ctx.stroke();
    if (major) ctx.fillText(String(b).padStart(3, "0"), cx + d.dx * (R + 21), cy + d.dy * (R + 21));
  }
  const hm = dirOf(w.own.heading - orient);
  ctx.fillStyle = PC.own;
  ctx.beginPath();
  ctx.moveTo(cx + hm.dx * (R + 1), cy + hm.dy * (R + 1));
  ctx.lineTo(cx + hm.dx * (R + 11) - hm.dy * 5, cy + hm.dy * (R + 11) + hm.dx * 5);
  ctx.lineTo(cx + hm.dx * (R + 11) + hm.dy * 5, cy + hm.dy * (R + 11) - hm.dx * 5);
  ctx.closePath();
  ctx.fill();

  drawArpaHud(ctx, app, size);

  // In standby the graphics stay, with no echoes: say so in the middle of the picture.
  if (pwr === "standby") {
    const hudM = hudText(size);
    ctx.textAlign = "center";
    ctx.fillStyle = G("#ffb347");
    ctx.font = `bold ${hudM.big}px monospace`;
    ctx.fillText("STANDBY", size / 2, size / 2 - 3 * hudM.lh);
  } else if (radarSignalsLostText(w.sensors) || w.sensors.pictureFrozen) {
    // A permanent indication of the failed input (IMO MSC.192(79) 9), also when the ARPA and its alert list are off.
    const hudM = hudText(size);
    const lost = radarSignalsLostText(w.sensors);
    ctx.textAlign = "center";
    ctx.fillStyle = G("#ffb347");
    ctx.font = `bold ${hudM.big}px monospace`;
    ctx.fillText(lost ? "NO RADAR PICTURE" : "PICTURE FREEZE", size / 2, size / 2 - 3 * hudM.lh);
    ctx.font = `${hudM.fs}px monospace`;
    ctx.fillText(lost ? `SIGNAL LOST: ${lost}` : "The radar picture is not being updated", size / 2, size / 2 - 3 * hudM.lh + 1.6 * hudM.lh);
  }

  // The range, rings, presentation mode, band and pulse are shown in the PICTURE panel beside the picture,
  // so the corners of the square stay clear (IEC 62288 4.3.3: the picture separate from the data).
  ctx.restore();
}

/**
 * Bearing and range of a point on the display, from own ship, as the radar reads them.
 * `trueBearing` is gyro-referenced, so it includes any injected gyro error.
 */
export function readoutAt(app: AppState, world: { e: number; n: number }): { range: number; trueBearing: number; relBearing: number } {
  const r = rangeBearing(app.world.own.pos, world);
  const trueBearing = normalizeDeg(r.bearing + app.world.sensors.gyroErrorDeg);
  return { range: r.range, trueBearing, relBearing: normalizeDeg(trueBearing - measuredHeading(app.world)) };
}

export { fromPolar, toRef };

/** Colours of the sea mark symbols on the area map: a simplified chart style (IALA region A, as off India). */
const MARK = { red: "#e0453a", green: "#35b84a", yellow: "#f2c200", white: "#f2f2f2", magenta: "#d24bd2", dark: "#202020" };

/**
 * A sea mark's symbol at (x, y): a can (square) for a port-hand mark, a cone (triangle) for a starboard-hand mark, a
 * yellow diamond with its letter for a cardinal mark, rings for isolated danger and safe water, a cross for a special
 * mark; a beacon stands on a short stem; a light adds a magenta flare, a racon a magenta ring; a rock is a cross
 * (dotted when it dries or is awash), a wreck a hull with masts. Simplified: not the symbols of any chart or maker.
 */
export function drawSeaMark(ctx: Ctx, x: number, y: number, m: SeaMark): void {
  const fill = (c: string): void => {
    ctx.fillStyle = K(c);
    ctx.fill();
  };
  const line = (c: string): void => {
    ctx.strokeStyle = K(c);
    ctx.stroke();
  };
  ctx.save();
  ctx.lineWidth = 1;
  if (m.shape === "beacon") {
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y + 1);
    line(MARK.white);
    y -= 2;
  }
  switch (m.category) {
    case "rock":
      // A cross; dotted round when the rock covers and uncovers or is awash.
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + 4, y);
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x, y + 4);
      line(MARK.white);
      if (!/^Underwater/.test(m.name)) {
        ctx.fillStyle = K(MARK.white);
        for (const [dx, dy] of [[3, 3], [-3, 3], [3, -3], [-3, -3]] as const) ctx.fillRect(x + dx - 0.6, y + dy - 0.6, 1.2, 1.2);
      }
      break;
    case "wreck":
      // A hull: a line with three masts.
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      for (const dx of [-3, 0, 3]) {
        ctx.moveTo(x + dx, y - 3);
        ctx.lineTo(x + dx, y + 3);
      }
      line(MARK.white);
      break;
    case "port":
    case "preferred-port":
      ctx.beginPath();
      ctx.rect(x - 3.5, y - 3.5, 7, 7);
      fill(MARK.red);
      if (m.category === "preferred-port") {
        ctx.fillStyle = K(MARK.green);
        ctx.fillRect(x - 3.5, y - 1, 7, 2);
      }
      break;
    case "starboard":
    case "preferred-starboard":
      ctx.beginPath();
      ctx.moveTo(x, y - 4.5);
      ctx.lineTo(x + 4, y + 3.5);
      ctx.lineTo(x - 4, y + 3.5);
      ctx.closePath();
      fill(MARK.green);
      if (m.category === "preferred-starboard") {
        ctx.fillStyle = K(MARK.red);
        ctx.fillRect(x - 2.5, y, 5, 1.6);
      }
      break;
    case "north":
    case "east":
    case "south":
    case "west":
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 4, y);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 4, y);
      ctx.closePath();
      fill(MARK.yellow);
      ctx.fillStyle = K(MARK.dark);
      ctx.font = "bold 7px monospace";
      ctx.textAlign = "center";
      ctx.fillText(m.category[0]!.toUpperCase(), x, y + 2.5);
      break;
    case "isolated-danger":
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      fill(MARK.dark);
      ctx.lineWidth = 2;
      line(MARK.red);
      break;
    case "safe-water":
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      fill(MARK.white);
      ctx.lineWidth = 2;
      line(MARK.red);
      break;
    case "special":
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 3.5, y - 3.5);
      ctx.lineTo(x + 3.5, y + 3.5);
      ctx.moveTo(x + 3.5, y - 3.5);
      ctx.lineTo(x - 3.5, y + 3.5);
      line(MARK.yellow);
      break;
    case "major-light":
    case "minor-light":
      // A light on its own: a magenta star.
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? (m.category === "major-light" ? 6 : 4.5) : 2;
        const a = (k * Math.PI) / 5 - Math.PI / 2;
        if (k === 0) ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
        else ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
      }
      ctx.closePath();
      fill(MARK.magenta);
      break;
    default:
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      fill(MARK.white);
  }
  // A light on a buoy or beacon: a small flare leaning away from the symbol.
  if (m.light && m.shape !== "light") {
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 2);
    ctx.quadraticCurveTo(x + 10, y - 7, x + 8, y - 11);
    ctx.quadraticCurveTo(x + 5, y - 7, x + 2, y - 2);
    fill(MARK.magenta);
  }
  if (m.racon) {
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    line(MARK.magenta);
  }
  ctx.restore();
}
