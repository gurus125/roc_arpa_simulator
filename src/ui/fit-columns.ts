/**
 * The two columns of data panels beside the radar picture are scaled to fit the window: as large as their height
 * allows, so that the panels fill it without empty gaps (and the text is as large as it can be), and no larger than
 * their width allows, so that nothing is cut off at the side, whatever fonts the computer has.
 *
 * A column is drawn at scale z with CSS `zoom` (`--z`, see .ccolumn in index.template.html). Both columns get the same
 * scale, so that the text is the same size on both sides. The scale is worked out again when the window changes size,
 * and made smaller (never larger) when a panel grows (watched with a ResizeObserver, so that the constant changes of the
 * readouts cost nothing), so that the screen does not jump while it is used.
 */

/** Smallest and largest scale. The smallest keeps the text readable; the largest keeps a very tall window sensible. */
export const FIT_MIN = 0.8;
export const FIT_MAX = 1.6;
/** Space left between the panels of a column at the fitted scale, CSS pixels before zoom. */
const GAP_PX = 6;

/**
 * The scale at which panels of these natural heights (measured at scale 1, `gap` between them) fill `available`
 * pixels of height. Pure, for the tests.
 */
export function heightFit(available: number, panelHeights: number[], gap = GAP_PX): number {
  const need = panelHeights.reduce((a, b) => a + b, 0) + gap * Math.max(0, panelHeights.length - 1);
  if (need <= 0 || available <= 0) return 1;
  return Math.min(FIT_MAX, Math.max(FIT_MIN, available / need));
}

const columns = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(".ccolumn")].filter((c) => c.offsetParent !== null);

const setZ = (z: number): void => {
  for (const c of document.querySelectorAll<HTMLElement>(".ccolumn")) c.style.setProperty("--z", z.toFixed(3));
};

/** Whether anything inside a column reaches past its right edge (cut off), at the scale now set. */
function overflows(col: HTMLElement): boolean {
  const right = col.getBoundingClientRect().right + 0.5;
  for (const el of col.querySelectorAll<HTMLElement>("button, span, b, i, label, select, input, td, th, h3, div")) {
    if (el.offsetParent === null) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > right) return true;
    // Text cut short inside its own box (a key's label wider than the key).
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible" && el.clientWidth > 0) return true;
  }
  return false;
}

/** Whether a column, or a panel in it, is taller than the room it has (its foot cut off), at the scale now set. */
function tooTall(col: HTMLElement): boolean {
  if (col.scrollHeight > col.clientHeight + 1) return true;
  return [...col.children].some((p) => p instanceof HTMLElement && p.offsetParent !== null && p.scrollHeight > p.clientHeight + 1);
}

const misfit = (cols: HTMLElement[]): boolean => cols.some((c) => tooTall(c) || overflows(c));

let current = 1;

/** Work the scale out afresh (on load and when the window changes size). */
export function fitColumns(): void {
  const cols = columns();
  if (cols.length === 0) return;
  setZ(1);
  let z = FIT_MAX;
  for (const c of cols) {
    const panels = [...c.children].filter((x): x is HTMLElement => x instanceof HTMLElement && x.offsetParent !== null);
    const heights = panels.map((p) => p.offsetHeight);
    // At scale 1 the column's height is the space available (its CSS height divides by --z).
    z = Math.min(z, heightFit(c.clientHeight, heights));
  }
  current = shrinkToWidth(cols, z);
}

/**
 * From scale z down, the largest scale at which nothing in any column is cut off, at the side or at the foot: at a
 * larger scale a row of keys can wrap onto a second line, so the panels grow taller than they measured at scale 1.
 */
function shrinkToWidth(cols: HTMLElement[], z: number): number {
  let s = z;
  setZ(s);
  for (let i = 0; i < 40 && s > FIT_MIN && misfit(cols); i++) {
    s = Math.max(FIT_MIN, s - 0.02);
    setZ(s);
  }
  return s;
}

/** After a panel has grown: make the scale smaller if the columns no longer fit; never larger. */
function refitDown(): void {
  const cols = columns();
  if (cols.length === 0) return;
  if (!misfit(cols)) return;
  current = shrinkToWidth(cols, current);
}

/** Start fitting: now, when the fonts have loaded, when the window changes size, and when a panel grows. */
export function initFitColumns(): void {
  if (typeof window === "undefined") return;
  let t: ReturnType<typeof setTimeout> | null = null;
  const later = (f: () => void, ms: number): void => {
    if (t) clearTimeout(t);
    t = setTimeout(f, ms);
  };
  fitColumns();
  void document.fonts?.ready.then(() => fitColumns());
  window.addEventListener("resize", () => later(fitColumns, 150));
  // A panel that grows (a target selected, a list filled in) may no longer fit: watch the panels' sizes, not every
  // change of text (readouts change many times a second), and check at most every 0.5 s.
  let pending = false;
  const ro = new ResizeObserver(() => {
    if (pending) return;
    pending = true;
    setTimeout(() => {
      pending = false;
      refitDown();
    }, 500);
  });
  for (const c of document.querySelectorAll(".ccolumn")) {
    ro.observe(c);
    for (const panel of c.children) ro.observe(panel);
  }
  // Once more when the page has settled (the panels filled in), and whenever the start dialog is closed.
  requestAnimationFrame(() => fitColumns());
  setTimeout(fitColumns, 1200);
  document.addEventListener("click", (ev) => {
    if ((ev.target as HTMLElement | null)?.closest?.("#lgStart, #lgSkip")) requestAnimationFrame(() => fitColumns());
  }, true);
}
