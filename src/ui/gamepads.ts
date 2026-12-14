/**
 * The game controllers (USB control boxes: the radar control panel, the ship control unit) connected now, in the
 * browser's order. Browsers may give a box's readings only to the window that has the focus, so while the ship
 * control window is in front (the trainee has just touched it) the boxes are read through that window, and
 * through this page otherwise. A browser shows a box only after one of its buttons has been pressed.
 */
let other: () => Window | null = () => null;

/** Read the boxes also through this window when it has the focus (the ship control window). */
export function readGamepadsAlsoFrom(w: () => Window | null): void {
  other = w;
}

function list(nav: Navigator): Gamepad[] {
  try {
    if (typeof nav.getGamepads !== "function") return [];
    return [...nav.getGamepads()].filter((p): p is Gamepad => !!p && p.connected !== false).sort((a, b) => a.index - b.index);
  } catch {
    return [];
  }
}

export function readGamepads(): Gamepad[] {
  const w = other();
  if (w && !w.closed) {
    try {
      if (w.document.hasFocus()) {
        const l = list(w.navigator);
        if (l.length > 0) return l;
      }
    } catch {
      // the window is closing
    }
  }
  return list(navigator);
}
