// What the promo video adds on top of the simulator's own page while it is recorded: captions, the title and
// end cards, a mouse pointer (a headless browser draws none), a short "time skip" note, and a frozen picture
// used to cross-fade from one moment (or one page) to the next. `overlayInit` is handed to Playwright's
// addInitScript, so it runs inside every page before the simulator's own code and must stay self-contained.
// Nothing here changes the simulator: the overlay only draws over it and lets mouse events pass through.

/** Colours of the simulator's own scheme (README, "Colours"). */
export const PROMO_COLOURS = { navy: "#061329", navy2: "#0A1D3A", line: "#24466F", cyan: "#00BFFF", amber: "#FFC928", text: "#EAF2FF", muted: "#91A8C5" };

export function overlayInit(cfg) {
  if (window.__promo) return;
  const FONT = cfg && cfg.font ? cfg.font : '"DejaVu Sans", sans-serif';
  const C = (cfg && cfg.colours) || { navy: "#061329", navy2: "#0A1D3A", line: "#24466F", cyan: "#00BFFF", amber: "#FFC928", text: "#EAF2FF", muted: "#91A8C5" };

  // Pages that are not being recorded draw fewer frames, so that the page being recorded keeps its frame rate.
  // The simulator steps its clock by the real time between frames, so a slower page still runs at the right speed.
  const nativeRaf = window.requestAnimationFrame.bind(window);
  window.__promoRafMs = 0;
  window.requestAnimationFrame = function (cb) {
    const d = window.__promoRafMs || 0;
    if (d <= 0) return nativeRaf(cb);
    return window.setTimeout(() => nativeRaf(cb), d);
  };
  const frame = () => new Promise((r) => nativeRaf(() => nativeRaf(() => r())));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const css = `
  #promoRoot, #promoRoot * { box-sizing: border-box; pointer-events: none; }
  #promoRoot { position: fixed; inset: 0; z-index: 2147483000; font-family: ${FONT}; -webkit-font-smoothing: antialiased; }
  #promoFreeze { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh; opacity: 0; display: block; z-index: 1; }
  #promoDip { position: fixed; inset: 0; z-index: 2; opacity: 0; background: radial-gradient(1300px 900px at 50% 50%, ${C.navy2} 0%, ${C.navy} 75%); }
  #promoCap { position: fixed; left: 50%; max-width: 1010px; padding: 16px 34px 18px 40px; z-index: 3;
    background: rgba(6, 19, 41, 0.88); border: 1px solid rgba(36, 70, 111, 0.95); border-radius: 8px;
    box-shadow: 0 14px 44px rgba(0, 0, 0, 0.5); color: #ffffff; opacity: 0; transform: translate(-50%, 14px);
    transition: opacity 0.45s ease, transform 0.45s ease; }
  #promoCap.bottom { bottom: 42px; top: auto; }
  #promoCap.top { top: 64px; bottom: auto; transform: translate(-50%, -14px); }
  #promoCap.show { opacity: 1; transform: translate(-50%, 0); }
  #promoCap.solid { background: rgba(6, 19, 41, 0.97); }
  #promoCap::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 7px; background: ${C.cyan};
    border-radius: 8px 0 0 8px; box-shadow: 0 0 14px rgba(0, 191, 255, 0.55); }
  #promoCap .h { font-size: 38px; font-weight: 700; line-height: 1.22; letter-spacing: 0.2px; white-space: nowrap; }
  #promoCap .s { font-size: 34px; font-weight: 400; line-height: 1.25; margin-top: 4px; color: #d9e8f8; white-space: nowrap; }
  #promoCap .s:empty { display: none; }
  #promoBadge { position: fixed; left: 50%; top: 132px; transform: translate(-50%, -8px); z-index: 3; opacity: 0;
    padding: 9px 24px 10px 20px; border-radius: 40px; background: rgba(6, 19, 41, 0.9); border: 2px solid ${C.cyan};
    color: #ffffff; font-size: 34px; font-weight: 700; display: flex; align-items: center; gap: 14px;
    transition: opacity 0.4s ease, transform 0.4s ease; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45); }
  #promoBadge.show { opacity: 1; transform: translate(-50%, 0); }
  #promoBadge svg { width: 34px; height: 34px; }
  #promoCard { position: fixed; inset: 0; z-index: 4; opacity: 0; transition: opacity 0.8s ease; overflow: hidden;
    background: radial-gradient(1300px 900px at 74% 50%, #0f2b52 0%, ${C.navy2} 38%, ${C.navy} 78%); color: ${C.text}; }
  #promoCard.show { opacity: 1; }
  #promoCard .radar { position: absolute; border-radius: 50%; }
  #promoCard .radar .ring { position: absolute; border: 2px solid rgba(64, 120, 180, 0.55); border-radius: 50%; }
  #promoCard .radar .cross { position: absolute; background: rgba(64, 120, 180, 0.35); }
  #promoCard .radar .sweep { position: absolute; inset: 0; border-radius: 50%; will-change: transform;
    background: conic-gradient(from 0deg, rgba(0, 191, 255, 0) 0deg, rgba(0, 191, 255, 0) 290deg, rgba(0, 191, 255, 0.16) 340deg, rgba(0, 191, 255, 0.55) 359deg, rgba(0, 191, 255, 0) 360deg);
    animation: promoSpin 2.5s linear infinite; }
  #promoCard .radar .blip { position: absolute; width: 14px; height: 9px; border-radius: 50%; background: ${C.amber};
    box-shadow: 0 0 10px rgba(255, 201, 40, 0.8); opacity: 0.75; }
  @keyframes promoSpin { to { transform: rotate(360deg); } }
  #promoCard .txt { position: absolute; left: 150px; top: 50%; transform: translateY(-50%); }
  #promoCard .over { font-size: 26px; letter-spacing: 7px; text-transform: uppercase; color: ${C.cyan}; font-weight: 700; }
  #promoCard .title { font-size: 104px; line-height: 1.06; font-weight: 700; color: #ffffff; margin-top: 18px; letter-spacing: -1px; }
  #promoCard.end .title { font-size: 66px; line-height: 1.1; letter-spacing: 0; }
  #promoCard .rule { width: 190px; height: 6px; background: ${C.cyan}; border-radius: 3px; margin: 34px 0 30px; box-shadow: 0 0 16px rgba(0, 191, 255, 0.5); }
  #promoCard.end .rule { margin: 26px 0 30px; }
  #promoCard .sub { font-size: 46px; color: #cfe2f7; line-height: 1.25; }
  #promoCard .lines { list-style: none; margin: 0; padding: 0; }
  #promoCard .lines li { font-size: 39px; line-height: 1.32; margin: 0 0 16px; padding-left: 46px; position: relative; color: #f2f7ff; }
  #promoCard .lines li::before { content: ""; position: absolute; left: 0; top: 17px; width: 18px; height: 18px; border-radius: 3px;
    background: ${C.cyan}; box-shadow: 0 0 10px rgba(0, 191, 255, 0.6); }
  #promoCard .contact { margin-top: 34px; padding-top: 26px; border-top: 2px solid rgba(36, 70, 111, 0.95); font-size: 44px; font-weight: 700;
    color: #ffffff; max-width: 1580px; line-height: 1.25; overflow-wrap: anywhere; white-space: pre-line; }
  #promoCard .foot { position: absolute; left: 150px; bottom: 46px; font-size: 26px; color: ${C.muted}; letter-spacing: 0.4px; }
  #promoCard .in { opacity: 0; transform: translateY(18px); transition: opacity 0.7s ease, transform 0.7s ease; }
  #promoCard .in.on { opacity: 1; transform: none; }
  #promoPtr { position: fixed; left: 0; top: 0; z-index: 5; width: 34px; height: 40px; opacity: 0; transition: opacity 0.25s ease;
    will-change: transform; filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.65)); }
  #promoPtr.show { opacity: 1; }
  #promoPtr svg { width: 34px; height: 40px; display: block; transform-origin: 3px 2px; transition: transform 0.08s ease; }
  #promoPtr.down svg { transform: scale(0.86); }
  .promoRipple { position: fixed; z-index: 5; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%;
    border: 4px solid ${C.cyan}; box-shadow: 0 0 18px rgba(0, 191, 255, 0.7); opacity: 0.95; transform: scale(0.15);
    animation: promoRipple 0.55s ease-out forwards; }
  @keyframes promoRipple { to { transform: scale(1); opacity: 0; } }`;

  const el = (tag, attrs = {}, kids = []) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") e.textContent = v;
      else e.setAttribute(k, v);
    }
    for (const k of kids) e.appendChild(k);
    return e;
  };

  let root = null;
  let cap = null;
  let badge = null;
  let card = null;
  let freeze = null;
  let dipEl = null;
  let ptr = null;
  const pos = { x: -200, y: -200 };
  let ptrWanted = false;

  const build = () => {
    if (root) return;
    const style = el("style", { id: "promoStyle", text: css });
    (document.head || document.documentElement).appendChild(style);
    root = el("div", { id: "promoRoot" });
    freeze = el("img", { id: "promoFreeze", alt: "" });
    dipEl = el("div", { id: "promoDip" });
    cap = el("div", { id: "promoCap", class: "bottom" }, [el("div", { class: "h" }), el("div", { class: "s" })]);
    badge = el("div", { id: "promoBadge" });
    card = el("div", { id: "promoCard" });
    ptr = el("div", { id: "promoPtr" });
    ptr.innerHTML = '<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M3 2 L3 31 L10.5 24.2 L16 36.5 L21.4 34.1 L16.1 22.2 L26.5 22 Z" fill="#ffffff" stroke="#061329" stroke-width="2.2" stroke-linejoin="round"/></svg>';
    root.append(freeze, dipEl, cap, badge, card, ptr);
    document.body.appendChild(root);
    place();
  };
  const place = () => {
    if (ptr) ptr.style.transform = `translate3d(${pos.x - 3}px, ${pos.y - 2}px, 0)`;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();

  // The pointer follows the real mouse events that Playwright sends, so it is always where the click lands.
  window.addEventListener("mousemove", (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
    place();
  }, true);
  window.addEventListener("mousedown", (e) => {
    if (!root) return;
    ptr.classList.add("down");
    if (ptrWanted) {
      const r = el("div", { class: "promoRipple" });
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      root.appendChild(r);
      setTimeout(() => r.remove(), 700);
    }
  }, true);
  window.addEventListener("mouseup", () => ptr && ptr.classList.remove("down"), true);

  const radarMotif = (cx, cy, r, opacity, blips) => {
    const d = el("div", { class: "radar" });
    Object.assign(d.style, { left: `${cx - r}px`, top: `${cy - r}px`, width: `${2 * r}px`, height: `${2 * r}px`, opacity: String(opacity) });
    for (const f of [0.25, 0.5, 0.75, 1]) {
      const ring = el("div", { class: "ring" });
      const rr = r * f - 1;
      Object.assign(ring.style, { left: `${r - rr}px`, top: `${r - rr}px`, width: `${2 * rr}px`, height: `${2 * rr}px` });
      d.appendChild(ring);
    }
    const h = el("div", { class: "cross" });
    Object.assign(h.style, { left: "0px", top: `${r - 1}px`, width: `${2 * r}px`, height: "2px" });
    const v = el("div", { class: "cross" });
    Object.assign(v.style, { left: `${r - 1}px`, top: "0px", width: "2px", height: `${2 * r}px` });
    d.append(h, v, el("div", { class: "sweep" }));
    for (const [bx, by] of blips) {
      const b = el("div", { class: "blip" });
      Object.assign(b.style, { left: `${r + bx * r - 7}px`, top: `${r + by * r - 4}px` });
      d.appendChild(b);
    }
    return d;
  };

  window.__promo = {
    ready: () => !!root,
    /** A caption: a headline and a second line, at the bottom (lower third) or the top of the screen. */
    caption(head, sub = "", where = "bottom", solid = false) {
      build();
      cap.className = where + (solid ? " solid" : "");
      cap.querySelector(".h").textContent = head;
      cap.querySelector(".s").textContent = sub;
      void cap.offsetWidth;
      cap.classList.add("show");
    },
    hideCaption() {
      if (cap) cap.classList.remove("show");
    },
    badge(text) {
      build();
      badge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#00BFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2.2"/></svg>';
      badge.appendChild(el("span", { text }));
      void badge.offsetWidth;
      badge.classList.add("show");
    },
    hideBadge() {
      if (badge) badge.classList.remove("show");
    },
    /** The title or end card, over the whole screen. Text only (no markup), so a contact line is shown as typed. */
    async card(c, instant = false) {
      build();
      card.innerHTML = "";
      card.className = c.kind === "end" ? "end" : "title";
      const end = c.kind === "end";
      const blank = !c.title && !c.titleLines;
      if (!blank) {
        const motif = el("div", { class: "in" });
        motif.appendChild(end
          ? radarMotif(1880, 560, 320, 0.3, [[-0.42, -0.35], [-0.3, 0.5], [-0.6, 0.28], [-0.55, -0.2]])
          : radarMotif(1490, 540, 400, 0.62, [[0.42, -0.35], [-0.3, 0.52], [0.62, 0.36], [-0.56, -0.18], [0.12, 0.74], [0.2, -0.66]]));
        card.appendChild(motif);
      }
      const txt = el("div", { class: "txt" });
      const parts = [];
      if (c.over) parts.push(el("div", { class: "over in", text: c.over }));
      if (!blank) {
        const title = el("div", { class: "title in" });
        for (const [i, line] of (c.titleLines || [c.title]).entries()) {
          if (i > 0) title.appendChild(el("br"));
          title.appendChild(document.createTextNode(line));
        }
        parts.push(title, el("div", { class: "rule in" }));
      }
      if (c.subtitle) parts.push(el("div", { class: "sub in", text: c.subtitle }));
      if (c.lines && c.lines.length) parts.push(el("ul", { class: "lines" }, c.lines.map((l) => el("li", { class: "in", text: l }))));
      if (c.contact) parts.push(el("div", { class: "contact in", text: c.contact }));
      txt.append(...parts);
      card.appendChild(txt);
      if (c.foot) card.appendChild(el("div", { class: "foot in", text: c.foot }));
      const items = [...card.querySelectorAll(".in")];
      if (instant) {
        card.style.transition = "none";
        card.classList.add("show");
        void card.offsetWidth;
        card.style.transition = "";
      } else {
        void card.offsetWidth;
        card.classList.add("show");
      }
      await frame();
      const step = c.stepMs ?? 160;
      const first = c.firstMs ?? 250;
      items.forEach((it, i) => setTimeout(() => it.classList.add("on"), first + i * step));
      return items.length;
    },
    hideCard(ms = 800) {
      if (!card) return;
      card.style.transition = `opacity ${ms}ms ease`;
      card.classList.remove("show");
      setTimeout(() => { if (!card.classList.contains("show")) card.innerHTML = ""; }, ms + 50);
    },
    /** Cover the page with a still picture (the last frame recorded), exactly as it was on the screen. */
    async freeze(url) {
      build();
      freeze.style.transition = "none";
      freeze.src = url;
      try {
        await freeze.decode();
      } catch {
        await wait(150);
      }
      freeze.style.opacity = "1";
      await frame();
      await frame();
      return true;
    },
    /** Fade the still picture out, showing the live page under it: a cross-fade. */
    async unfreeze(ms = 700) {
      if (!freeze) return;
      freeze.style.transition = `opacity ${ms}ms ease-in-out`;
      void freeze.offsetWidth;
      freeze.style.opacity = "0";
      await wait(ms + 40);
      freeze.removeAttribute("src");
    },
    /** From the still picture to the live page through the navy of the simulator's own panels (a dip). */
    async dip(outMs = 380, inMs = 480) {
      build();
      dipEl.style.transition = `opacity ${outMs}ms ease-in`;
      void dipEl.offsetWidth;
      dipEl.style.opacity = "1";
      await wait(outMs + 30);
      freeze.style.transition = "none";
      freeze.style.opacity = "0";
      freeze.removeAttribute("src");
      await frame();
      dipEl.style.transition = `opacity ${inMs}ms ease-out`;
      void dipEl.offsetWidth;
      dipEl.style.opacity = "0";
      await wait(inMs + 30);
    },
    pointer(show) {
      build();
      ptrWanted = !!show;
      ptr.classList.toggle("show", !!show);
    },
    /** Scroll an element smoothly to a position, with an easing curve, at the page's full frame rate. */
    async scrollTo(selector, top, ms = 1000) {
      const box = document.querySelector(selector);
      if (!box) return false;
      const from = box.scrollTop;
      const to = Math.max(0, Math.min(top, box.scrollHeight - box.clientHeight));
      const t0 = performance.now();
      await new Promise((res) => {
        const stepFn = () => {
          const k = Math.min(1, (performance.now() - t0) / ms);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          box.scrollTop = from + (to - from) * e;
          if (k < 1) nativeRaf(stepFn);
          else res();
        };
        nativeRaf(stepFn);
      });
      return true;
    },
  };
}
