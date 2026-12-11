import { AlertPriority, alertPriority, nextToAcknowledge } from "../arpa/index";
import { AppState } from "./app";

/** One alert as the operator sees it: ARPA and AIS alerts in one list, each with its priority (see arpa/alerts.ts). */
export interface AlertRow {
  key: string;
  text: string;
  priority: AlertPriority;
  acked: boolean;
  raisedAt: number;
}

export function alertRows(app: AppState): AlertRow[] {
  if (app.roc) return [];
  return [
    ...app.arpa.alarms.map((x) => ({ key: x.key, text: x.text, priority: alertPriority(x.kind), acked: x.acked, raisedAt: x.raisedAt })),
    ...app.ais.alarms.map((x) => ({ key: x.key, text: x.text, priority: alertPriority(x.key.startsWith("ais-cpa") ? "ais-cpa" : x.key.startsWith("ais-cap-near") ? "capacity-near" : "ais-lost"), acked: x.acked, raisedAt: x.raisedAt })),
  ];
}

/** Acknowledge one alert by its key. */
export function acknowledge(app: AppState, key: string): void {
  if (key.startsWith("ais-")) app.ais.ack(key);
  else app.arpa.ack(app.world, key);
}

/** What the alert box and the page header show (IEC 62288:2014 Table 2, MSC.302(87) 7.3 and 7.4). */
export interface AlertDisplay {
  /** The alert shown, or null when there is none ("NO ALARM"). */
  shown: AlertRow | null;
  /** Priority shown, "" when none. */
  priority: AlertPriority | "";
  /** Unacknowledged alarms and warnings flash; acknowledged ones and cautions are steady. */
  flashing: boolean;
  /** The box's text, without markup. */
  text: string;
  /** The header's word: "No Alarms", "ALARM", "2 WARNING", "ALARM (ACK)"... */
  header: string;
}

/**
 * Choose what to show: the alert the ACK key takes next (unacknowledged, alarms first), flashing; else an
 * acknowledged alarm or warning whose cause is still there, steady (an acknowledged alarm is not "NO ALARM": it
 * stays shown until its cause has gone); else a caution, steady; else nothing.
 */
export function alertDisplay(rows: AlertRow[]): AlertDisplay {
  const next = nextToAcknowledge(rows);
  const pending = rows.filter((x) => !x.acked && x.priority !== "caution");
  const ackedActive = rows
    .filter((x) => x.acked && x.priority !== "caution")
    .sort((a, b) => (a.priority === "alarm" ? 0 : 1) - (b.priority === "alarm" ? 0 : 1) || a.raisedAt - b.raisedAt);
  const caution = rows.find((x) => x.priority === "caution") ?? null;
  const shown = next ?? ackedActive[0] ?? caution;
  if (!shown) return { shown: null, priority: "", flashing: false, text: "NO ALARM", header: "No Alarms" };
  const flashing = shown === next;
  const n = flashing ? pending.length : shown.priority === "caution" ? 1 : ackedActive.length;
  const word = shown.priority.toUpperCase();
  const ack = !flashing && shown.priority !== "caution" ? " (ACK)" : "";
  return {
    shown,
    priority: shown.priority,
    flashing,
    text: `${n > 1 ? `${n} ALERTS: ` : ""}${word}${ack}: ${shown.text}`,
    header: `${n > 1 ? `${n} ` : ""}${word}${ack}`,
  };
}
