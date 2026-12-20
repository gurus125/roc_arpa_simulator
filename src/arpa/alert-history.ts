import { AlertPriority } from "./alerts";

/**
 * The alert history: a list of what has happened to each alert, newest first, so that the operator (and the
 * instructor at the debrief) can see alerts that have already gone. It was the one item of the alert work left
 * "not done" in docs/STANDARD-GAP-ANALYSIS.md (gap 4).
 *
 * The log is fed with the alerts as they are now, once a frame; it writes a line when an alert is raised, when it
 * is acknowledged and when its cause has gone. A caution is logged when raised and when cleared (it is never
 * acknowledged). Times are exercise seconds. When the exercise clock goes backwards (a new exercise or a rewind)
 * the log starts again, so that it never mixes two runs. Within one update, raises and acknowledgements are
 * written before clearances (so, newest first, a clearance is shown above a raise of the same moment).
 */
export type AlertHistoryEvent = "raised" | "acknowledged" | "cleared";

export interface AlertHistoryEntry {
  t: number;
  key: string;
  text: string;
  priority: AlertPriority;
  event: AlertHistoryEvent;
}

export interface AlertNow {
  key: string;
  text: string;
  priority: AlertPriority;
  acked: boolean;
}

/** Lines kept: the oldest go first beyond this. A placeholder: no standard read for this project gives a number. */
export const ALERT_HISTORY_MAX = 200;

export class AlertHistory {
  private open = new Map<string, AlertNow>();
  private lines: AlertHistoryEntry[] = [];
  private lastT = -Infinity;
  /** Goes up with every line written and every clear: for a display to tell that it must redraw. */
  changes = 0;

  constructor(private readonly max = ALERT_HISTORY_MAX) {}

  update(now: AlertNow[], t: number): void {
    if (t < this.lastT) this.clear();
    this.lastT = t;
    const seen = new Set<string>();
    for (const a of now) {
      seen.add(a.key);
      const before = this.open.get(a.key);
      if (!before) this.add(t, a, "raised");
      if (a.acked && !(before?.acked ?? false)) this.add(t, a, "acknowledged");
      this.open.set(a.key, { ...a });
    }
    for (const [key, a] of [...this.open]) {
      if (seen.has(key)) continue;
      this.add(t, a, "cleared");
      this.open.delete(key);
    }
  }

  /**
   * The operator has acknowledged this alert. Called before the alert itself is acknowledged, because some alerts
   * (lost target, new target, wrong order...) are removed by the acknowledgement and would otherwise be logged
   * only as "cleared".
   */
  noteAck(key: string, t: number): void {
    const a = this.open.get(key);
    if (!a || a.acked) return;
    a.acked = true;
    this.add(t, a, "acknowledged");
  }

  /** The lines, newest first. */
  entries(): AlertHistoryEntry[] {
    return [...this.lines].reverse();
  }

  clear(): void {
    this.open.clear();
    this.lines = [];
    this.lastT = -Infinity;
    this.changes++;
  }

  private add(t: number, a: AlertNow, event: AlertHistoryEvent): void {
    this.lines.push({ t, key: a.key, text: a.text, priority: a.priority, event });
    this.changes++;
    if (this.lines.length > this.max) this.lines.splice(0, this.lines.length - this.max);
  }
}
